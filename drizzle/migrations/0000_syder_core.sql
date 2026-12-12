create type public.app_role as enum ('admin', 'staff');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users read own roles, admins read all" on public.user_roles
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null,
  department text not null default 'unassigned'
    check (department in ('executive','resources','technology','operations','commercial','unassigned')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create or replace function public.is_active_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.active
      and (public.has_role(p.id, 'staff') or public.has_role(p.id, 'admin'))
  )
$$;
revoke execute on function public.is_active_staff() from public, anon;
grant execute on function public.is_active_staff() to authenticated, service_role;

create or replace function public.my_queues()
returns setof text language sql stable security definer set search_path = public as $$
  select q
  from public.profiles p
  cross join lateral unnest(
    case
      when public.has_role(p.id, 'admin') or p.department = 'executive'
        then array['skilled_individual','customer_request','contact','resource','partnership','feedback']
      when p.department = 'resources' then array['skilled_individual','resource']
      when p.department = 'commercial' then array['customer_request','partnership','contact','feedback']
      when p.department = 'operations' then array['customer_request','feedback']
      else array[]::text[]
    end
  ) as q
  where p.id = auth.uid() and p.active
    and (public.has_role(p.id, 'staff') or public.has_role(p.id, 'admin'))
$$;
revoke execute on function public.my_queues() from public, anon;
grant execute on function public.my_queues() to authenticated, service_role;

create policy "Staff read staff directory" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_active_staff()));

create sequence public.submission_reference_seq start 1001;

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  reference text unique,
  queue text not null check (queue in ('skilled_individual','customer_request','contact','resource','partnership','feedback')),
  status text not null default 'new' check (status in ('new','under_review','awaiting_information','verified','accepted_for_matching','match_proposed','in_progress','completed','declined','archived')),
  submitter_name text not null default '',
  submitter_email text,
  organisation text,
  category text,
  location text,
  summary text not null default '',
  data jsonb not null default '{}'::jsonb,
  assigned_to uuid,
  assigned_department text check (assigned_department is null or assigned_department in ('executive','resources','technology','operations','commercial')),
  decline_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index submissions_queue_created_idx on public.submissions (queue, created_at desc);
create index submissions_status_idx on public.submissions (status);
create index submissions_assigned_to_idx on public.submissions (assigned_to);
grant select on public.submissions to authenticated;
grant update (status, assigned_to, assigned_department, decline_reason) on public.submissions to authenticated;
grant all on public.submissions to service_role;
grant usage, select on sequence public.submission_reference_seq to service_role;
alter table public.submissions enable row level security;
create policy "Staff read permitted queues" on public.submissions
  for select to authenticated using (queue in (select public.my_queues()));
create policy "Staff update permitted queues" on public.submissions
  for update to authenticated
  using (queue in (select public.my_queues()))
  with check (queue in (select public.my_queues()));

create table public.submission_attachments (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  path text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes integer not null,
  created_at timestamptz not null default now()
);
create index submission_attachments_submission_idx on public.submission_attachments (submission_id);
grant select on public.submission_attachments to authenticated;
grant all on public.submission_attachments to service_role;
alter table public.submission_attachments enable row level security;
create policy "Staff read attachments of permitted queues" on public.submission_attachments
  for select to authenticated
  using (submission_id in (select s.id from public.submissions s where s.queue in (select public.my_queues())));

create table public.submission_notes (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  author_id uuid not null,
  kind text not null default 'note' check (kind in ('note','communication')),
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index submission_notes_submission_idx on public.submission_notes (submission_id, created_at desc);
grant select, insert on public.submission_notes to authenticated;
grant all on public.submission_notes to service_role;
alter table public.submission_notes enable row level security;
create policy "Staff read notes of permitted queues" on public.submission_notes
  for select to authenticated
  using (submission_id in (select s.id from public.submissions s where s.queue in (select public.my_queues())));
create policy "Staff add own notes to permitted queues" on public.submission_notes
  for insert to authenticated
  with check (author_id = (select auth.uid())
    and submission_id in (select s.id from public.submissions s where s.queue in (select public.my_queues())));

create table public.activity_log (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid references public.submissions(id) on delete cascade,
  actor_id uuid,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index activity_log_submission_idx on public.activity_log (submission_id, created_at desc);
create index activity_log_created_idx on public.activity_log (created_at desc);
grant select, insert on public.activity_log to authenticated;
grant all on public.activity_log to service_role;
alter table public.activity_log enable row level security;
create policy "Staff read activity of permitted queues" on public.activity_log
  for select to authenticated
  using (
    (submission_id is not null and submission_id in (select s.id from public.submissions s where s.queue in (select public.my_queues())))
    or (submission_id is null and (select public.has_role((select auth.uid()), 'admin')))
  );
create policy "Staff record that they opened a record" on public.activity_log
  for insert to authenticated
  with check (actor_id = (select auth.uid()) and action = 'viewed'
    and submission_id in (select s.id from public.submissions s where s.queue in (select public.my_queues())));

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  kind text not null default 'staff_alert',
  status text not null default 'pending' check (status in ('pending','sent','failed')),
  attempts integer not null default 0,
  last_error text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index notifications_submission_idx on public.notifications (submission_id);
create index notifications_status_idx on public.notifications (status, created_at desc);
grant select on public.notifications to authenticated;
grant all on public.notifications to service_role;
alter table public.notifications enable row level security;
create policy "Admins read notification log" on public.notifications
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.submissions_before_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.reference := 'SYD-' || case new.queue
      when 'skilled_individual' then 'SK'
      when 'customer_request' then 'RQ'
      when 'contact' then 'CT'
      when 'resource' then 'RS'
      when 'partnership' then 'PT'
      else 'FB' end
    || '-' || to_char(now(), 'YY') || '-' || lpad(nextval('public.submission_reference_seq')::text, 5, '0');
  new.status := 'new';
  return new;
end $$;
create trigger submissions_before_insert before insert on public.submissions
  for each row execute function public.submissions_before_insert();

create or replace function public.submissions_before_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if new.status = 'declined' and coalesce(btrim(new.decline_reason), '') = '' then
    raise exception 'A reason is required to decline a submission';
  end if;
  if new.status is distinct from old.status then
    insert into public.activity_log (submission_id, actor_id, action, details)
    values (new.id, auth.uid(), 'status_changed',
      jsonb_build_object('from', old.status, 'to', new.status, 'reason', new.decline_reason));
  end if;
  if new.assigned_to is distinct from old.assigned_to or new.assigned_department is distinct from old.assigned_department then
    insert into public.activity_log (submission_id, actor_id, action, details)
    values (new.id, auth.uid(), 'assigned',
      jsonb_build_object('assigned_to', new.assigned_to, 'department', new.assigned_department));
  end if;
  return new;
end $$;
create trigger submissions_before_update before update on public.submissions
  for each row execute function public.submissions_before_update();

create or replace function public.submissions_after_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.activity_log (submission_id, actor_id, action, details)
  values (new.id, null, 'submitted', jsonb_build_object('queue', new.queue));
  return new;
end $$;
create trigger submissions_after_insert after insert on public.submissions
  for each row execute function public.submissions_after_insert();

create or replace function public.notes_after_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.activity_log (submission_id, actor_id, action, details)
  values (new.submission_id, new.author_id, case when new.kind = 'communication' then 'communication_logged' else 'note_added' end, '{}'::jsonb);
  return new;
end $$;
create trigger notes_after_insert after insert on public.submission_notes
  for each row execute function public.notes_after_insert();

revoke execute on function public.submissions_before_insert() from public, anon, authenticated;
revoke execute on function public.submissions_before_update() from public, anon, authenticated;
revoke execute on function public.submissions_after_insert() from public, anon, authenticated;
revoke execute on function public.notes_after_insert() from public, anon, authenticated;

create or replace function public.submission_counts()
returns table (queue text, status text, total bigint)
language sql stable security invoker set search_path = public as $$
  select s.queue, s.status, count(*) from public.submissions s group by s.queue, s.status
$$;
revoke execute on function public.submission_counts() from public, anon;
grant execute on function public.submission_counts() to authenticated, service_role;

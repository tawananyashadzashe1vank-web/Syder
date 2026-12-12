drop policy "Staff record that they opened a record" on public.activity_log;
revoke insert on public.activity_log from authenticated;

revoke select on public.submissions from authenticated;
grant select (id, reference, queue, status, submitter_name, organisation, category, location, assigned_to, assigned_department, decline_reason, created_at, updated_at)
  on public.submissions to authenticated;

create or replace function public.open_submission(_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  result jsonb;
begin
  select to_jsonb(s) into result
  from public.submissions s
  where s.id = _id and s.queue in (select public.my_queues());
  if result is null then
    return null;
  end if;
  -- One "opened" entry per person per record per ten minutes, so refreshes do not flood the log.
  if not exists (
    select 1 from public.activity_log l
    where l.submission_id = _id and l.actor_id = auth.uid() and l.action = 'viewed'
      and l.created_at > now() - interval '10 minutes'
  ) then
    insert into public.activity_log (submission_id, actor_id, action) values (_id, auth.uid(), 'viewed');
  end if;
  return result;
end $$;
revoke execute on function public.open_submission(uuid) from public, anon;
grant execute on function public.open_submission(uuid) to authenticated, service_role;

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
  elsif new.decline_reason is distinct from old.decline_reason then
    insert into public.activity_log (submission_id, actor_id, action, details)
    values (new.id, auth.uid(), 'decline_reason_changed',
      jsonb_build_object('from', old.decline_reason, 'to', new.decline_reason));
  end if;
  if new.assigned_to is distinct from old.assigned_to or new.assigned_department is distinct from old.assigned_department then
    insert into public.activity_log (submission_id, actor_id, action, details)
    values (new.id, auth.uid(), 'assigned',
      jsonb_build_object('assigned_to', new.assigned_to, 'department', new.assigned_department));
  end if;
  return new;
end $$;
revoke execute on function public.submissions_before_update() from public, anon, authenticated;
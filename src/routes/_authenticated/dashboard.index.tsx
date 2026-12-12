import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Loader2, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { formatDateTime, StatusBadge } from "@/components/dashboard/StatusBadge";
import { Input } from "@/components/ui/input";
import { countsOptions, staffAccessOptions, useStaffNames } from "@/hooks/use-staff";
import { supabase } from "@/integrations/supabase/client";
import { retryAlert } from "@/lib/staff.functions";
import {
  isQueueId,
  isStatusId,
  OPEN_STATUSES,
  queueLabel,
  QUEUES,
  STATUS_IDS,
  STATUSES,
} from "@/lib/workflow";

const PAGE_SIZE = 25;

const searchSchema = z.object({
  queue: z.string().optional().catch(undefined),
  status: z.string().optional().catch(undefined),
  q: z.string().optional().catch(undefined),
  from: z.string().optional().catch(undefined),
  to: z.string().optional().catch(undefined),
  page: z.number().optional().catch(undefined),
});

export const Route = createFileRoute("/_authenticated/dashboard/")({
  validateSearch: searchSchema,
  component: Overview,
});

const SELECT = "h-10 rounded-xl border border-input bg-card px-3 text-sm";

function FailedAlerts() {
  const queryClient = useQueryClient();
  const retry = useServerFn(retryAlert);
  const failed = useQuery({
    queryKey: ["failed-alerts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notifications")
        .select("id, submission_id, last_error, created_at")
        .eq("status", "failed")
        .order("created_at", { ascending: false })
        .limit(10);
      if (error) throw new Error("Alerts could not be loaded.");
      return data;
    },
  });
  const mutation = useMutation({
    mutationFn: (notificationId: string) => retry({ data: { notificationId } }),
    onSuccess: async (result) => {
      if (result.ok) toast.success("Alert sent.");
      else toast.error(result.error);
      await queryClient.invalidateQueries({ queryKey: ["failed-alerts"] });
    },
    onError: () => toast.error("The alert could not be retried."),
  });
  if (!failed.data || failed.data.length === 0) return null;
  return (
    <section className="mt-6 rounded-2xl border border-destructive/40 bg-card p-5" aria-label="Alerts that were not delivered">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <AlertTriangle className="size-5 text-destructive" />
        Email alerts that were not delivered
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        These submissions are safely stored. Only the email alert failed.
      </p>
      <ul className="mt-3 space-y-2">
        {failed.data.map((item) => (
          <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border px-4 py-2 text-sm">
            <span className="min-w-0 truncate">
              <Link
                to="/dashboard/submissions/$id"
                params={{ id: item.submission_id }}
                className="font-semibold underline underline-offset-4"
              >
                Open record
              </Link>{" "}
              <span className="text-muted-foreground">
                · {formatDateTime(item.created_at)} · {item.last_error ?? "Unknown error"}
              </span>
            </span>
            <button
              type="button"
              onClick={() => mutation.mutate(item.id)}
              disabled={mutation.isPending}
              className="shrink-0 rounded-full border border-border px-3 py-1.5 font-semibold disabled:opacity-50"
            >
              Retry
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Overview() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const access = useQuery(staffAccessOptions);
  const counts = useQuery(countsOptions);
  const staffName = useStaffNames();
  const [text, setText] = useState(search.q ?? "");

  // Follow the address bar when it changes from elsewhere (a queue link, the back button),
  // but never overwrite what the person typed after their own search.
  const submitted = useRef(search.q ?? "");
  useEffect(() => {
    const current = search.q ?? "";
    if (current === submitted.current) return;
    submitted.current = current;
    setText(current);
  }, [search.q]);

  const queue = isQueueId(search.queue) ? search.queue : undefined;
  const status = isStatusId(search.status) ? search.status : undefined;
  const page = Math.max(1, Math.floor(search.page ?? 1));
  const q = (search.q ?? "").trim();

  const list = useQuery({
    queryKey: ["submissions", { queue, status, q, from: search.from, to: search.to, page }],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      let query = supabase
        .from("submissions")
        .select(
          "id, reference, queue, status, submitter_name, organisation, category, location, assigned_to, created_at",
          { count: "exact" },
        )
        .order("created_at", { ascending: false })
        .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
      if (queue) query = query.eq("queue", queue);
      if (status) query = query.eq("status", status);
      if (search.from) query = query.gte("created_at", `${search.from}T00:00:00`);
      if (search.to) query = query.lte("created_at", `${search.to}T23:59:59`);
      // Characters that have a meaning in the filter language are removed from the search text.
      const safe = q.replace(/[,()%*\\"]/g, " ").trim();
      if (safe.length > 0) {
        const like = `%${safe}%`;
        query = query.or(
          `reference.ilike.${like},submitter_name.ilike.${like},organisation.ilike.${like},category.ilike.${like},location.ilike.${like}`,
        );
      }
      const { data, error, count } = await query;
      if (error) throw new Error("Submissions could not be loaded.");
      return { rows: data, total: count ?? 0 };
    },
  });

  const rows = counts.data ?? [];
  const total = (match: (row: { queue: string; status: string }) => boolean) =>
    rows.filter(match).reduce((sum, row) => sum + row.total, 0);
  const cards = [
    { label: "New submissions", value: total((r) => r.status === "new"), status: "new" },
    { label: "Under review", value: total((r) => r.status === "under_review"), status: "under_review" },
    { label: "Awaiting information", value: total((r) => r.status === "awaiting_information"), status: "awaiting_information" },
    { label: "Active projects", value: total((r) => r.status === "in_progress"), status: "in_progress" },
  ] as const;
  const complaints = total((r) => r.queue === "feedback" && OPEN_STATUSES.some((s) => s === r.status));
  const pages = Math.max(1, Math.ceil((list.data?.total ?? 0) / PAGE_SIZE));
  const staff = access.data;

  return (
    <div>
      <h1 className="text-3xl font-bold">{queue ? QUEUES[queue].label : "Overview"}</h1>
      <p className="mt-1 text-muted-foreground">
        {queue ? "Submissions in this queue, newest first." : "Everything your role is responsible for, newest first."}
      </p>

      {staff && staff.queues.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-border bg-card p-5">
          Your department does not have access to business records. Ask an administrator if you
          need a record for support work.
        </p>
      ) : null}

      {!queue ? (
        <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-5">
          {cards.map((card) => (
            <Link
              key={card.label}
              to="/dashboard"
              search={{ status: card.status }}
              className="rounded-2xl border border-border bg-card p-5 transition-shadow hover:shadow-lift"
            >
              <p className="font-display text-4xl font-bold">{card.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{card.label}</p>
            </Link>
          ))}
          <Link
            to="/dashboard"
            search={{ queue: "feedback" }}
            className="rounded-2xl border border-border bg-card p-5 transition-shadow hover:shadow-lift"
          >
            <p className="font-display text-4xl font-bold">{complaints}</p>
            <p className="mt-1 text-sm text-muted-foreground">Unresolved feedback & complaints</p>
          </Link>
        </div>
      ) : null}

      {staff?.isAdmin && !queue ? <FailedAlerts /> : null}

      <form
        className="mt-6 grid gap-3 rounded-2xl border border-border bg-card p-4 md:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto]"
        onSubmit={(event) => {
          event.preventDefault();
          submitted.current = text.trim();
          void navigate({
            to: ".",
            search: (prev) => {
              const { q: _q, page: _page, ...rest } = prev;
              return text.trim() ? { ...rest, q: text.trim() } : rest;
            },
          });
        }}
        role="search"
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Reference, name, organisation, category or location"
            aria-label="Search submissions"
            className="h-10 rounded-xl pl-9"
          />
        </div>
        <select
          aria-label="Status"
          className={SELECT}
          value={status ?? ""}
          onChange={(event) =>
            void navigate({
              to: ".",
              search: (prev) => {
                const { status: _s, page: _p, ...rest } = prev;
                return event.target.value ? { ...rest, status: event.target.value } : rest;
              },
            })
          }
        >
          <option value="">All statuses</option>
          {STATUS_IDS.map((id) => (
            <option key={id} value={id}>
              {STATUSES[id].label}
            </option>
          ))}
        </select>
        <input
          type="date"
          aria-label="Received from"
          className={SELECT}
          value={search.from ?? ""}
          onChange={(event) =>
            void navigate({
              to: ".",
              search: (prev) => {
                const { from: _f, page: _p, ...rest } = prev;
                return event.target.value ? { ...rest, from: event.target.value } : rest;
              },
            })
          }
        />
        <input
          type="date"
          aria-label="Received to"
          className={SELECT}
          value={search.to ?? ""}
          onChange={(event) =>
            void navigate({
              to: ".",
              search: (prev) => {
                const { to: _t, page: _p, ...rest } = prev;
                return event.target.value ? { ...rest, to: event.target.value } : rest;
              },
            })
          }
        />
        <button type="submit" className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground">
          Search
        </button>
      </form>

      <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card">
        {list.isPending ? (
          <p className="flex items-center gap-2 p-6 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading submissions…
          </p>
        ) : list.isError ? (
          <p className="p-6 text-destructive" role="alert">
            Submissions could not be loaded. Please refresh the page.
          </p>
        ) : list.data.rows.length === 0 ? (
          <p className="p-6 text-muted-foreground">No submissions match.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Reference</th>
                  <th className="px-4 py-3 font-semibold">From</th>
                  <th className="px-4 py-3 font-semibold">Queue / category</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Assigned</th>
                  <th className="px-4 py-3 font-semibold">Received</th>
                </tr>
              </thead>
              <tbody>
                {list.data.rows.map((row) => (
                  <tr key={row.id} className="border-b border-border last:border-0 hover:bg-muted/60">
                    <td className="px-4 py-3">
                      <Link
                        to="/dashboard/submissions/$id"
                        params={{ id: row.id }}
                        className="font-semibold underline underline-offset-4"
                      >
                        {row.reference}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <span className="block max-w-56 truncate">{row.submitter_name || "—"}</span>
                      {row.organisation ? (
                        <span className="block max-w-56 truncate text-muted-foreground">{row.organisation}</span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <span className="block">{queueLabel(row.queue)}</span>
                      {row.category ? (
                        <span className="block max-w-56 truncate text-muted-foreground">{row.category}</span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {row.assigned_to ? staffName(row.assigned_to) : "Unassigned"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                      {formatDateTime(row.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {list.data?.total ?? 0} submission{(list.data?.total ?? 0) === 1 ? "" : "s"} · page {page} of {pages}
        </span>
        <span className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => void navigate({ to: ".", search: (prev) => ({ ...prev, page: page - 1 }) })}
            className="rounded-full border border-border bg-card px-4 py-2 font-semibold disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => void navigate({ to: ".", search: (prev) => ({ ...prev, page: page + 1 }) })}
            className="rounded-full border border-border bg-card px-4 py-2 font-semibold disabled:opacity-40"
          >
            Next
          </button>
        </span>
      </div>
    </div>
  );
}

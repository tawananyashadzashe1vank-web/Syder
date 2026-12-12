import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";

import { formatDateTime } from "@/components/dashboard/StatusBadge";
import { useStaffNames } from "@/hooks/use-staff";
import { supabase } from "@/integrations/supabase/client";
import { describeActivity } from "@/lib/activity";

export const Route = createFileRoute("/_authenticated/dashboard/activity")({
  component: ActivityLog,
});

function ActivityLog() {
  const staffName = useStaffNames();
  const log = useQuery({
    queryKey: ["activity-log"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("activity_log")
        .select("id, submission_id, actor_id, action, details, created_at")
        .order("created_at", { ascending: false })
        .limit(150);
      if (error) throw new Error("The activity log could not be loaded.");
      return data;
    },
  });

  return (
    <div>
      <h1 className="text-3xl font-bold">Activity log</h1>
      <p className="mt-1 text-muted-foreground">
        The latest 150 actions on records you are allowed to see: who did what, and when.
      </p>
      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
        {log.isPending ? (
          <p className="flex items-center gap-2 p-6 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading…
          </p>
        ) : log.isError ? (
          <p className="p-6 text-destructive" role="alert">
            The activity log could not be loaded.
          </p>
        ) : log.data.length === 0 ? (
          <p className="p-6 text-muted-foreground">Nothing has been recorded yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {log.data.map((entry) => (
              <li key={entry.id} className="grid gap-1 px-5 py-3 text-sm sm:grid-cols-[11rem_12rem_minmax(0,1fr)_auto] sm:items-center sm:gap-4">
                <span className="text-muted-foreground">{formatDateTime(entry.created_at)}</span>
                <span className="truncate font-semibold">{staffName(entry.actor_id)}</span>
                <span className="min-w-0 break-words">{describeActivity(entry.action, entry.details, staffName)}</span>
                {entry.submission_id ? (
                  <Link
                    to="/dashboard/submissions/$id"
                    params={{ id: entry.submission_id }}
                    className="font-semibold underline underline-offset-4"
                  >
                    Open record
                  </Link>
                ) : (
                  <span />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

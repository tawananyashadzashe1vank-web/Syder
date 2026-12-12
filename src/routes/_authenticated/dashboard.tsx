import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { Activity, Inbox, LayoutDashboard, Loader2, LogOut, Users } from "lucide-react";
import { useCallback, useEffect } from "react";

import { Logo } from "@/components/site/Logo";
import { countsOptions, staffAccessOptions } from "@/hooks/use-staff";
import { supabase } from "@/integrations/supabase/client";
import { departmentLabel, QUEUES } from "@/lib/workflow";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Staff Dashboard — SYDER" },
      { name: "description", content: "SYDER staff dashboard." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardLayout,
});

/** Staff are signed out after this long without touching the dashboard. */
const IDLE_MINUTES = 30;

const NAV_LINK =
  "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink-muted transition-colors hover:bg-sidebar-accent hover:text-ink-foreground";
const NAV_ACTIVE = { className: "bg-sidebar-accent text-ink-foreground" };

function DashboardLayout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const access = useQuery(staffAccessOptions);
  const counts = useQuery({ ...countsOptions, enabled: access.data != null });

  const signOut = useCallback(async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }, [queryClient, navigate]);

  useEffect(() => {
    let timer = window.setTimeout(() => void signOut(), IDLE_MINUTES * 60_000);
    const restart = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void signOut(), IDLE_MINUTES * 60_000);
    };
    const events = ["pointerdown", "keydown", "scroll"] as const;
    for (const name of events) window.addEventListener(name, restart, { passive: true });
    return () => {
      window.clearTimeout(timer);
      for (const name of events) window.removeEventListener(name, restart);
    };
  }, [signOut]);

  if (access.isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        <Loader2 className="mr-2 size-5 animate-spin" />
        Loading the dashboard…
      </div>
    );
  }

  if (!access.data) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-ink px-5 text-ink-foreground">
        <div className="max-w-md text-center">
          <h1 className="text-3xl font-bold">No staff access</h1>
          <p className="mt-3 text-ink-muted">
            This account is not an active SYDER staff account. If you think this is a mistake, ask
            an administrator to check your access.
          </p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="mt-6 rounded-full bg-ember px-6 py-3 font-semibold text-ember-foreground"
          >
            Sign out
          </button>
        </div>
      </main>
    );
  }

  const staff = access.data;
  const newCount = (queue: string) =>
    (counts.data ?? [])
      .filter((row) => row.queue === queue && row.status === "new")
      .reduce((sum, row) => sum + row.total, 0);

  return (
    <div className="min-h-screen bg-muted lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="bg-sidebar text-sidebar-foreground lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-4">
          <Link to="/dashboard" aria-label="Dashboard home">
            <Logo />
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center gap-2 rounded-full border border-ink-line px-3 py-1.5 text-xs lg:hidden"
          >
            <LogOut className="size-3.5" />
            Sign out
          </button>
        </div>
        <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-y-auto">
          <Link to="/dashboard" activeOptions={{ exact: true, includeSearch: true }} activeProps={NAV_ACTIVE} className={NAV_LINK}>
            <LayoutDashboard className="size-4" />
            <span className="truncate">Overview</span>
            <span />
          </Link>
          <p className="eyebrow hidden px-3 pb-1 pt-5 text-ink-muted/70 lg:block">Queues</p>
          {staff.queues.map((queue) => {
            const fresh = newCount(queue);
            return (
              <Link
                key={queue}
                to="/dashboard"
                search={{ queue }}
                activeOptions={{ exact: true, includeSearch: true }}
                activeProps={NAV_ACTIVE}
                className={NAV_LINK}
              >
                <Inbox className="size-4" />
                <span className="truncate whitespace-nowrap">{QUEUES[queue].label}</span>
                {fresh > 0 ? (
                  <span className="rounded-full bg-ember px-2 py-0.5 text-xs font-bold text-ember-foreground">
                    {fresh}
                  </span>
                ) : (
                  <span />
                )}
              </Link>
            );
          })}
          <p className="eyebrow hidden px-3 pb-1 pt-5 text-ink-muted/70 lg:block">Records</p>
          <Link to="/dashboard/activity" activeProps={NAV_ACTIVE} className={NAV_LINK}>
            <Activity className="size-4" />
            <span className="truncate whitespace-nowrap">Activity log</span>
            <span />
          </Link>
          {staff.isAdmin ? (
            <Link to="/dashboard/team" activeProps={NAV_ACTIVE} className={NAV_LINK}>
              <Users className="size-4" />
              <span className="truncate whitespace-nowrap">Staff accounts</span>
              <span />
            </Link>
          ) : null}
        </nav>
        <div className="hidden border-t border-sidebar-border p-4 lg:block">
          <p className="truncate text-sm font-semibold">{staff.fullName || staff.email}</p>
          <p className="truncate text-xs text-ink-muted">
            {staff.isAdmin ? "Administrator · " : ""}
            {departmentLabel(staff.department)}
          </p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-ink-line px-3 py-2 text-sm hover:bg-sidebar-accent"
          >
            <LogOut className="size-4" />
            Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 p-4 sm:p-6 lg:p-10">
        <Outlet />
      </main>
    </div>
  );
}

import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Loader2, LockKeyhole } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/site/Logo";
import { Input } from "@/components/ui/input";
import { useSessionUserId } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";
import { getSetupState, startFirstAdminSetup } from "@/lib/staff.functions";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Staff Login — SYDER" },
      { name: "description", content: "Secure sign-in for authorised SYDER staff." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Staff Login — SYDER" },
      { property: "og:description", content: "Secure sign-in for authorised SYDER staff." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StaffLogin,
});

const MAX_ATTEMPTS = 5;
const LOCK_SECONDS = 60;
const FIELD = "h-12 rounded-xl border-ink-line bg-ink/60 px-4 text-base text-ink-foreground placeholder:text-ink-muted/60";

function StaffLogin() {
  const navigate = useNavigate();
  const userId = useSessionUserId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "reset">("login");
  const [failures, setFailures] = useState(0);
  const [lockedFor, setLockedFor] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  const fetchSetup = useServerFn(getSetupState);
  const setup = useQuery({ queryKey: ["setup-state"], queryFn: () => fetchSetup() });
  const runSetup = useServerFn(startFirstAdminSetup);
  const setupMutation = useMutation({
    mutationFn: () => runSetup(),
    onSuccess: async (result) => {
      if (result.ok) toast.success("Setup link sent to the designated SYDER inbox.");
      else toast.error(result.error);
      await setup.refetch();
    },
    onError: () => toast.error("Setup could not be started. Please try again."),
  });

  useEffect(() => {
    if (userId !== null) void navigate({ to: "/dashboard", replace: true });
  }, [userId, navigate]);

  useEffect(() => {
    if (lockedFor <= 0) return;
    const timer = window.setTimeout(() => setLockedFor((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [lockedFor]);

  const login = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
    },
    onSuccess: () => navigate({ to: "/dashboard", replace: true }),
    onError: () => {
      const next = failures + 1;
      if (next >= MAX_ATTEMPTS) {
        setFailures(0);
        setLockedFor(LOCK_SECONDS);
        setMessage("Too many attempts. Please wait a minute before trying again.");
      } else {
        setFailures(next);
        setMessage("That email and password do not match a staff account.");
      }
    },
  });

  const reset = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/set-password`,
      });
      if (error) throw error;
    },
    // The same message either way, so this form cannot be used to find out who has an account.
    onSettled: () => setMessage("If that email belongs to a staff account, a reset link is on its way."),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setMessage(null);
    if (mode === "login") {
      if (lockedFor > 0 || login.isPending) return;
      login.mutate();
    } else if (!reset.isPending) {
      reset.mutate();
    }
  };

  const busy = login.isPending || reset.isPending;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-5 py-12 text-ink-foreground">
      <div className="hero-fallback absolute inset-0" aria-hidden="true" />
      <div className="ink-grid absolute inset-0 opacity-30" aria-hidden="true" />
      <div className="relative w-full max-w-md">
        <Link to="/" hash="choose" className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink-foreground">
          <ArrowLeft className="size-4" />
          Change who I am
        </Link>
        <div className="mt-6 rounded-3xl border border-ink-line bg-ink/70 p-8 backdrop-blur-md">
          <Logo />
          <h1 className="mt-8 flex items-center gap-3 text-3xl font-bold">
            <LockKeyhole className="size-6 text-ember" />
            {mode === "login" ? "Staff login" : "Reset password"}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            {mode === "login"
              ? "For authorised SYDER team members. Accounts are created by an administrator; there is no public registration."
              : "Enter your staff email and we will send a link to choose a new password."}
          </p>
          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="staff-email" className="mb-2 block text-sm font-semibold">
                Email
              </label>
              <Input
                id="staff-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={FIELD}
              />
            </div>
            {mode === "login" ? (
              <div>
                <label htmlFor="staff-password" className="mb-2 block text-sm font-semibold">
                  Password
                </label>
                <Input
                  id="staff-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={FIELD}
                />
              </div>
            ) : null}
            {message ? (
              <p role="alert" className="rounded-xl border border-ink-line bg-ink/60 p-3 text-sm">
                {message}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={busy || (mode === "login" && lockedFor > 0)}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ember font-semibold text-ember-foreground shadow-ember disabled:opacity-60"
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              {mode === "login"
                ? lockedFor > 0
                  ? `Try again in ${lockedFor}s`
                  : "Sign in"
                : "Send reset link"}
            </button>
          </form>
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "reset" : "login");
              setMessage(null);
            }}
            className="mt-5 text-sm text-ink-muted underline underline-offset-4 hover:text-ink-foreground"
          >
            {mode === "login" ? "Forgot your password?" : "Back to sign in"}
          </button>
        </div>
        {setup.data?.needsSetup ? (
          <div className="mt-4 rounded-3xl border border-ember/50 bg-ink/70 p-6 backdrop-blur-md">
            <h2 className="text-lg font-bold">First-time setup</h2>
            <p className="mt-2 text-sm text-ink-muted">
              No administrator exists yet. This sends a one-time setup link to the designated SYDER
              inbox. Whoever opens that inbox chooses a password and becomes the first
              administrator.
            </p>
            <button
              type="button"
              onClick={() => setupMutation.mutate()}
              disabled={setupMutation.isPending}
              className="mt-4 inline-flex h-11 items-center gap-2 rounded-full border border-ember px-5 text-sm font-semibold text-ember disabled:opacity-60"
            >
              {setupMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              Send administrator setup link
            </button>
          </div>
        ) : null}
      </div>
    </main>
  );
}

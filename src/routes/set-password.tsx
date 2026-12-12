import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Logo } from "@/components/site/Logo";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/set-password")({
  head: () => ({
    meta: [
      { title: "Choose a Password — SYDER" },
      { name: "description", content: "Choose a password for your SYDER staff account." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Choose a Password — SYDER" },
      { property: "og:description", content: "Choose a password for your SYDER staff account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SetPassword,
});

const MIN_LENGTH = 10;
const FIELD = "h-12 rounded-xl border-ink-line bg-ink/60 px-4 text-base text-ink-foreground";

function SetPassword() {
  const navigate = useNavigate();
  const [state, setState] = useState<"checking" | "ready" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let settled = false;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        settled = true;
        setState("ready");
      }
    });
    // The link in the email signs the person in; give that a moment before calling it invalid.
    const timer = window.setTimeout(() => {
      void supabase.auth.getSession().then(({ data: current }) => {
        if (current.session) setState("ready");
        else if (!settled) setState("invalid");
      });
    }, 2500);
    return () => {
      data.subscription.unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);

  const save = useMutation({
    mutationFn: async () => {
      const { error: failure } = await supabase.auth.updateUser({ password });
      if (failure) throw failure;
    },
    onSuccess: () => navigate({ to: "/dashboard", replace: true }),
    onError: (failure) =>
      setError(
        failure.message.toLowerCase().includes("pwned") || failure.message.toLowerCase().includes("weak")
          ? "That password is too common or has appeared in a data breach. Please choose another."
          : "The password could not be saved. Please request a new link and try again.",
      ),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (password.length < MIN_LENGTH) {
      setError(`Use at least ${MIN_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    if (!save.isPending) save.mutate();
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-5 py-12 text-ink-foreground">
      <div className="hero-fallback absolute inset-0" aria-hidden="true" />
      <div className="relative w-full max-w-md rounded-3xl border border-ink-line bg-ink/70 p-8 backdrop-blur-md">
        <Logo />
        <h1 className="mt-8 text-3xl font-bold">Choose a password</h1>
        {state === "checking" ? (
          <p className="mt-6 flex items-center gap-2 text-ink-muted">
            <Loader2 className="size-4 animate-spin" />
            Checking your link…
          </p>
        ) : null}
        {state === "invalid" ? (
          <div className="mt-6 space-y-4">
            <p className="text-ink-muted">
              This link is no longer valid. Links can be used once and expire after a short time.
            </p>
            <Link to="/auth" className="inline-flex h-11 items-center rounded-full bg-ember px-5 font-semibold text-ember-foreground">
              Go to staff login
            </Link>
          </div>
        ) : null}
        {state === "ready" ? (
          <form onSubmit={onSubmit} className="mt-6 space-y-5">
            <div>
              <label htmlFor="new-password" className="mb-2 block text-sm font-semibold">
                New password
              </label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={FIELD}
                aria-describedby="password-help"
              />
              <p id="password-help" className="mt-1.5 text-sm text-ink-muted">
                At least {MIN_LENGTH} characters. Use one you do not use anywhere else.
              </p>
            </div>
            <div>
              <label htmlFor="confirm-password" className="mb-2 block text-sm font-semibold">
                Repeat password
              </label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                className={FIELD}
              />
            </div>
            {error ? (
              <p role="alert" className="rounded-xl border border-ink-line bg-ink/60 p-3 text-sm">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={save.isPending}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ember font-semibold text-ember-foreground disabled:opacity-60"
            >
              {save.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              Save password and continue
            </button>
          </form>
        ) : null}
      </div>
    </main>
  );
}

import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { trackSpotlight } from "@/components/site/spotlight";
import { cn } from "@/lib/utils";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  children?: ReactNode;
}) {
  return (
    <section
      onPointerMove={trackSpotlight}
      className="relative overflow-hidden bg-ink text-ink-foreground"
    >
      <div className="hero-fallback absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="ink-grid absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="spotlight-glow pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
        <p className="eyebrow text-ember">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.05] text-balance sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-ink-muted text-pretty">{lead}</p>
        {children ? <div className="mt-8 flex flex-wrap gap-3">{children}</div> : null}
      </div>
    </section>
  );
}

export function Section({
  children,
  className,
  tone = "plain",
}: {
  children: ReactNode;
  className?: string;
  tone?: "plain" | "muted" | "ink";
}) {
  return (
    <section
      className={cn(
        tone === "muted" && "bg-muted",
        tone === "ink" && "bg-ink text-ink-foreground",
        className,
      )}
    >
      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="eyebrow text-ember">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold text-balance sm:text-4xl">{title}</h2>
      {lead ? <p className="mt-4 text-lg opacity-75 text-pretty">{lead}</p> : null}
    </div>
  );
}

type CtaTarget =
  | "/register"
  | "/request"
  | "/list-resource"
  | "/partnership"
  | "/contact"
  | "/how-it-works"
  | "/services"
  | "/feedback"
  | "/skilled-individuals"
  | "/customers"
  | "/resources-partners"
  | "/about";

export function CtaLink({
  to,
  children,
  variant = "ember",
}: {
  to: CtaTarget;
  children: ReactNode;
  variant?: "ember" | "outline" | "ink";
}) {
  return (
    <Link
      to={to}
      className={cn(
        "group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5",
        variant === "ember" && "bg-ember text-ember-foreground shadow-ember",
        variant === "outline" && "border border-current/30 hover:border-current",
        variant === "ink" && "bg-primary text-primary-foreground",
      )}
    >
      {children}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

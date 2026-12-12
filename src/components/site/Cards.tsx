import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Reveal } from "@/components/site/Reveal";
import { TiltCard } from "@/components/site/TiltCard";

export function FeatureGrid({
  items,
  columns = 3,
}: {
  items: readonly { icon: LucideIcon; title: string; text: string }[];
  columns?: 2 | 3;
}) {
  return (
    <div className={columns === 3 ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "grid gap-4 sm:grid-cols-2"}>
      {items.map((item, index) => (
        <Reveal key={item.title} delay={index * 70}>
          <TiltCard className="rounded-3xl border border-border bg-card p-6">
            <article>
              <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground transition-colors group-hover/tilt:bg-ember group-hover/tilt:text-ember-foreground">
                <item.icon className="size-5" />
              </span>
              <h3 className="mt-5 text-xl font-bold">{item.title}</h3>
              <p className="mt-2 text-muted-foreground">{item.text}</p>
            </article>
          </TiltCard>
        </Reveal>
      ))}
    </div>
  );
}

export function NumberedSteps({ steps }: { steps: readonly { title: string; text: string }[] }) {
  return (
    <ol className="relative space-y-4 border-l border-border pl-8">
      {steps.map((step, index) => (
        <li key={step.title} className="relative">
          <span className="absolute -left-[3.05rem] top-0 inline-flex size-10 items-center justify-center rounded-full bg-ember font-display font-bold text-ember-foreground">
            {index + 1}
          </span>
          <Reveal delay={index * 60}>
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="text-lg font-bold">{step.title}</h3>
              <p className="mt-1 text-muted-foreground">{step.text}</p>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="rounded-3xl border border-ember/40 bg-ember-soft p-6 sm:p-8">
      <h3 className="text-xl font-bold">{title}</h3>
      <div className="mt-2 text-foreground/80">{children}</div>
    </aside>
  );
}

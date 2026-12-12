import { createFileRoute } from "@tanstack/react-router";

import { PageHero, PageShell, Section } from "@/components/site/PageShell";
import { Reveal } from "@/components/site/Reveal";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/team")({
  head: () => pageHead("Leadership", "The leadership roles at SYDER and what each one is responsible for."),
  component: Team,
});

const ROLES = [
  { short: "CEO", title: "Chief Executive Officer", text: "Organisation-wide oversight, staff access approval and sensitive decisions." },
  { short: "CRO", title: "Chief Resources Officer", text: "Reviews skilled individual registrations, skills evidence, resource listings and supplier records." },
  { short: "CTO", title: "Chief Technology Officer", text: "Maintains the website, dashboard, access controls, backups and system reliability." },
  { short: "COO", title: "Chief Operating Officer", text: "Reviews accepted requests, coordinates project records and tracks delivery progress." },
  { short: "CCO", title: "Chief Commercial Officer", text: "Reviews customer and corporate enquiries, manages partnership leads and customer communication." },
] as const;

function Team() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Leadership"
        title="Who is responsible for what"
        lead="SYDER is run by a small leadership team. Each role is responsible for a specific part of the network."
      />
      <Section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ROLES.map((role, index) => (
            <Reveal key={role.short} delay={index * 70}>
              <article className="h-full rounded-3xl border border-border bg-card p-6">
                <span className="inline-flex h-12 items-center rounded-2xl bg-ink px-4 font-display text-lg font-bold tracking-widest text-ember">
                  {role.short}
                </span>
                <h2 className="mt-5 text-xl font-bold">{role.title}</h2>
                <p className="mt-2 text-muted-foreground">{role.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Section>
    </PageShell>
  );
}

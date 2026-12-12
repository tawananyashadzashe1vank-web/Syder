import { createFileRoute } from "@tanstack/react-router";
import { Eye, Recycle, Scale, ShieldCheck } from "lucide-react";

import { FeatureGrid, NumberedSteps } from "@/components/site/Cards";
import { CtaLink, PageHero, PageShell, Section, SectionHeading } from "@/components/site/PageShell";
import { Reveal } from "@/components/site/Reveal";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About SYDER",
      "SYDER's mission, vision, values and the resource-activation model behind the network.",
    ),
  component: About,
});

const VALUES = [
  { icon: ShieldCheck, title: "Trust first", text: "Every submission is reviewed by authorised staff before anyone is introduced to anyone." },
  { icon: Recycle, title: "Nothing wasted", text: "Idle skills, materials and equipment are potential. We look for a use before a replacement." },
  { icon: Scale, title: "Fair and clear", text: "We say plainly what a registration or request is, and what it is not." },
  { icon: Eye, title: "Privacy by default", text: "We collect only what is needed and never publish private details." },
] as const;

const MODEL = [
  { title: "Find what is idle", text: "People with skills and no work. Materials and equipment with no use. Organisations with a need and nobody to meet it." },
  { title: "Record it properly", text: "Each one is registered through the right form, stored securely and given a reference number." },
  { title: "Check it", text: "Staff verify the relevant details and evidence before anything moves forward." },
  { title: "Put it to work", text: "Suitable people and resources are matched to real requests, and SYDER coordinates the next steps." },
] as const;

function About() {
  return (
    <PageShell>
      <PageHero
        eyebrow="About SYDER"
        title="The Resource Activation Network"
        lead="SYDER connects people and organisations with skills, materials, equipment, services and opportunities, so that what already exists gets used."
      />
      <Section>
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal>
            <article className="h-full rounded-3xl bg-ink p-8 text-ink-foreground sm:p-10">
              <p className="eyebrow text-ember">Mission</p>
              <p className="mt-4 font-display text-2xl font-bold leading-snug sm:text-3xl">
                To connect unused skills, materials, equipment and services with the people and
                organisations who need them.
              </p>
            </article>
          </Reveal>
          <Reveal delay={100}>
            <article className="h-full rounded-3xl border border-border bg-card p-8 sm:p-10">
              <p className="eyebrow text-ember">Vision</p>
              <p className="mt-4 font-display text-2xl font-bold leading-snug sm:text-3xl">
                Activating the world's unused potential.
              </p>
            </article>
          </Reveal>
        </div>
      </Section>
      <Section tone="muted">
        <Reveal>
          <SectionHeading eyebrow="Values" title="What we hold ourselves to" />
        </Reveal>
        <div className="mt-10">
          <FeatureGrid items={VALUES} columns={2} />
        </div>
      </Section>
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <Reveal>
            <SectionHeading
              eyebrow="The model"
              title="How resource activation works"
              lead="A resource is anything that could be doing useful work and is not: a trade, a tool, a truckload of surplus material, a spare team."
            />
            <div className="mt-8 flex flex-wrap gap-3">
              <CtaLink to="/how-it-works" variant="ink">
                How it works
              </CtaLink>
              <CtaLink to="/services" variant="outline">
                Services
              </CtaLink>
            </div>
          </Reveal>
          <NumberedSteps steps={MODEL} />
        </div>
      </Section>
    </PageShell>
  );
}

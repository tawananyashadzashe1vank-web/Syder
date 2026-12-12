import { createFileRoute } from "@tanstack/react-router";
import { Boxes, Handshake, Hammer, Search } from "lucide-react";
import { useState } from "react";

import { PathFinder } from "@/components/home/PathFinder";
import { ProcessSection } from "@/components/home/ProcessSection";
import { RoleSelector } from "@/components/home/RoleSelector";
import { CtaLink, PageShell, Section, SectionHeading } from "@/components/site/PageShell";
import { Reveal } from "@/components/site/Reveal";
import { trackSpotlight } from "@/components/site/spotlight";
import { TiltCard } from "@/components/site/TiltCard";
import { HeroNetwork } from "@/components/three/LazyScenes";

const DESCRIPTION =
  "SYDER is a resource-activation network connecting people and organisations with skills, materials, equipment, services and opportunities.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SYDER — The Resource Activation Network" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "SYDER — The Resource Activation Network" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const PATHS = [
  {
    icon: Hammer,
    title: "Skilled individuals",
    text: "Register your skills, experience and availability so staff can consider you for suitable opportunities.",
    to: "/skilled-individuals",
    cta: "How registration works",
  },
  {
    icon: Search,
    title: "Customers & corporations",
    text: "Describe the skill, service or project you need. Staff review each request before anyone is contacted.",
    to: "/customers",
    cta: "How requests work",
  },
  {
    icon: Boxes,
    title: "Resources & materials",
    text: "List materials or equipment that are sitting unused so they can be put back to work.",
    to: "/resources-partners",
    cta: "List a resource",
  },
  {
    icon: Handshake,
    title: "Partners",
    text: "Organisations that share the goal of activating unused potential can propose a collaboration.",
    to: "/resources-partners",
    cta: "Partner with SYDER",
  },
] as const;

function Index() {
  const [focus, setFocus] = useState<number | null>(null);

  return (
    <PageShell>
      <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
        <div className="hero-fallback absolute inset-0" aria-hidden="true" />
        <div className="ink-grid absolute inset-0 opacity-30" aria-hidden="true" />
        <HeroNetwork focus={focus} />
        <div
          className="pointer-events-none absolute inset-0 bg-linear-to-r from-ink via-ink/75 to-transparent md:via-ink/55"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-16 lg:px-8 lg:pb-24 lg:pt-24">
          <p className="eyebrow inline-flex items-center gap-2 rounded-full border border-ink-line bg-ink/50 px-4 py-2 text-ember backdrop-blur-sm">
            <span className="relative inline-flex size-2">
              <span className="pulse-ring absolute inset-0 rounded-full bg-ember" aria-hidden="true" />
              <span className="relative size-2 rounded-full bg-ember" />
            </span>
            The Resource Activation Network
          </p>
          <h1 className="mt-6 max-w-4xl text-5xl font-bold leading-[0.98] text-balance sm:text-6xl lg:text-7xl">
            Activating the world's <span className="text-ember">unused potential.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-muted text-pretty">
            SYDER connects people and organisations with skills, materials, equipment, services and
            opportunities. Tell us who you are, and we'll take you to the right place.
          </p>
          <p className="mt-3 hidden text-sm text-ink-muted/80 md:block">
            Move your pointer across the network to wake it up, and click to send a pulse through it.
          </p>
          <div className="mt-12">
            <RoleSelector onFocusRole={setFocus} />
          </div>
        </div>
      </section>

      <Section>
        <Reveal>
          <SectionHeading
            eyebrow="How it works"
            title="From idle to in use, in six steps"
            lead="Tap a step, or a node on the track, to follow a submission through SYDER."
          />
        </Reveal>
        <Reveal delay={100}>
          <ProcessSection />
        </Reveal>
        <div className="mt-8">
          <CtaLink to="/how-it-works" variant="ink">
            See how it works for you
          </CtaLink>
        </div>
      </Section>

      <Section tone="muted">
        <Reveal>
          <SectionHeading
            eyebrow="Who SYDER is for"
            title="One network, four ways in"
            lead="Every submission is saved, given a reference number and reviewed by authorised staff."
          />
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PATHS.map((path, index) => (
            <Reveal key={path.title} delay={index * 80}>
              <TiltCard className="rounded-3xl border border-border bg-card p-6">
                <span className="inline-flex size-11 items-center justify-center self-start rounded-2xl bg-accent text-accent-foreground transition-colors group-hover/tilt:bg-ember group-hover/tilt:text-ember-foreground">
                  <path.icon className="size-5" />
                </span>
                <h3 className="mt-5 text-xl font-bold">{path.title}</h3>
                <p className="mt-2 flex-1 text-muted-foreground">{path.text}</p>
                <div className="mt-6">
                  <CtaLink to={path.to} variant="outline">
                    {path.cta}
                  </CtaLink>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <Reveal>
          <SectionHeading
            eyebrow="Not sure where to start?"
            title="Find your way in with two taps"
            lead="Say what brings you here and we will point you to the right form."
          />
        </Reveal>
        <Reveal delay={100}>
          <PathFinder />
        </Reveal>
      </Section>

      <section
        onPointerMove={trackSpotlight}
        className="relative overflow-hidden bg-ink text-ink-foreground"
      >
        <div className="spotlight-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
        <Reveal>
          <div className="grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="eyebrow text-ember">Why SYDER</p>
              <h2 className="mt-3 max-w-2xl text-3xl font-bold text-balance sm:text-5xl">
                Skills without work. Work without skills. Materials without a use. We connect them.
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <CtaLink to="/about">About SYDER</CtaLink>
              <CtaLink to="/services" variant="outline">
                Services
              </CtaLink>
              <CtaLink to="/contact" variant="outline">
                Contact
              </CtaLink>
            </div>
          </div>
        </Reveal>
        </div>
      </section>
    </PageShell>
  );
}

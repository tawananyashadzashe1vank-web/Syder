import { createFileRoute } from "@tanstack/react-router";
import { Boxes, Handshake, UserCheck, Users } from "lucide-react";

import { Callout, FeatureGrid } from "@/components/site/Cards";
import { CtaLink, PageHero, PageShell, Section, SectionHeading } from "@/components/site/PageShell";
import { SKILL_CATEGORIES } from "@/lib/forms/definitions";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/services")({
  head: () =>
    pageHead("Services", "What SYDER coordinates: skilled people, project teams, resources and partnerships."),
  component: Services,
});

const SERVICES = [
  { icon: UserCheck, title: "Skilled individual requests", text: "Tell us the skill or trade you need for a one-off task or an ongoing need, and staff consider suitable verified providers." },
  { icon: Users, title: "Team and project requests", text: "For team requirements and larger projects, SYDER reviews the request and coordinates the people involved." },
  { icon: Boxes, title: "Resource and material listings", text: "List unused materials, tools, machinery or space so they can be considered for real needs." },
  { icon: Handshake, title: "Partnership coordination", text: "Organisations can propose collaborations that help put idle skills and resources to work." },
] as const;

function Services() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Services"
        title="What SYDER coordinates"
        lead="SYDER reviews every submission and coordinates the next steps. We do not list anything we are not prepared to coordinate."
      >
        <CtaLink to="/request">Make a request</CtaLink>
        <CtaLink to="/register" variant="outline">
          Register your skills
        </CtaLink>
      </PageHero>
      <Section>
        <FeatureGrid items={SERVICES} columns={2} />
      </Section>
      <Section tone="muted">
        <SectionHeading
          eyebrow="Skill categories"
          title="Skills you can register or request"
          lead="Choose the closest category in the form. Use Other if yours is not listed."
        />
        <ul className="mt-8 flex flex-wrap gap-2">
          {SKILL_CATEGORIES.map((category) => (
            <li key={category} className="rounded-full border border-border bg-card px-4 py-2 text-sm">
              {category}
            </li>
          ))}
        </ul>
        <div className="mt-10 max-w-3xl">
          <Callout title="A request is not a booking">
            <p>
              Submitting a request asks SYDER to review it. Nothing is confirmed until staff have
              contacted you and agreed the next steps.
            </p>
          </Callout>
        </div>
      </Section>
    </PageShell>
  );
}

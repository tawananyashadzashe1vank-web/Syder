import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { ProcessSection } from "@/components/home/ProcessSection";
import { NumberedSteps } from "@/components/site/Cards";
import { CtaLink, PageHero, PageShell, Section, SectionHeading } from "@/components/site/PageShell";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/how-it-works")({
  head: () =>
    pageHead(
      "How It Works",
      "How SYDER works for skilled individuals, customers and corporations, and partners.",
    ),
  component: HowItWorks,
});

const AUDIENCES = [
  {
    id: "skilled",
    label: "Skilled individuals",
    cta: { to: "/register", label: "Register your skills" },
    steps: [
      { title: "Register", text: "Tell us your skills, experience, service area and availability. You do not need an account." },
      { title: "Get a reference number", text: "Your registration is saved and placed in the Skilled Individuals queue as New." },
      { title: "Staff review", text: "Authorised staff check your details and any evidence. They may contact you for more information." },
      { title: "Considered for opportunities", text: "Verified profiles may be considered against customer requests. Verification is not a promise of work." },
    ],
  },
  {
    id: "customers",
    label: "Customers & corporations",
    cta: { to: "/request", label: "Make a request" },
    steps: [
      { title: "Describe what you need", text: "The skill or service, the work, the location and the timing. Add a budget if you have one." },
      { title: "Get a reference number", text: "Your request is saved and placed in the Customer Requests queue as New." },
      { title: "Staff review", text: "Staff assess the request and may ask for more detail. A request is not a confirmed booking." },
      { title: "Matching and coordination", text: "Staff review any proposed match before contacting either party. If a project goes ahead, Operations records progress and outcome." },
    ],
  },
  {
    id: "partners",
    label: "Partners & resource owners",
    cta: { to: "/resources-partners", label: "Resources & partners" },
    steps: [
      { title: "Tell us what you have or propose", text: "List a resource or material, or send a partnership enquiry describing the collaboration." },
      { title: "Get a reference number", text: "Listings go to the Resources queue; enquiries go to the Partnerships queue." },
      { title: "Staff review", text: "Staff check ownership or permission for resources, and review partnership proposals." },
      { title: "Next steps", text: "If it is suitable, SYDER contacts you to agree how to proceed." },
    ],
  },
] as const;

function HowItWorks() {
  const [selected, setSelected] = useState(0);
  const audience = AUDIENCES[selected] ?? AUDIENCES[0];

  return (
    <PageShell>
      <PageHero
        eyebrow="How it works"
        title="Discover. Register. Verify. Match. Coordinate. Deliver."
        lead="The same six steps apply to everyone. What you do at each step depends on who you are."
      />
      <Section>
        <SectionHeading eyebrow="The six steps" title="Follow a submission through SYDER" />
        <ProcessSection />
      </Section>
      <Section tone="muted">
        <SectionHeading eyebrow="For you" title="What happens after you submit" />
        <div role="tablist" aria-label="Choose who you are" className="mt-8 flex flex-wrap gap-2">
          {AUDIENCES.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`audience-tab-${item.id}`}
              aria-selected={index === selected}
              aria-controls="audience-panel"
              onClick={() => setSelected(index)}
              className={cn(
                "rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors",
                index === selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:border-primary/60",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div
          id="audience-panel"
          role="tabpanel"
          aria-labelledby={`audience-tab-${audience.id}`}
          className="mt-10 max-w-3xl pl-5"
          key={audience.id}
        >
          <NumberedSteps steps={audience.steps} />
          <div className="mt-8">
            <CtaLink to={audience.cta.to}>{audience.cta.label}</CtaLink>
          </div>
        </div>
      </Section>
    </PageShell>
  );
}

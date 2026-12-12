import { createFileRoute } from "@tanstack/react-router";
import { Building2, CalendarClock, ListChecks, Paperclip } from "lucide-react";

import { Callout, FeatureGrid, NumberedSteps } from "@/components/site/Cards";
import { CtaLink, PageHero, PageShell, Section, SectionHeading } from "@/components/site/PageShell";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/customers")({
  head: () =>
    pageHead(
      "For Customers and Corporations",
      "How to request skilled people, services or a project through SYDER.",
    ),
  component: Page,
});

const NEEDED = [
  { icon: Building2, title: "Who you are", text: "Your name and role, your organisation if you have one, and how to reach you." },
  { icon: ListChecks, title: "What you need", text: "The skill, trade or service, and a description of the work." },
  { icon: CalendarClock, title: "Where and when", text: "Location or service area, expected timing, and whether it is a one-off, ongoing, a team or a larger project." },
  { icon: Paperclip, title: "Optional extras", text: "An indicative budget and supporting documents, if they help explain the work." },
] as const;

const STEPS = [
  { title: "Submit a request", text: "Complete the request form. No account is needed." },
  { title: "Reference number", text: "You see a reference number as soon as the request is saved." },
  { title: "Review", text: "Staff assess the request and may contact you for more detail." },
  { title: "Match and coordinate", text: "Staff review any proposed match before contacting either party, then coordinate the project if it proceeds." },
] as const;

function Page() {
  return (
    <PageShell>
      <PageHero
        eyebrow="For customers and corporations"
        title="Find the skills your work needs"
        lead="Individuals, businesses and corporations can ask SYDER for a skilled person, a service or a whole project team."
      >
        <CtaLink to="/request">Make a request</CtaLink>
      </PageHero>
      <Section>
        <SectionHeading eyebrow="What you'll need" title="What the form asks for" />
        <div className="mt-10">
          <FeatureGrid items={NEEDED} columns={2} />
        </div>
      </Section>
      <Section tone="muted">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <SectionHeading eyebrow="After you submit" title="What happens next" />
            <div className="mt-8">
              <Callout title="A request, not a confirmed booking">
                <p>Nothing is booked until staff have contacted you and agreed the next steps.</p>
              </Callout>
            </div>
          </div>
          <NumberedSteps steps={STEPS} />
        </div>
      </Section>
    </PageShell>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { ClipboardList, FileCheck2, MapPin, Wrench } from "lucide-react";

import { Callout, FeatureGrid, NumberedSteps } from "@/components/site/Cards";
import { CtaLink, PageHero, PageShell, Section, SectionHeading } from "@/components/site/PageShell";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/skilled-individuals")({
  head: () =>
    pageHead(
      "For Skilled Individuals",
      "How registration and verification work at SYDER, and how profiles may be considered for opportunities.",
    ),
  component: Page,
});

const NEEDED = [
  { icon: ClipboardList, title: "Your contact details", text: "Name, email, preferred contact method and, if you wish, a phone number." },
  { icon: MapPin, title: "Your service area", text: "A town, city or broad area. We do not ask for or publish a home address." },
  { icon: Wrench, title: "Your skills", text: "Categories, services offered, experience, availability and any tools or equipment you have." },
  { icon: FileCheck2, title: "Evidence, if you have it", text: "Work examples, certificates, licences or qualifications help staff verify your registration." },
] as const;

const STEPS = [
  { title: "Register", text: "Complete the registration form. It takes a few minutes and needs no account." },
  { title: "Reference number", text: "You see a reference number as soon as the registration is saved." },
  { title: "Verification", text: "Staff review your details and evidence, and may contact you for more information." },
  { title: "Consideration", text: "Verified profiles may be considered when a suitable customer request comes in." },
] as const;

function Page() {
  return (
    <PageShell>
      <PageHero
        eyebrow="For skilled individuals"
        title="Your skills should be working"
        lead="Register what you can do. SYDER staff review your registration and may consider your profile for suitable opportunities."
      >
        <CtaLink to="/register">Register your skills</CtaLink>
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
            <SectionHeading eyebrow="After you register" title="What happens next" />
            <div className="mt-8">
              <Callout title="Verification is not a promise of work">
                <p>
                  Being verified means staff have checked the relevant details. Opportunities
                  depend on the requests SYDER receives.
                </p>
              </Callout>
            </div>
          </div>
          <NumberedSteps steps={STEPS} />
        </div>
      </Section>
    </PageShell>
  );
}

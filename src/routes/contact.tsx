import { createFileRoute, Link } from "@tanstack/react-router";

import { SubmissionForm } from "@/components/forms/SubmissionForm";
import { PageHero, PageShell, Section, SectionHeading } from "@/components/site/PageShell";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () => pageHead("Contact and FAQ", "Contact SYDER and read answers to common questions."),
  component: Contact,
});

const FAQ = [
  { q: "Do I need an account?", a: "No. Skilled individuals, customers, resource owners and partners can all submit the right form without an account. Only SYDER staff sign in." },
  { q: "What happens after I submit a form?", a: "Your submission is saved, given a reference number and placed in a queue for authorised staff to review. Staff may contact you for more information." },
  { q: "Is a registration or request a guarantee?", a: "No. Registering is not a promise of work, and a request is not a confirmed booking. Nothing is agreed until staff have contacted you." },
  { q: "Who can see my information?", a: "Only authorised SYDER staff whose role requires it. Private details such as phone numbers, notes and documents are never shown on public pages." },
  { q: "How do I correct or remove my information?", a: "Use the feedback form, choose \"Privacy or data request\" and include your reference number if you have one." },
  { q: "How do I make a complaint?", a: "Use the feedback form and choose \"Complaint\". Complaints are stored and reviewed by authorised staff." },
] as const;

function Contact() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Contact"
        title="Talk to SYDER"
        lead="For a general question, use the form below. If you want to register skills, request a skilled person, list a resource or propose a partnership, use that form instead: it reaches the right team faster."
      />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <SubmissionForm formId="contact" />
          </div>
          <div>
            <SectionHeading eyebrow="Quick routes" title="Use the right form" />
            <ul className="mt-6 space-y-3">
              {(
                [
                  { to: "/register", label: "Register as a skilled individual" },
                  { to: "/request", label: "Request a skilled individual" },
                  { to: "/list-resource", label: "List a resource or material" },
                  { to: "/partnership", label: "Propose a partnership" },
                  { to: "/feedback", label: "Feedback or complaint" },
                ] as const
              ).map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="block rounded-2xl border border-border bg-card px-5 py-4 font-semibold transition-colors hover:border-ember"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
      <Section tone="muted">
        <SectionHeading eyebrow="FAQ" title="Common questions" />
        <Accordion type="single" collapsible className="mt-8 max-w-3xl">
          {FAQ.map((item) => (
            <AccordionItem key={item.q} value={item.q}>
              <AccordionTrigger className="text-left text-lg font-semibold">{item.q}</AccordionTrigger>
              <AccordionContent className="text-base text-muted-foreground">{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Section>
    </PageShell>
  );
}

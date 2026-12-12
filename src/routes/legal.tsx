import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHero, PageShell } from "@/components/site/PageShell";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/legal")({
  head: () =>
    pageHead(
      "Privacy, Terms and Accessibility",
      "SYDER's privacy notice, terms of use, acceptable-use rules, accessibility statement and complaints process.",
    ),
  component: Legal,
});

const SECTIONS = [
  {
    id: "privacy",
    title: "Privacy notice",
    points: [
      "We collect only the information each form asks for, and only for the purpose stated on that form: reviewing your registration, request, listing, enquiry or feedback.",
      "Your submission is stored securely in SYDER's system. Only authorised staff whose role requires it can see it, and staff access to records is logged.",
      "We never publish private phone numbers, home addresses, internal notes or documents on public pages.",
      "Attachments are kept in private storage and can only be opened by authorised staff.",
      "You can ask us to correct or delete your information using the feedback form (choose \"Privacy or data request\").",
    ],
  },
  {
    id: "terms",
    title: "Terms of use",
    points: [
      "Registering as a skilled individual does not guarantee work. Verification means staff have checked relevant details; it is not a promise of work.",
      "Submitting a customer or corporation request is a request for review, not a confirmed booking.",
      "The information you submit must be true and your own, or submitted with permission.",
      "When listing a resource you confirm that you own it or have permission to list it.",
    ],
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    points: [
      "Do not submit false, misleading or unlawful information.",
      "Do not upload files that are harmful or that you have no right to share.",
      "Do not attempt to access the staff area or other people's information.",
      "Do not use the forms to send spam or automated submissions.",
    ],
  },
  {
    id: "accessibility",
    title: "Accessibility",
    points: [
      "This website is designed for phones, tablets and desktops, with readable text and strong colour contrast.",
      "Every page and form can be used with a keyboard, and form errors are explained in words.",
      "Moving 3D graphics are decorative and stop when your device asks for reduced motion.",
      "If something is hard to use, please tell us through the feedback form.",
    ],
  },
  {
    id: "complaints",
    title: "Complaints process",
    points: [
      "Send a complaint through the feedback form and choose \"Complaint\". Include your reference number if you have one.",
      "Every complaint is stored and reviewed by authorised staff.",
      "If you asked for a reply, staff will contact you at the email address you gave.",
    ],
  },
] as const;

function Legal() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Legal and trust"
        title="Privacy, terms and accessibility"
        lead="Plain-language summaries of how SYDER handles your information and what using this website means."
      />
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 lg:grid-cols-[14rem_minmax(0,1fr)] lg:px-8">
        <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="flex flex-wrap gap-2 lg:flex-col">
            {SECTIONS.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="block rounded-full border border-border px-4 py-2 text-sm font-semibold hover:border-ember lg:rounded-xl"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-3xl space-y-14">
          <p className="rounded-2xl border border-ember/40 bg-ember-soft p-5 text-sm">
            This wording is a working draft and is being reviewed by SYDER's legal advisers before
            launch.
          </p>
          {SECTIONS.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24">
              <h2 className="text-3xl font-bold">{section.title}</h2>
              <ul className="mt-5 space-y-3 text-lg text-muted-foreground">
                {section.points.map((point) => (
                  <li key={point} className="flex gap-3">
                    <span className="mt-2.5 size-2 shrink-0 rounded-full bg-ember" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p>
            <Link to="/feedback" className="font-semibold underline underline-offset-4">
              Go to the feedback form
            </Link>
          </p>
        </div>
      </div>
    </PageShell>
  );
}

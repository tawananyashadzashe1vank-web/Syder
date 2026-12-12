import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { SubmissionForm } from "@/components/forms/SubmissionForm";
import { PageShell } from "@/components/site/PageShell";
import { FORMS } from "@/lib/forms/definitions";
import type { QueueId } from "@/lib/workflow";

export function formHead(formId: QueueId, description: string) {
  const title = `${FORMS[formId].title} — SYDER`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}

export function FormPage({ formId, eyebrow }: { formId: QueueId; eyebrow: string }) {
  const form = FORMS[formId];
  return (
    <PageShell>
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <div className="hero-fallback absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="ink-grid absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="relative mx-auto max-w-3xl px-5 pb-28 pt-12 lg:pt-16">
          <Link
            to="/"
            hash="choose"
            className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink-foreground"
          >
            <ArrowLeft className="size-4" />
            Change who I am
          </Link>
          <p className="eyebrow mt-8 text-ember">{eyebrow}</p>
          <h1 className="mt-3 text-4xl font-bold text-balance sm:text-5xl">{form.title}</h1>
          <p className="mt-4 text-lg text-ink-muted text-pretty">{form.intro}</p>
        </div>
      </section>
      <div className="relative z-10 mx-auto -mt-16 max-w-3xl px-5 pb-20">
        <SubmissionForm formId={formId} />
      </div>
    </PageShell>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { Boxes, Handshake } from "lucide-react";

import { CtaLink, PageHero, PageShell, Section } from "@/components/site/PageShell";
import { Reveal } from "@/components/site/Reveal";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/resources-partners")({
  head: () =>
    pageHead(
      "Resources and Partners",
      "List unused materials and equipment with SYDER, or propose a partnership.",
    ),
  component: Page,
});

function Page() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Resources and partners"
        title="Put idle materials and good ideas to work"
        lead="Suppliers and owners can list resources. Organisations can propose collaborations. Staff review both."
      />
      <Section>
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal>
            <article className="flex h-full flex-col rounded-3xl border border-border bg-card p-8 sm:p-10">
              <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                <Boxes className="size-6" />
              </span>
              <h2 className="mt-6 text-3xl font-bold">List a resource or material</h2>
              <p className="mt-3 text-muted-foreground">
                Building materials, tools, machinery, vehicles, space or surplus stock that is not
                being used.
              </p>
              <ul className="mt-6 flex-1 space-y-2 text-muted-foreground">
                <li>• What it is, how much there is and its condition</li>
                <li>• Where it is and where it came from</li>
                <li>• Confirmation that you own it or have permission to list it</li>
              </ul>
              <div className="mt-8">
                <CtaLink to="/list-resource">List a resource</CtaLink>
              </div>
            </article>
          </Reveal>
          <Reveal delay={100}>
            <article className="flex h-full flex-col rounded-3xl bg-ink p-8 text-ink-foreground sm:p-10">
              <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-ember text-ember-foreground">
                <Handshake className="size-6" />
              </span>
              <h2 className="mt-6 text-3xl font-bold">Propose a partnership</h2>
              <p className="mt-3 text-ink-muted">
                For organisations that want to work with SYDER to activate skills and resources.
              </p>
              <ul className="mt-6 flex-1 space-y-2 text-ink-muted">
                <li>• Your organisation and contact person</li>
                <li>• Your role</li>
                <li>• The collaboration you have in mind</li>
              </ul>
              <div className="mt-8">
                <CtaLink to="/partnership">Send a partnership enquiry</CtaLink>
              </div>
            </article>
          </Reveal>
        </div>
      </Section>
    </PageShell>
  );
}

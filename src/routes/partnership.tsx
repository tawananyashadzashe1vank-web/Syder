import { createFileRoute } from "@tanstack/react-router";

import { FormPage, formHead } from "@/components/forms/FormPage";

export const Route = createFileRoute("/partnership")({
  head: () => formHead("partnership", "Propose a partnership or collaboration with SYDER."),
  component: Page,
});

function Page() {
  return <FormPage formId="partnership" eyebrow="Partners" />;
}

import { createFileRoute } from "@tanstack/react-router";

import { FormPage, formHead } from "@/components/forms/FormPage";

export const Route = createFileRoute("/feedback")({
  head: () => formHead("feedback", "Send feedback or make a complaint to SYDER."),
  component: Page,
});

function Page() {
  return <FormPage formId="feedback" eyebrow="Feedback and complaints" />;
}

import { createFileRoute } from "@tanstack/react-router";

import { FormPage, formHead } from "@/components/forms/FormPage";

export const Route = createFileRoute("/list-resource")({
  head: () => formHead("resource", "List unused materials, equipment or other resources with SYDER."),
  component: Page,
});

function Page() {
  return <FormPage formId="resource" eyebrow="Resources" />;
}

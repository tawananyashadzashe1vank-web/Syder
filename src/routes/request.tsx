import { createFileRoute } from "@tanstack/react-router";

import { FormPage, formHead } from "@/components/forms/FormPage";

export const Route = createFileRoute("/request")({
  head: () => formHead("customer_request", "Request a skilled individual, service or project team through SYDER."),
  component: Page,
});

function Page() {
  return <FormPage formId="customer_request" eyebrow="For customers and corporations" />;
}

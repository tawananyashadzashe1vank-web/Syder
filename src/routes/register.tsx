import { createFileRoute } from "@tanstack/react-router";

import { FormPage, formHead } from "@/components/forms/FormPage";

export const Route = createFileRoute("/register")({
  head: () => formHead("skilled_individual", "Register your skills, experience and availability with SYDER for staff review."),
  component: Page,
});

function Page() {
  return <FormPage formId="skilled_individual" eyebrow="For skilled individuals" />;
}

import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

import { FORMS } from "@/lib/forms/definitions";
import { parseSubmission } from "@/lib/forms/schema";
import { ATTACHMENT_RULES, isQueueId } from "@/lib/workflow";

function requestOrigin(): string {
  const origin = getRequestHeader("origin");
  if (origin) return origin;
  const host = getRequestHeader("host");
  return host ? `https://${host}` : "";
}

export const submitForm = createServerFn({ method: "POST" })
  .inputValidator((input) => {
    if (!(input instanceof FormData)) throw new Error("Invalid submission");
    const queue = input.get("form");
    if (!isQueueId(queue)) throw new Error("Unknown form");
    const rawValues = input.get("values");
    if (typeof rawValues !== "string" || rawValues.length > 60_000) {
      throw new Error("Invalid submission");
    }
    const parsed: unknown = JSON.parse(rawValues);
    const form = FORMS[queue];
    const values = parseSubmission(form, parsed);
    const files = input.getAll("files").filter((entry): entry is File => entry instanceof File);
    if (files.length > 0 && form.attachments === undefined) {
      throw new Error("This form does not accept attachments");
    }
    if (files.length > ATTACHMENT_RULES.maxFiles) throw new Error("Too many files");
    for (const file of files) {
      const allowed = ATTACHMENT_RULES.types.some((type) => type === file.type);
      if (!allowed) throw new Error(`${file.name}: this file type is not accepted`);
      if (file.size > ATTACHMENT_RULES.maxBytes) throw new Error(`${file.name}: file is too large`);
      if (file.size === 0) throw new Error(`${file.name}: file is empty`);
    }
    const trap = input.get("website");
    return { queue, values, files, isBot: typeof trap === "string" && trap.length > 0 };
  })
  .handler(async ({ data }) => {
    const { storeSubmission } = await import("@/lib/submissions.server");
    return storeSubmission({ ...data, origin: requestOrigin() });
  });

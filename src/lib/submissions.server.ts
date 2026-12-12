import { notifyOwner } from "@lovable.dev/email-js";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { FORMS } from "@/lib/forms/definitions";
import { valueAsText, type FormValues } from "@/lib/forms/schema";
import { QUEUES, type QueueId } from "@/lib/workflow";

function safeFileName(name: string): string {
  const cleaned = name.replace(/[^A-Za-z0-9._-]+/g, "_").slice(-80);
  return cleaned.length > 0 ? cleaned : "file";
}

function pick(values: FormValues, key: string | undefined): string | null {
  if (key === undefined) return null;
  const text = valueAsText(values[key]).trim();
  return text.length > 0 ? text.slice(0, 300) : null;
}

/** Sends the staff alert for a stored submission and records the outcome. Never throws. */
export async function sendStaffAlert(input: {
  notificationId: string;
  queue: QueueId;
  reference: string;
  submissionId: string;
  receivedAt: string;
  origin: string;
  attempt: number;
}): Promise<boolean> {
  const link = `${input.origin}/dashboard/submissions/${input.submissionId}`;
  const result = await notifyOwner(
    {
      subject: `New SYDER submission: ${QUEUES[input.queue].label} (${input.reference})`,
      text: [
        `Form: ${FORMS[input.queue].title}`,
        `Queue: ${QUEUES[input.queue].label}`,
        `Reference: ${input.reference}`,
        `Received: ${input.receivedAt}`,
        "",
        `Open the record in the staff dashboard (sign-in required):`,
        link,
      ].join("\n"),
    },
    {
      apiKey: process.env["LOVABLE_API_KEY"],
      idempotencyKey: `submission-${input.submissionId}-${input.attempt}`,
    },
  );
  console.log("owner notification", JSON.stringify(result));
  await supabaseAdmin
    .from("notifications")
    .update(
      result.sent
        ? { status: "sent", attempts: input.attempt, sent_at: new Date().toISOString(), last_error: null }
        : { status: "failed", attempts: input.attempt, last_error: `${result.reason}: ${result.message}`.slice(0, 500) },
    )
    .eq("id", input.notificationId);
  return result.sent;
}

export async function storeSubmission(input: {
  queue: QueueId;
  values: FormValues;
  files: File[];
  isBot: boolean;
  origin: string;
}): Promise<{ ok: true; reference: string } | { ok: false }> {
  const form = FORMS[input.queue];
  const { data: row, error } = await supabaseAdmin
    .from("submissions")
    .insert({
      queue: input.queue,
      submitter_name: pick(input.values, form.map.name) ?? "",
      submitter_email: pick(input.values, form.map.email),
      organisation: pick(input.values, form.map.organisation),
      category: pick(input.values, form.map.category),
      location: pick(input.values, form.map.location),
      summary: pick(input.values, form.map.summary) ?? "",
      data: input.values,
    })
    .select("id, reference, created_at")
    .single();
  if (error || !row || row.reference === null) {
    console.error("submission insert failed", error?.message);
    return { ok: false };
  }

  for (const file of input.files) {
    const path = `${row.id}/${crypto.randomUUID()}-${safeFileName(file.name)}`;
    const upload = await supabaseAdmin.storage
      .from("attachments")
      .upload(path, file, { contentType: file.type, upsert: false });
    if (upload.error) {
      console.error("attachment upload failed", upload.error.message);
      continue;
    }
    const saved = await supabaseAdmin.from("submission_attachments").insert({
      submission_id: row.id,
      path,
      file_name: file.name.slice(0, 200),
      mime_type: file.type,
      size_bytes: file.size,
    });
    if (saved.error) console.error("attachment record failed", saved.error.message);
  }

  if (input.isBot) return { ok: true, reference: row.reference };

  const { data: notification, error: notificationError } = await supabaseAdmin
    .from("notifications")
    .insert({ submission_id: row.id })
    .select("id")
    .single();
  if (notificationError || !notification) {
    console.error("notification record failed", notificationError?.message);
    return { ok: true, reference: row.reference };
  }
  await sendStaffAlert({
    notificationId: notification.id,
    queue: input.queue,
    reference: row.reference,
    submissionId: row.id,
    receivedAt: new Date(row.created_at).toUTCString(),
    origin: input.origin,
    attempt: 1,
  });
  return { ok: true, reference: row.reference };
}

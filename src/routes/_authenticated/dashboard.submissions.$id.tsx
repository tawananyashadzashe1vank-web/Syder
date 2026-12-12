import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { NotesPanel } from "@/components/dashboard/NotesPanel";
import { formatDateTime, StatusBadge } from "@/components/dashboard/StatusBadge";
import { SubmissionActions } from "@/components/dashboard/SubmissionActions";
import { staffAccessOptions, useStaffNames } from "@/hooks/use-staff";
import { supabase } from "@/integrations/supabase/client";
import { describeActivity } from "@/lib/activity";
import { allFields, FORMS } from "@/lib/forms/definitions";
import { openAttachment } from "@/lib/staff.functions";
import { departmentLabel, isQueueId, queueLabel } from "@/lib/workflow";

export const Route = createFileRoute("/_authenticated/dashboard/submissions/$id")({
  component: SubmissionDetail,
});

// Opening a record goes through the database function that records the access before it
// returns the answers; the full answers cannot be read any other way.
const recordSchema = z.object({
  id: z.string(),
  reference: z.string().nullable(),
  queue: z.string(),
  status: z.string(),
  data: z.record(z.string(), z.unknown()),
  assigned_to: z.string().nullable(),
  assigned_department: z.string().nullable(),
  decline_reason: z.string().nullable(),
  created_at: z.string(),
});

function answerText(value: unknown): string {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.filter((item) => typeof item === "string").join(", ");
  return typeof value === "string" ? value : "";
}

function SubmissionDetail() {
  const { id } = Route.useParams();
  const access = useQuery(staffAccessOptions);
  const queryClient = useQueryClient();
  const staffName = useStaffNames();
  const open = useServerFn(openAttachment);

  const submission = useQuery({
    queryKey: ["submission", id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("open_submission", { _id: id });
      if (error) throw new Error("The record could not be loaded.");
      if (data === null) return null;
      return recordSchema.parse(data);
    },
  });
  const attachments = useQuery({
    queryKey: ["submission-attachments", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("submission_attachments")
        .select("id, file_name, size_bytes")
        .eq("submission_id", id)
        .order("created_at");
      if (error) throw new Error("Attachments could not be loaded.");
      return data;
    },
  });
  const activity = useQuery({
    queryKey: ["submission-activity", id],
    // Wait until the record has been opened, so the "opened" entry is already in the list.
    enabled: submission.isSuccess,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("activity_log")
        .select("id, actor_id, action, details, created_at")
        .eq("submission_id", id)
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw new Error("History could not be loaded.");
      return data;
    },
  });

  const userId = access.data?.userId;

  const download = useMutation({
    mutationFn: (attachmentId: string) => open({ data: { attachmentId } }),
    onSuccess: async (result) => {
      if (result.ok) window.open(result.url, "_blank", "noopener");
      else toast.error(result.error);
      await queryClient.invalidateQueries({ queryKey: ["submission-activity", id] });
    },
    onError: () => toast.error("The file could not be opened."),
  });

  if (submission.isPending) {
    return (
      <p className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading record…
      </p>
    );
  }
  const record = submission.data;
  if (!record) {
    return (
      <div className="max-w-md">
        <h1 className="text-2xl font-bold">Record not available</h1>
        <p className="mt-2 text-muted-foreground">
          This record does not exist, or your role does not include its queue.
        </p>
        <Link to="/dashboard" className="mt-4 inline-block font-semibold underline underline-offset-4">
          Back to the dashboard
        </Link>
      </div>
    );
  }

  const form = isQueueId(record.queue) ? FORMS[record.queue] : null;
  const answers = form
    ? allFields(form).map((field) => ({ label: field.label, value: answerText(record.data[field.name]) }))
    : [];

  return (
    <div>
      <Link to="/dashboard" search={{ queue: record.queue }} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" />
        {queueLabel(record.queue)}
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold">{record.reference}</h1>
        <StatusBadge status={record.status} />
      </div>
      <p className="mt-1 text-muted-foreground">
        Received {formatDateTime(record.created_at)} · Assigned to{" "}
        {record.assigned_to ? staffName(record.assigned_to) : "nobody"} ·{" "}
        {departmentLabel(record.assigned_department)}
      </p>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          <section className="rounded-2xl border border-border bg-card p-5" aria-label="Answers">
            <h2 className="text-lg font-bold">{form?.title ?? "Submission"}</h2>
            <dl className="mt-4 divide-y divide-border">
              {answers.map((answer) => (
                <div key={answer.label} className="grid gap-1 py-3 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-4">
                  <dt className="text-sm text-muted-foreground">{answer.label}</dt>
                  <dd className="whitespace-pre-wrap break-words">{answer.value || "—"}</dd>
                </div>
              ))}
            </dl>
            {record.status === "declined" && record.decline_reason ? (
              <p className="mt-4 rounded-xl border border-destructive/40 p-4 text-sm">
                <span className="font-semibold">Declined:</span> {record.decline_reason}
              </p>
            ) : null}
          </section>

          <section className="rounded-2xl border border-border bg-card p-5" aria-label="Attachments">
            <h2 className="text-lg font-bold">Attachments</h2>
            {(attachments.data ?? []).length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">No attachments.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {(attachments.data ?? []).map((file) => (
                  <li key={file.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-surface px-4 py-2 text-sm">
                    <span className="min-w-0 truncate">
                      {file.file_name}{" "}
                      <span className="text-muted-foreground">({Math.ceil(file.size_bytes / 1024)} KB)</span>
                    </span>
                    <button
                      type="button"
                      disabled={download.isPending}
                      onClick={() => download.mutate(file.id)}
                      className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border px-3 py-1.5 font-semibold disabled:opacity-50"
                    >
                      <Download className="size-4" />
                      Open
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-xs text-muted-foreground">Opening a file is recorded in the history.</p>
          </section>

          {userId ? <NotesPanel submissionId={record.id} userId={userId} /> : null}
        </div>

        <div className="min-w-0 space-y-6">
          <SubmissionActions key={`${record.id}-${record.status}`} submission={record} />
          <section className="rounded-2xl border border-border bg-card p-5" aria-label="History">
            <h2 className="text-lg font-bold">History</h2>
            <ol className="mt-4 space-y-4 border-l border-border pl-5">
              {(activity.data ?? []).map((entry) => (
                <li key={entry.id} className="relative text-sm">
                  <span className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full bg-ember" aria-hidden="true" />
                  <p className="break-words">{describeActivity(entry.action, entry.details, staffName)}</p>
                  <p className="text-xs text-muted-foreground">
                    {staffName(entry.actor_id)} · {formatDateTime(entry.created_at)}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}

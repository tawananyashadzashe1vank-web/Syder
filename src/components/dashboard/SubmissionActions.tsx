import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { Textarea } from "@/components/ui/textarea";
import { staffDirectoryOptions } from "@/hooks/use-staff";
import { supabase } from "@/integrations/supabase/client";
import {
  DEPARTMENT_IDS,
  DEPARTMENTS,
  isDepartmentId,
  isStatusId,
  STATUS_IDS,
  STATUSES,
  type StatusId,
} from "@/lib/workflow";

const SELECT = "h-11 w-full rounded-xl border border-input bg-surface px-3 text-sm";

interface Props {
  submission: {
    id: string;
    status: string;
    assigned_to: string | null;
    assigned_department: string | null;
    decline_reason: string | null;
  };
}

const QUICK: readonly { label: string; status: StatusId }[] = [
  { label: "Start review", status: "under_review" },
  { label: "Request more information", status: "awaiting_information" },
  { label: "Approve for consideration", status: "accepted_for_matching" },
  { label: "Archive", status: "archived" },
];

export function SubmissionActions({ submission }: Props) {
  const queryClient = useQueryClient();
  const directory = useQuery(staffDirectoryOptions);
  const [status, setStatus] = useState(submission.status);
  const [reason, setReason] = useState(submission.decline_reason ?? "");

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["submission", submission.id] }),
      queryClient.invalidateQueries({ queryKey: ["submission-activity", submission.id] }),
      queryClient.invalidateQueries({ queryKey: ["submissions"] }),
      queryClient.invalidateQueries({ queryKey: ["submission-counts"] }),
    ]);
  };

  const changeStatus = useMutation({
    mutationFn: async (next: StatusId) => {
      const trimmed = reason.trim();
      if (next === "declined" && trimmed.length === 0) {
        throw new Error("Please record a reason before declining.");
      }
      const { data, error } = await supabase
        .from("submissions")
        .update({ status: next, decline_reason: next === "declined" ? trimmed : null })
        .eq("id", submission.id)
        .select("id");
      if (error || data.length === 0) throw new Error("The status could not be changed.");
      return next;
    },
    onSuccess: async (next) => {
      setStatus(next);
      toast.success(`Status changed to ${STATUSES[next].label}.`);
      await refresh();
    },
    onError: (error) => toast.error(error.message),
  });

  const assign = useMutation({
    mutationFn: async (input: { assigned_to: string | null; assigned_department: string | null }) => {
      const { data, error } = await supabase
        .from("submissions")
        .update(input)
        .eq("id", submission.id)
        .select("id");
      if (error || data.length === 0) throw new Error("The assignment could not be saved.");
    },
    onSuccess: async () => {
      toast.success("Assignment saved.");
      await refresh();
    },
    onError: (error) => toast.error(error.message),
  });

  const busy = changeStatus.isPending || assign.isPending;
  const selected = isStatusId(status) ? status : "new";

  return (
    <section className="rounded-2xl border border-border bg-card p-5" aria-label="Actions">
      <h2 className="text-lg font-bold">Actions</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK.filter((action) => action.status !== submission.status).map((action) => (
          <button
            key={action.status}
            type="button"
            disabled={busy}
            onClick={() => changeStatus.mutate(action.status)}
            className="rounded-full border border-border px-4 py-2 text-sm font-semibold hover:border-primary disabled:opacity-50"
          >
            {action.label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        <label htmlFor="status-select" className="block text-sm font-semibold">
          Status
        </label>
        <select
          id="status-select"
          className={SELECT}
          value={selected}
          onChange={(event) => setStatus(event.target.value)}
        >
          {STATUS_IDS.map((id) => (
            <option key={id} value={id}>
              {STATUSES[id].label}
            </option>
          ))}
        </select>
        <p className="text-sm text-muted-foreground">{STATUSES[selected].meaning}</p>
        {selected === "declined" ? (
          <div>
            <label htmlFor="decline-reason" className="mb-2 block text-sm font-semibold">
              Reason for declining (internal)
            </label>
            <Textarea
              id="decline-reason"
              value={reason}
              maxLength={1000}
              onChange={(event) => setReason(event.target.value)}
              className="rounded-xl bg-surface"
            />
          </div>
        ) : null}
        <button
          type="button"
          disabled={busy || selected === submission.status}
          onClick={() => changeStatus.mutate(selected)}
          className="h-11 w-full rounded-full bg-primary text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          Save status
        </button>
      </div>

      <div className="mt-8 space-y-3 border-t border-border pt-6">
        <label htmlFor="assign-department" className="block text-sm font-semibold">
          Assigned department
        </label>
        <select
          id="assign-department"
          className={SELECT}
          disabled={busy}
          value={submission.assigned_department ?? ""}
          onChange={(event) =>
            assign.mutate({
              assigned_to: submission.assigned_to,
              assigned_department: isDepartmentId(event.target.value) ? event.target.value : null,
            })
          }
        >
          <option value="">Unassigned</option>
          {DEPARTMENT_IDS.map((id) => (
            <option key={id} value={id}>
              {DEPARTMENTS[id].label}
            </option>
          ))}
        </select>
        <label htmlFor="assign-staff" className="block text-sm font-semibold">
          Assigned staff member
        </label>
        <select
          id="assign-staff"
          className={SELECT}
          disabled={busy}
          value={submission.assigned_to ?? ""}
          onChange={(event) =>
            assign.mutate({
              assigned_to: event.target.value === "" ? null : event.target.value,
              assigned_department: submission.assigned_department,
            })
          }
        >
          <option value="">Unassigned</option>
          {(directory.data ?? [])
            .filter((member) => member.active || member.id === submission.assigned_to)
            .map((member) => (
              <option key={member.id} value={member.id}>
                {member.full_name || member.email}
              </option>
            ))}
        </select>
      </div>
    </section>
  );
}

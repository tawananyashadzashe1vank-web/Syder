import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { formatDateTime } from "@/components/dashboard/StatusBadge";
import { Textarea } from "@/components/ui/textarea";
import { useStaffNames } from "@/hooks/use-staff";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const KINDS = [
  { id: "note", label: "Internal notes", empty: "No internal notes yet.", placeholder: "Add a private note for staff" },
  {
    id: "communication",
    label: "Communication history",
    empty: "No contact with the submitter has been recorded yet.",
    placeholder: "Record a call, email or message with the submitter",
  },
] as const;

export function NotesPanel({ submissionId, userId }: { submissionId: string; userId: string }) {
  const queryClient = useQueryClient();
  const staffName = useStaffNames();
  const [kindIndex, setKindIndex] = useState(0);
  const [body, setBody] = useState("");
  const kind = KINDS[kindIndex] ?? KINDS[0];

  const notes = useQuery({
    queryKey: ["submission-notes", submissionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("submission_notes")
        .select("id, author_id, kind, body, created_at")
        .eq("submission_id", submissionId)
        .order("created_at", { ascending: false });
      if (error) throw new Error("Notes could not be loaded.");
      return data;
    },
  });

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("submission_notes")
        .insert({ submission_id: submissionId, author_id: userId, kind: kind.id, body: body.trim() });
      if (error) throw new Error("The entry could not be saved.");
    },
    onSuccess: async () => {
      setBody("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["submission-notes", submissionId] }),
        queryClient.invalidateQueries({ queryKey: ["submission-activity", submissionId] }),
      ]);
    },
    onError: (error) => toast.error(error.message),
  });

  const visible = (notes.data ?? []).filter((note) => note.kind === kind.id);

  return (
    <section className="rounded-2xl border border-border bg-card p-5" aria-label="Notes and communication">
      <div role="tablist" aria-label="Notes" className="flex flex-wrap gap-2">
        {KINDS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={index === kindIndex}
            onClick={() => setKindIndex(index)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-semibold",
              index === kindIndex ? "border-primary bg-primary text-primary-foreground" : "border-border",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <form
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (body.trim().length > 0 && !add.isPending) add.mutate();
        }}
      >
        <Textarea
          value={body}
          maxLength={5000}
          onChange={(event) => setBody(event.target.value)}
          placeholder={kind.placeholder}
          aria-label={kind.placeholder}
          className="min-h-24 rounded-xl bg-surface"
        />
        <button
          type="submit"
          disabled={body.trim().length === 0 || add.isPending}
          className="mt-3 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          Save entry
        </button>
      </form>
      <ul className="mt-5 space-y-3">
        {visible.length === 0 ? <li className="text-sm text-muted-foreground">{kind.empty}</li> : null}
        {visible.map((note) => (
          <li key={note.id} className="rounded-xl border border-border bg-surface p-4">
            <p className="whitespace-pre-wrap break-words">{note.body}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {staffName(note.author_id)} · {formatDateTime(note.created_at)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

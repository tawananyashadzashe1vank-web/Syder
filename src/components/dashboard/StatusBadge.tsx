import { cn } from "@/lib/utils";
import { statusLabel } from "@/lib/workflow";

const TONE: Record<string, string> = {
  new: "bg-ember text-ember-foreground",
  under_review: "bg-accent text-accent-foreground",
  awaiting_information: "bg-ember-soft text-foreground",
  verified: "bg-secondary text-secondary-foreground",
  accepted_for_matching: "bg-secondary text-secondary-foreground",
  match_proposed: "bg-accent text-accent-foreground",
  in_progress: "bg-primary text-primary-foreground",
  completed: "bg-success text-primary-foreground",
  declined: "bg-destructive text-destructive-foreground",
  archived: "bg-muted text-muted-foreground",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold",
        TONE[status] ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      {statusLabel(status)}
    </span>
  );
}

export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

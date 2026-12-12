import { departmentLabel, statusLabel } from "@/lib/workflow";

function read(details: unknown, key: string): string | null {
  if (typeof details !== "object" || details === null || Array.isArray(details)) return null;
  const value: unknown = Reflect.get(details, key);
  return typeof value === "string" && value.length > 0 ? value : null;
}

/** Turns one activity record into a plain sentence. */
export function describeActivity(
  action: string,
  details: unknown,
  staffName: (id: string | null) => string,
): string {
  switch (action) {
    case "submitted":
      return "Submission received from the website";
    case "viewed":
      return "Opened the record";
    case "status_changed": {
      const from = read(details, "from");
      const to = read(details, "to");
      const reason = read(details, "reason");
      const base = `Changed status from ${statusLabel(from ?? "")} to ${statusLabel(to ?? "")}`;
      return to === "declined" && reason ? `${base}. Reason: ${reason}` : base;
    }
    case "assigned": {
      const person = read(details, "assigned_to");
      const department = read(details, "department");
      return `Assigned to ${person ? staffName(person) : "nobody"} · ${departmentLabel(department)}`;
    }
    case "decline_reason_changed":
      return `Changed the decline reason to: ${read(details, "to") ?? "(removed)"}`;
    case "attachment_failed":
      return `Attachment ${read(details, "file") ?? ""} could not be saved when the form was sent`;
    case "note_added":
      return "Added an internal note";
    case "communication_logged":
      return "Recorded contact with the submitter";
    case "attachment_opened":
      return `Opened attachment ${read(details, "file") ?? ""}`.trim();
    case "staff_invited":
      return `Invited ${read(details, "staff") ?? "a staff member"} (${departmentLabel(read(details, "department"))})`;
    case "staff_updated":
      return `Updated access for ${read(details, "staff") ?? "a staff member"}`;
    case "staff_deactivated":
      return `Deactivated ${read(details, "staff") ?? "a staff member"}`;
    case "first_admin_created":
      return "First administrator account created";
    default:
      return action;
  }
}

export const QUEUE_IDS = [
  "skilled_individual",
  "customer_request",
  "contact",
  "resource",
  "partnership",
  "feedback",
] as const;
export type QueueId = (typeof QUEUE_IDS)[number];

export const QUEUES: Record<QueueId, { label: string; short: string }> = {
  skilled_individual: { label: "Skilled Individuals", short: "Skilled" },
  customer_request: { label: "Customer Requests", short: "Requests" },
  contact: { label: "General Enquiries", short: "Enquiries" },
  resource: { label: "Resources", short: "Resources" },
  partnership: { label: "Partnerships", short: "Partners" },
  feedback: { label: "Feedback & Complaints", short: "Feedback" },
};

export const STATUS_IDS = [
  "new",
  "under_review",
  "awaiting_information",
  "verified",
  "accepted_for_matching",
  "match_proposed",
  "in_progress",
  "completed",
  "declined",
  "archived",
] as const;
export type StatusId = (typeof STATUS_IDS)[number];

export const STATUSES: Record<StatusId, { label: string; meaning: string }> = {
  new: { label: "New", meaning: "Received and not yet reviewed." },
  under_review: { label: "Under Review", meaning: "Being assessed by staff." },
  awaiting_information: {
    label: "Awaiting Information",
    meaning: "SYDER has requested more details.",
  },
  verified: {
    label: "Verified",
    meaning: "Relevant details/evidence have been checked; this is not a promise of work.",
  },
  accepted_for_matching: {
    label: "Accepted for Matching",
    meaning: "Suitable for consideration against a request.",
  },
  match_proposed: {
    label: "Match Proposed",
    meaning: "A possible provider/customer match has been identified.",
  },
  in_progress: {
    label: "In Progress",
    meaning: "An approved project or coordination activity is underway.",
  },
  completed: { label: "Completed", meaning: "The relevant process or project is complete." },
  declined: { label: "Declined", meaning: "Not proceeding; reason recorded internally." },
  archived: {
    label: "Archived",
    meaning: "Closed and retained according to the retention policy.",
  },
};

export const DEPARTMENT_IDS = [
  "executive",
  "resources",
  "technology",
  "operations",
  "commercial",
] as const;
export type DepartmentId = (typeof DEPARTMENT_IDS)[number];

export const DEPARTMENTS: Record<DepartmentId, { label: string; duties: string }> = {
  executive: {
    label: "Executive (CEO)",
    duties: "Organisation-wide oversight, staff access approval and sensitive decisions.",
  },
  resources: {
    label: "Resources (CRO)",
    duties: "Skilled individual registrations, skills evidence, resource listings and suppliers.",
  },
  technology: {
    label: "Technology (CTO)",
    duties: "Website, dashboard, access controls and reliability. No business records by default.",
  },
  operations: {
    label: "Operations (COO)",
    duties: "Accepted requests, project records, operational tasks and delivery progress.",
  },
  commercial: {
    label: "Commercial (CCO)",
    duties: "Customer and corporate enquiries, partnership leads and customer communication.",
  },
};

const ALL_QUEUES: readonly QueueId[] = QUEUE_IDS;

/** Mirrors the database rule that decides which queues a staff member may open. */
export function queuesForStaff(staff: {
  isAdmin: boolean;
  active: boolean;
  department: string;
}): readonly QueueId[] {
  if (!staff.active) return [];
  if (staff.isAdmin || staff.department === "executive") return ALL_QUEUES;
  if (staff.department === "resources") return ["skilled_individual", "resource"];
  if (staff.department === "commercial")
    return ["customer_request", "partnership", "contact", "feedback"];
  if (staff.department === "operations") return ["customer_request", "feedback"];
  return [];
}

export function isQueueId(value: unknown): value is QueueId {
  return typeof value === "string" && ALL_QUEUES.some((q) => q === value);
}

export function isStatusId(value: unknown): value is StatusId {
  return typeof value === "string" && STATUS_IDS.some((s) => s === value);
}

export function isDepartmentId(value: unknown): value is DepartmentId {
  return typeof value === "string" && DEPARTMENT_IDS.some((d) => d === value);
}

export function statusLabel(value: string): string {
  return isStatusId(value) ? STATUSES[value].label : value;
}

export function queueLabel(value: string): string {
  return isQueueId(value) ? QUEUES[value].label : value;
}

export function departmentLabel(value: string | null): string {
  if (value === null) return "Unassigned";
  return isDepartmentId(value) ? DEPARTMENTS[value].label : "Unassigned";
}

/** Open work = anything staff still need to act on. */
export const OPEN_STATUSES: readonly StatusId[] = [
  "new",
  "under_review",
  "awaiting_information",
  "verified",
  "accepted_for_matching",
  "match_proposed",
  "in_progress",
];

export const ATTACHMENT_RULES = {
  maxFiles: 4,
  maxBytes: 5 * 1024 * 1024,
  types: [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  accept: ".pdf,.jpg,.jpeg,.png,.webp,.docx",
  describe: "PDF, JPG, PNG, WEBP or DOCX. Up to 4 files, 5 MB each.",
} as const;

import type { QueueId } from "@/lib/workflow";

export type FieldType =
  | "text"
  | "email"
  | "tel"
  | "textarea"
  | "select"
  | "radio"
  | "multi"
  | "consent";

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: readonly string[];
  placeholder?: string;
  help?: string;
  maxLength?: number;
  half?: boolean;
}

export interface StepDef {
  title: string;
  description: string;
  fields: readonly FieldDef[];
}

export interface FormDef {
  id: QueueId;
  title: string;
  intro: string;
  steps: readonly StepDef[];
  attachments?: { label: string; help: string };
  submitLabel: string;
  /** Which answers fill the searchable columns of the stored record. */
  map: {
    name: string;
    email: string;
    organisation?: string;
    category?: string;
    location?: string;
    summary: string;
  };
}

const CONTACT_METHODS = ["Email", "Phone call", "WhatsApp"] as const;

export const SKILL_CATEGORIES = [
  "Construction & building",
  "Electrical",
  "Plumbing",
  "Carpentry & joinery",
  "Welding & metalwork",
  "Mechanical & automotive",
  "Agriculture",
  "Tailoring & textiles",
  "IT & digital",
  "Design & creative",
  "Education & training",
  "Health & care",
  "Transport & logistics",
  "Business & professional services",
  "Other",
] as const;

const PRIVACY: FieldDef = {
  name: "consent_privacy",
  label: "I have read the privacy notice and agree to SYDER storing this information.",
  type: "consent",
  required: true,
};

export const FORMS: Record<QueueId, FormDef> = {
  skilled_individual: {
    id: "skilled_individual",
    title: "Skilled Individual Registration",
    intro:
      "Tell us what you can do. SYDER staff review every registration before it is considered for opportunities.",
    submitLabel: "Submit registration",
    map: {
      name: "full_name",
      email: "email",
      category: "categories",
      location: "service_area",
      summary: "skills",
    },
    attachments: {
      label: "Certificates, licences or work examples (optional)",
      help: "Only upload documents you are happy for authorised SYDER staff to see.",
    },
    steps: [
      {
        title: "About you",
        description: "How SYDER staff can reach you.",
        fields: [
          { name: "full_name", label: "Full name", type: "text", required: true, maxLength: 120 },
          { name: "email", label: "Email", type: "email", required: true, half: true },
          { name: "phone", label: "Phone number", type: "tel", half: true },
          {
            name: "contact_method",
            label: "Preferred contact method",
            type: "radio",
            required: true,
            options: CONTACT_METHODS,
          },
          {
            name: "service_area",
            label: "Town, city or service area",
            type: "text",
            required: true,
            help: "A broad area is enough. Please do not enter a home address.",
            maxLength: 120,
          },
        ],
      },
      {
        title: "Skills",
        description: "What you offer and how experienced you are.",
        fields: [
          {
            name: "categories",
            label: "Skill categories",
            type: "multi",
            required: true,
            options: SKILL_CATEGORIES,
          },
          {
            name: "skills",
            label: "Skills and services offered",
            type: "textarea",
            required: true,
            placeholder: "For example: domestic wiring, solar installation, fault finding",
            maxLength: 2000,
          },
          {
            name: "experience",
            label: "Experience",
            type: "select",
            required: true,
            options: ["Less than 1 year", "1 to 3 years", "3 to 5 years", "5 to 10 years", "More than 10 years"],
            half: true,
          },
          {
            name: "availability",
            label: "Availability",
            type: "select",
            required: true,
            options: ["Full time", "Part time", "Evenings and weekends", "Project by project"],
            half: true,
          },
        ],
      },
      {
        title: "Evidence",
        description: "Anything that helps staff verify your work.",
        fields: [
          {
            name: "portfolio",
            label: "Work examples or portfolio",
            type: "textarea",
            placeholder: "Describe recent work, or paste links to photos or a portfolio",
            maxLength: 2000,
          },
          {
            name: "qualifications",
            label: "Certificates, licences or qualifications",
            type: "textarea",
            maxLength: 1500,
          },
          {
            name: "equipment",
            label: "Tools or equipment available",
            type: "textarea",
            maxLength: 1500,
          },
          {
            name: "rates",
            label: "Expected rates (optional)",
            type: "text",
            maxLength: 200,
          },
        ],
      },
      {
        title: "Consent",
        description: "Please confirm before you submit.",
        fields: [
          PRIVACY,
          {
            name: "consent_contact",
            label: "SYDER may contact me about this registration.",
            type: "consent",
            required: true,
          },
        ],
      },
    ],
  },
  customer_request: {
    id: "customer_request",
    title: "Request a Skilled Individual",
    intro:
      "Describe the skill, service or project you need. A submission is a request for SYDER to review, not a confirmed booking.",
    submitLabel: "Submit request",
    map: {
      name: "full_name",
      email: "email",
      organisation: "organisation",
      category: "skill_required",
      location: "location",
      summary: "description",
    },
    attachments: {
      label: "Supporting documents (optional)",
      help: "Drawings, briefs or photos that help explain the work.",
    },
    steps: [
      {
        title: "About you",
        description: "Who is making the request.",
        fields: [
          { name: "full_name", label: "Your name", type: "text", required: true, maxLength: 120, half: true },
          { name: "role", label: "Your role", type: "text", maxLength: 120, half: true },
          {
            name: "organisation",
            label: "Business or organisation (if applicable)",
            type: "text",
            maxLength: 160,
          },
          { name: "email", label: "Email", type: "email", required: true, half: true },
          { name: "phone", label: "Contact number", type: "tel", required: true, half: true },
          {
            name: "contact_method",
            label: "Preferred contact method",
            type: "radio",
            required: true,
            options: CONTACT_METHODS,
          },
        ],
      },
      {
        title: "What you need",
        description: "The skill or service and the work involved.",
        fields: [
          {
            name: "skill_required",
            label: "Skill, trade or service required",
            type: "select",
            required: true,
            options: SKILL_CATEGORIES,
          },
          {
            name: "description",
            label: "Description of the work",
            type: "textarea",
            required: true,
            maxLength: 3000,
          },
          {
            name: "need_type",
            label: "Type of need",
            type: "radio",
            required: true,
            options: ["One-off task", "Ongoing need", "Team requirement", "Larger project"],
          },
        ],
      },
      {
        title: "Project details",
        description: "Where and when the work would happen.",
        fields: [
          {
            name: "location",
            label: "Location or service area",
            type: "text",
            required: true,
            maxLength: 160,
            half: true,
          },
          {
            name: "timing",
            label: "Expected timing",
            type: "select",
            required: true,
            options: ["As soon as possible", "Within a month", "In 1 to 3 months", "More than 3 months away", "Flexible"],
            half: true,
          },
          { name: "project_details", label: "Project details", type: "textarea", maxLength: 3000 },
          { name: "budget", label: "Indicative budget (optional)", type: "text", maxLength: 200 },
        ],
      },
      {
        title: "Consent",
        description: "Please confirm before you submit.",
        fields: [
          PRIVACY,
          {
            name: "consent_contact",
            label: "SYDER may contact me about this request.",
            type: "consent",
            required: true,
          },
          {
            name: "consent_request",
            label: "I understand this is a request, not a confirmed booking.",
            type: "consent",
            required: true,
          },
        ],
      },
    ],
  },
  contact: {
    id: "contact",
    title: "General Contact",
    intro: "Ask a question or tell us how we can help.",
    submitLabel: "Send message",
    map: { name: "full_name", email: "email", category: "subject", summary: "message" },
    steps: [
      {
        title: "Your message",
        description: "",
        fields: [
          { name: "full_name", label: "Name", type: "text", required: true, maxLength: 120, half: true },
          { name: "email", label: "Email", type: "email", required: true, half: true },
          { name: "subject", label: "Subject", type: "text", required: true, maxLength: 160 },
          { name: "message", label: "Message", type: "textarea", required: true, maxLength: 3000 },
          PRIVACY,
        ],
      },
    ],
  },
  resource: {
    id: "resource",
    title: "Resource / Material Listing",
    intro:
      "List materials, equipment or other resources that are sitting unused. Staff review each listing before anything is shared.",
    submitLabel: "Submit listing",
    map: {
      name: "full_name",
      email: "email",
      organisation: "organisation",
      category: "resource_type",
      location: "location",
      summary: "description",
    },
    attachments: {
      label: "Photos or documents (optional)",
      help: "Photos of the resource or proof of ownership.",
    },
    steps: [
      {
        title: "About you",
        description: "Who is listing the resource.",
        fields: [
          { name: "full_name", label: "Your name", type: "text", required: true, maxLength: 120, half: true },
          { name: "organisation", label: "Organisation (if applicable)", type: "text", maxLength: 160, half: true },
          { name: "email", label: "Email", type: "email", required: true, half: true },
          { name: "phone", label: "Phone number", type: "tel", half: true },
        ],
      },
      {
        title: "The resource",
        description: "What it is, how much there is and where it came from.",
        fields: [
          {
            name: "resource_type",
            label: "Resource type",
            type: "select",
            required: true,
            options: ["Building materials", "Tools & equipment", "Machinery", "Vehicles", "Land or space", "Surplus stock", "Other"],
            half: true,
          },
          {
            name: "condition",
            label: "Condition",
            type: "select",
            required: true,
            options: ["New", "Good", "Fair", "Needs repair"],
            half: true,
          },
          { name: "description", label: "Description", type: "textarea", required: true, maxLength: 3000 },
          { name: "quantity", label: "Quantity", type: "text", required: true, maxLength: 120, half: true },
          { name: "location", label: "Location", type: "text", required: true, maxLength: 160, half: true },
          { name: "source", label: "Source of the resource", type: "text", required: true, maxLength: 300 },
        ],
      },
      {
        title: "Consent",
        description: "Please confirm before you submit.",
        fields: [
          {
            name: "consent_ownership",
            label: "I own this resource or have permission to list it.",
            type: "consent",
            required: true,
          },
          PRIVACY,
        ],
      },
    ],
  },
  partnership: {
    id: "partnership",
    title: "Partnership Enquiry",
    intro: "Propose a collaboration with SYDER.",
    submitLabel: "Send enquiry",
    map: {
      name: "contact_person",
      email: "email",
      organisation: "organisation",
      summary: "proposal",
    },
    steps: [
      {
        title: "Your proposal",
        description: "",
        fields: [
          { name: "organisation", label: "Organisation", type: "text", required: true, maxLength: 160 },
          { name: "contact_person", label: "Contact person", type: "text", required: true, maxLength: 120, half: true },
          { name: "role", label: "Role", type: "text", required: true, maxLength: 120, half: true },
          { name: "email", label: "Email", type: "email", required: true },
          { name: "proposal", label: "Collaboration proposal", type: "textarea", required: true, maxLength: 3000 },
          PRIVACY,
        ],
      },
    ],
  },
  feedback: {
    id: "feedback",
    title: "Feedback or Complaint",
    intro: "Tell us what went well or what went wrong. Complaints are reviewed by authorised staff.",
    submitLabel: "Send feedback",
    map: { name: "email", email: "email", category: "category", summary: "description" },
    steps: [
      {
        title: "Your feedback",
        description: "",
        fields: [
          {
            name: "reference_number",
            label: "Reference number (if you have one)",
            type: "text",
            maxLength: 40,
            placeholder: "SYD-RQ-26-01001",
            half: true,
          },
          { name: "email", label: "Contact email", type: "email", required: true, half: true },
          {
            name: "category",
            label: "Category",
            type: "select",
            required: true,
            options: ["Compliment", "Suggestion", "Complaint", "Privacy or data request", "Other"],
          },
          { name: "description", label: "Description", type: "textarea", required: true, maxLength: 3000 },
          {
            name: "follow_up",
            label: "Requested follow-up",
            type: "radio",
            required: true,
            options: ["Please reply to me", "No reply needed"],
          },
          PRIVACY,
        ],
      },
    ],
  },
};

export function allFields(form: FormDef): FieldDef[] {
  return form.steps.flatMap((step) => [...step.fields]);
}

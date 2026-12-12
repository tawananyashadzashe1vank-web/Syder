import { z } from "zod";

import { allFields, type FieldDef, type FormDef } from "./definitions";

export type FormValue = string | string[] | boolean;
export type FormValues = Record<string, FormValue>;

function fieldSchema(field: FieldDef): z.ZodType<FormValue> {
  const max = field.maxLength ?? 300;
  switch (field.type) {
    case "consent":
      return field.required
        ? z.boolean().refine((v) => v, "Please tick this box to continue.")
        : z.boolean();
    case "multi": {
      const options = field.options ?? [];
      const list = z.array(z.string().refine((v) => options.includes(v), "Choose from the list."));
      return field.required ? list.min(1, "Choose at least one.") : list;
    }
    case "select":
    case "radio": {
      const options = field.options ?? [];
      return z.string().refine((v) => {
        if (v === "") return !field.required;
        return options.includes(v);
      }, field.required ? "Please choose an option." : "Choose from the list.");
    }
    case "email":
      return z
        .string()
        .trim()
        .max(254, "This email is too long.")
        .refine((v) => {
          if (v === "") return !field.required;
          return z.email().safeParse(v).success;
        }, "Enter a valid email address.");
    case "tel":
      return z
        .string()
        .trim()
        .max(30, "This number is too long.")
        .refine((v) => {
          if (v === "") return !field.required;
          return /^[+()\d\s-]{6,30}$/.test(v);
        }, "Enter a valid phone number.");
    case "text":
    case "textarea":
      return z
        .string()
        .trim()
        .max(max, `Please keep this under ${max} characters.`)
        .refine((v) => !field.required || v.length > 0, "This field is required.");
    default:
      return z.string();
  }
}

export function emptyValue(field: FieldDef): FormValue {
  if (field.type === "consent") return false;
  if (field.type === "multi") return [];
  return "";
}

export function emptyValues(form: FormDef): FormValues {
  const values: FormValues = {};
  for (const field of allFields(form)) values[field.name] = emptyValue(field);
  return values;
}

/** Returns one message per invalid field; an empty object means the answers are valid. */
export function validateFields(fields: readonly FieldDef[], values: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of fields) {
    const result = fieldSchema(field).safeParse(values[field.name] ?? emptyValue(field));
    if (!result.success) {
      errors[field.name] = result.error.issues[0]?.message ?? "Please check this field.";
    }
  }
  return errors;
}

/** Keeps only the answers the form defines, trimmed, or throws when any is invalid. */
export function parseSubmission(form: FormDef, raw: unknown): FormValues {
  const input = z.record(z.string(), z.unknown()).parse(raw);
  const clean: FormValues = {};
  for (const field of allFields(form)) {
    const result = fieldSchema(field).safeParse(input[field.name] ?? emptyValue(field));
    if (!result.success) {
      throw new Error(`${field.label}: ${result.error.issues[0]?.message ?? "invalid"}`);
    }
    clean[field.name] = result.data;
  }
  return clean;
}

export function valueAsText(value: FormValue | undefined): string {
  if (value === undefined) return "";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.join(", ");
  return value;
}

import { Check } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { FieldDef } from "@/lib/forms/definitions";
import type { FormValue } from "@/lib/forms/schema";
import { cn } from "@/lib/utils";

interface Props {
  formId: string;
  field: FieldDef;
  value: FormValue;
  error: string | undefined;
  onChange: (value: FormValue) => void;
}

const CONTROL =
  "h-12 rounded-xl border-input bg-surface px-4 text-base shadow-none focus-visible:ring-2 focus-visible:ring-ring";

export function FormField({ formId, field, value, error, onChange }: Props) {
  const id = `${formId}-${field.name}`;
  const errorId = `${id}-error`;
  const helpId = `${id}-help`;
  const described = [error ? errorId : null, field.help ? helpId : null].filter(Boolean).join(" ");
  const aria = {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": described.length > 0 ? described : undefined,
  };
  const text = typeof value === "string" ? value : "";

  const label = (
    <>
      {field.label}
      {field.required ? (
        <span className="text-destructive" aria-hidden="true">
          {" "}
          *
        </span>
      ) : null}
    </>
  );
  const footer = (
    <>
      {field.help ? (
        <p id={helpId} className="mt-1.5 text-sm text-muted-foreground">
          {field.help}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </>
  );

  if (field.type === "consent") {
    const checked = value === true;
    return (
      <div className="sm:col-span-2">
        <label
          htmlFor={id}
          className={cn(
            "flex cursor-pointer items-start gap-3 rounded-2xl border bg-surface p-4 transition-colors",
            checked ? "border-primary" : "border-input",
            error && "border-destructive",
          )}
        >
          <input
            id={id}
            type="checkbox"
            className="peer sr-only"
            checked={checked}
            required={field.required}
            onChange={(event) => onChange(event.target.checked)}
            {...aria}
          />
          <span
            className={cn(
              "mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-md border peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
              checked ? "border-primary bg-primary text-primary-foreground" : "border-input",
            )}
            aria-hidden="true"
          >
            {checked ? <Check className="size-4" /> : null}
          </span>
          <span className="text-base">{label}</span>
        </label>
        {footer}
      </div>
    );
  }

  if (field.type === "radio" || field.type === "multi") {
    const selected = Array.isArray(value) ? value : text === "" ? [] : [text];
    const multi = field.type === "multi";
    return (
      <fieldset className="sm:col-span-2" {...aria}>
        <legend className="mb-2 text-sm font-semibold">{label}</legend>
        <div className="flex flex-wrap gap-2">
          {(field.options ?? []).map((option) => {
            const on = selected.includes(option);
            return (
              <label
                key={option}
                className={cn(
                  "cursor-pointer rounded-full border px-4 py-2.5 text-sm transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
                  on
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-surface hover:border-primary/60",
                )}
              >
                <input
                  type={multi ? "checkbox" : "radio"}
                  name={id}
                  className="sr-only"
                  checked={on}
                  onChange={() => {
                    if (!multi) onChange(option);
                    else onChange(on ? selected.filter((v) => v !== option) : [...selected, option]);
                  }}
                />
                {option}
              </label>
            );
          })}
        </div>
        {footer}
      </fieldset>
    );
  }

  return (
    <div className={cn(!field.half && "sm:col-span-2")}>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {label}
      </label>
      {field.type === "textarea" ? (
        <Textarea
          id={id}
          value={text}
          rows={4}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          required={field.required}
          onChange={(event) => onChange(event.target.value)}
          className={cn(CONTROL, "h-auto min-h-28 py-3")}
          {...aria}
        />
      ) : field.type === "select" ? (
        <select
          id={id}
          value={text}
          required={field.required}
          onChange={(event) => onChange(event.target.value)}
          className={cn(CONTROL, "w-full border")}
          {...aria}
        >
          <option value="">Choose…</option>
          {(field.options ?? []).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : (
        <Input
          id={id}
          type={field.type}
          value={text}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          required={field.required}
          autoComplete={
            field.type === "email" ? "email" : field.type === "tel" ? "tel" : field.name === "full_name" ? "name" : "off"
          }
          onChange={(event) => onChange(event.target.value)}
          className={CONTROL}
          {...aria}
        />
      )}
      {footer}
    </div>
  );
}

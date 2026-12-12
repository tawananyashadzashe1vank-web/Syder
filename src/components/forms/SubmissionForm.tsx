import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRight, CheckCircle2, Copy, Loader2, Paperclip, X } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { FormField } from "@/components/forms/FormField";
import { FORMS } from "@/lib/forms/definitions";
import { emptyValues, validateFields, type FormValue, type FormValues } from "@/lib/forms/schema";
import { submitForm } from "@/lib/submissions.functions";
import { cn } from "@/lib/utils";
import { ATTACHMENT_RULES, type QueueId } from "@/lib/workflow";

function formatSize(bytes: number): string {
  return bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function Success({
  reference,
  missingFiles,
  onAgain,
}: {
  reference: string;
  missingFiles: string[];
  onAgain: () => void;
}) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reference);
      toast.success("Reference number copied");
    } catch {
      toast.error("Copy did not work. Please write the number down.");
    }
  };
  return (
    <div className="rounded-3xl border border-border bg-card p-8 text-center sm:p-12" role="status">
      <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-ember-soft text-success">
        <CheckCircle2 className="size-8" />
      </span>
      <h2 className="mt-6 text-3xl font-bold">Received. Thank you.</h2>
      <p className="mx-auto mt-3 max-w-md text-muted-foreground">
        Your submission has been saved and is waiting for SYDER staff to review it. Keep this
        reference number: you will need it if you contact us about this submission.
      </p>
      <div className="mx-auto mt-6 inline-flex items-center gap-3 rounded-2xl border border-dashed border-primary/40 bg-surface px-5 py-4">
        <span className="font-display text-2xl font-bold tracking-wide" data-testid="reference">
          {reference}
        </span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex size-10 items-center justify-center rounded-full border border-border hover:bg-accent"
          aria-label="Copy reference number"
        >
          <Copy className="size-4" />
        </button>
      </div>
      {missingFiles.length > 0 ? (
        <div role="alert" className="mx-auto mt-6 max-w-md rounded-2xl border border-destructive/50 p-4 text-left text-sm">
          <p className="font-semibold">Your answers were saved, but these files were not:</p>
          <ul className="mt-2 list-disc pl-5">
            {missingFiles.map((name) => (
              <li key={name} className="break-words">
                {name}
              </li>
            ))}
          </ul>
          <p className="mt-2">
            Please do not submit the form again. Send the files through the{" "}
            <Link to="/contact" className="font-semibold underline underline-offset-4">
              contact page
            </Link>{" "}
            and quote your reference number.
          </p>
        </div>
      ) : null}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
          Back to home
        </Link>
        <button
          type="button"
          onClick={onAgain}
          className="rounded-full border border-border px-6 py-3 text-sm font-semibold"
        >
          Submit another
        </button>
      </div>
    </div>
  );
}

export function SubmissionForm({ formId }: { formId: QueueId }) {
  const form = FORMS[formId];
  const [values, setValues] = useState<FormValues>(() => emptyValues(form));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [stepIndex, setStepIndex] = useState(0);
  const [files, setFiles] = useState<File[]>([]);
  const [trap, setTrap] = useState("");
  const [reference, setReference] = useState<string | null>(null);
  const [missingFiles, setMissingFiles] = useState<string[]>([]);
  const top = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const submit = useServerFn(submitForm);

  const mutation = useMutation({
    mutationFn: (payload: FormData) => submit({ data: payload }),
    onSuccess: (result) => {
      if (result.ok) {
        setMissingFiles(result.missingFiles);
        setReference(result.reference);
        top.current?.scrollIntoView({ block: "start" });
      } else {
        toast.error("We could not save your submission. Please try again.");
      }
    },
    onError: () => toast.error("We could not save your submission. Please check your connection and try again."),
  });

  const step = form.steps[stepIndex] ?? form.steps[0];
  if (!step) return null;
  const isLast = stepIndex === form.steps.length - 1;
  const multiStep = form.steps.length > 1;

  const setValue = (name: string, value: FormValue) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!(name in current)) return current;
      const { [name]: _removed, ...rest } = current;
      return rest;
    });
  };

  const focusFirstError = (found: Record<string, string>) => {
    const first = step.fields.find((field) => field.name in found);
    if (!first) return;
    const element = document.getElementById(`${formId}-${first.name}`);
    if (element) element.focus();
    else top.current?.scrollIntoView({ block: "start" });
  };

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = [...files];
    for (const file of Array.from(list)) {
      if (next.length >= ATTACHMENT_RULES.maxFiles) {
        toast.error(`You can attach up to ${ATTACHMENT_RULES.maxFiles} files.`);
        break;
      }
      if (!ATTACHMENT_RULES.types.some((type) => type === file.type)) {
        toast.error(`${file.name}: this file type is not accepted.`);
        continue;
      }
      if (file.size > ATTACHMENT_RULES.maxBytes) {
        toast.error(`${file.name} is larger than 5 MB.`);
        continue;
      }
      next.push(file);
    }
    setFiles(next);
    if (fileInput.current) fileInput.current.value = "";
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (mutation.isPending) return;
    const found = validateFields(step.fields, values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirstError(found);
      return;
    }
    if (!isLast) {
      setStepIndex(stepIndex + 1);
      top.current?.scrollIntoView({ block: "start" });
      return;
    }
    const payload = new FormData();
    payload.set("form", formId);
    payload.set("values", JSON.stringify(values));
    payload.set("website", trap);
    for (const file of files) payload.append("files", file);
    mutation.mutate(payload);
  };

  const reset = () => {
    setValues(emptyValues(form));
    setFiles([]);
    setStepIndex(0);
    setReference(null);
  };

  if (reference !== null) {
    return (
      <div ref={top} className="scroll-mt-24">
        <Success reference={reference} missingFiles={missingFiles} onAgain={reset} />
      </div>
    );
  }

  return (
    <div ref={top} className="scroll-mt-24">
      <form
        onSubmit={onSubmit}
        noValidate
        className="rounded-3xl border border-border bg-card p-6 shadow-lift sm:p-10"
        aria-label={form.title}
      >
        {multiStep ? (
          <ol className="mb-8 grid gap-2" style={{ gridTemplateColumns: `repeat(${form.steps.length}, minmax(0, 1fr))` }}>
            {form.steps.map((item, index) => (
              <li key={item.title} aria-current={index === stepIndex ? "step" : undefined}>
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-colors",
                    index <= stepIndex ? "bg-ember" : "bg-border",
                  )}
                />
                <span
                  className={cn(
                    "mt-2 block truncate text-xs font-semibold",
                    index === stepIndex ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {index + 1}. {item.title}
                </span>
              </li>
            ))}
          </ol>
        ) : null}
        {multiStep ? (
          <div className="mb-8">
            <p className="eyebrow text-ember">
              Step {stepIndex + 1} of {form.steps.length}
            </p>
            <h2 className="mt-2 text-2xl font-bold">{step.title}</h2>
            {step.description ? <p className="mt-1 text-muted-foreground">{step.description}</p> : null}
          </div>
        ) : null}
        <div className="grid gap-6 sm:grid-cols-2">
          {step.fields.map((field) => (
            <FormField
              key={field.name}
              formId={formId}
              field={field}
              value={values[field.name] ?? ""}
              error={errors[field.name]}
              onChange={(value) => setValue(field.name, value)}
            />
          ))}
          {isLast && form.attachments ? (
            <div className="sm:col-span-2">
              <p className="text-sm font-semibold">{form.attachments.label}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {form.attachments.help} {ATTACHMENT_RULES.describe}
              </p>
              <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-input bg-surface px-4 py-6 text-sm font-semibold hover:border-primary has-focus-visible:ring-2 has-focus-visible:ring-ring">
                <Paperclip className="size-4" />
                Choose files
                <input
                  ref={fileInput}
                  type="file"
                  multiple
                  accept={ATTACHMENT_RULES.accept}
                  className="sr-only"
                  onChange={(event) => addFiles(event.target.files)}
                />
              </label>
              {files.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {files.map((file, index) => (
                    <li
                      key={`${file.name}-${file.size}-${file.lastModified}`}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-surface px-4 py-2 text-sm"
                    >
                      <span className="min-w-0 truncate">
                        {file.name} <span className="text-muted-foreground">({formatSize(file.size)})</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setFiles(files.filter((_, i) => i !== index))}
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full hover:bg-accent"
                        aria-label={`Remove ${file.name}`}
                      >
                        <X className="size-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </div>
        {/* Left empty by people; filled by automated spam. */}
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label>
            Website
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={trap}
              onChange={(event) => setTrap(event.target.value)}
            />
          </label>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
          {stepIndex > 0 ? (
            <button
              type="button"
              onClick={() => setStepIndex(stepIndex - 1)}
              className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold"
            >
              <ArrowLeft className="size-4" />
              Back
            </button>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex items-center gap-2 rounded-full bg-ember px-7 py-3 text-sm font-semibold text-ember-foreground shadow-ember transition-transform hover:-translate-y-0.5 disabled:opacity-60"
          >
            {mutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            {isLast ? (mutation.isPending ? "Saving…" : form.submitLabel) : "Continue"}
            {!isLast ? <ArrowRight className="size-4" /> : null}
          </button>
        </div>
      </form>
      <p className="mt-4 text-sm text-muted-foreground">
        Fields marked * are required. Read how we use your information in the{" "}
        <Link to="/legal" className="font-semibold text-foreground underline underline-offset-4">
          privacy notice
        </Link>
        .
      </p>
    </div>
  );
}

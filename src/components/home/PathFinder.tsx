import { Boxes, Hammer, Handshake, HelpCircle, Search, Wrench, type LucideIcon } from "lucide-react";
import { useState } from "react";

import { CtaLink } from "@/components/site/PageShell";
import { cn } from "@/lib/utils";

type Side = "offer" | "need";

interface Choice {
  id: string;
  icon: LucideIcon;
  label: string;
  title: string;
  text: string;
  to: "/register" | "/request" | "/list-resource" | "/partnership" | "/contact";
  cta: string;
}

const CHOICES: Record<Side, readonly Choice[]> = {
  offer: [
    {
      id: "skills",
      icon: Hammer,
      label: "My skills or services",
      title: "Register as a skilled individual",
      text: "Tell us about your skills, experience and availability. Staff review every registration; registering is not a promise of work.",
      to: "/register",
      cta: "Register your skills",
    },
    {
      id: "materials",
      icon: Boxes,
      label: "Materials or equipment",
      title: "List a resource",
      text: "Describe the materials or equipment that are sitting unused so staff can consider where they could be put to work.",
      to: "/list-resource",
      cta: "List a resource",
    },
    {
      id: "partner",
      icon: Handshake,
      label: "A collaboration",
      title: "Propose a partnership",
      text: "Organisations that share the goal of activating unused potential can send a proposal for staff to review.",
      to: "/partnership",
      cta: "Partner with SYDER",
    },
  ],
  need: [
    {
      id: "person",
      icon: Search,
      label: "A skilled person",
      title: "Request a skilled individual",
      text: "Describe the skill you are looking for. Staff review each request before anyone is contacted.",
      to: "/request",
      cta: "Make a request",
    },
    {
      id: "project",
      icon: Wrench,
      label: "Help with a project",
      title: "Describe your project",
      text: "Share what the project involves, where and when. Staff review the request and reply with the next step.",
      to: "/request",
      cta: "Describe your project",
    },
    {
      id: "question",
      icon: HelpCircle,
      label: "An answer to a question",
      title: "Contact SYDER",
      text: "Not sure which form fits? Send a message and a member of staff will point you the right way.",
      to: "/contact",
      cta: "Contact us",
    },
  ],
};

const SIDES: readonly { id: Side; label: string }[] = [
  { id: "offer", label: "I have something to offer" },
  { id: "need", label: "I need something" },
];

export function PathFinder() {
  const [side, setSide] = useState<Side>("offer");
  const [picked, setPicked] = useState<Record<Side, string>>({ offer: "skills", need: "person" });
  const choices = CHOICES[side];
  const choice = choices.find((item) => item.id === picked[side]) ?? choices[0];

  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <div
          role="group"
          aria-label="What brings you here?"
          className="inline-grid w-full grid-cols-2 rounded-full border border-border bg-card p-1 sm:w-auto"
        >
          {SIDES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={side === item.id}
              onClick={() => setSide(item.id)}
              className={cn(
                "rounded-full px-4 py-2.5 text-sm font-semibold transition-colors",
                side === item.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Choose the closest fit" className="mt-5 grid gap-3">
          {choices.map((item) => {
            const selected = item.id === choice?.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setPicked((value) => ({ ...value, [side]: item.id }))}
                className={cn(
                  "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-2xl border bg-card p-4 text-left transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5",
                  selected ? "border-ember shadow-ember" : "border-border hover:border-ember/60",
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-11 shrink-0 items-center justify-center rounded-2xl transition-colors",
                    selected ? "bg-ember text-ember-foreground" : "bg-accent text-accent-foreground",
                  )}
                >
                  <item.icon className="size-5" />
                </span>
                <span className="min-w-0 font-display text-lg font-bold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      {choice ? (
        <div
          aria-live="polite"
          className="relative overflow-hidden rounded-3xl bg-ink p-7 text-ink-foreground sm:p-10"
        >
          <div className="ink-grid absolute inset-0 opacity-30" aria-hidden="true" />
          <div
            key={`${side}-${choice.id}`}
            className="relative flex h-full flex-col animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            <p className="eyebrow text-ember">Your best starting point</p>
            <h3 className="mt-3 text-3xl font-bold text-balance">{choice.title}</h3>
            <p className="mt-4 max-w-md text-lg text-ink-muted">{choice.text}</p>
            <div className="mt-auto pt-8">
              <CtaLink to={choice.to}>{choice.cta}</CtaLink>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

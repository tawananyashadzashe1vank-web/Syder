import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { Pipeline } from "@/components/three/LazyScenes";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    name: "Discover",
    text: "Skills, materials, equipment and services that are sitting idle are identified, by the people who hold them or the people who need them.",
  },
  {
    name: "Register",
    text: "Skilled individuals, customers and resource owners submit the right form. Every submission is stored and given a reference number.",
  },
  {
    name: "Verify",
    text: "Authorised SYDER staff check the relevant details and evidence. Verification is not a promise of work.",
  },
  {
    name: "Match",
    text: "Suitable providers are considered against requests. Staff review every proposed match before either party is contacted.",
  },
  {
    name: "Coordinate",
    text: "When a project proceeds, SYDER's operations team records the plan, the people involved and the progress.",
  },
  {
    name: "Deliver",
    text: "The work is completed, the outcome is recorded, and feedback is collected.",
  },
] as const;

export function ProcessSection() {
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const step = STEPS[active] ?? STEPS[0];

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    // The 3D track loads only when the visitor scrolls near it.
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const onKeys = (event: KeyboardEvent<HTMLButtonElement>) => {
    const last = STEPS.length - 1;
    const next =
      event.key === "ArrowRight"
        ? Math.min(last, active + 1)
        : event.key === "ArrowLeft"
          ? Math.max(0, active - 1)
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    document.getElementById(`process-tab-${next}`)?.focus();
  };

  return (
    <div>
      <div
        ref={stage}
        className="relative mt-10 h-44 overflow-hidden rounded-3xl border border-ink-line bg-ink sm:h-56"
      >
        <div className="ink-grid absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="absolute inset-0" aria-hidden="true">
          {visible ? <Pipeline count={STEPS.length} active={active} onSelect={setActive} /> : null}
        </div>
      </div>
      <div
        role="tablist"
        aria-label="How SYDER works, step by step"
        className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6"
      >
        {STEPS.map((item, index) => (
          <button
            key={item.name}
            type="button"
            role="tab"
            id={`process-tab-${index}`}
            aria-selected={index === active}
            aria-controls="process-panel"
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={onKeys}
            className={cn(
              "rounded-2xl border px-3 py-3 text-left transition-colors",
              index === active
                ? "border-ember bg-ember text-ember-foreground"
                : "border-border bg-card hover:border-ember/60",
            )}
          >
            <span className="block text-xs opacity-70">0{index + 1}</span>
            <span className="block font-display text-base font-bold">{item.name}</span>
          </button>
        ))}
      </div>
      <div
        id="process-panel"
        role="tabpanel"
        aria-labelledby={`process-tab-${active}`}
        className="mt-4 rounded-3xl border border-border bg-card p-6 sm:p-8"
      >
        <div
          className="h-1 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label="Progress through the steps"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={active + 1}
        >
          <div
            className="h-full origin-left rounded-full bg-ember transition-transform duration-500 ease-out"
            style={{ transform: `scaleX(${(active + 1) / STEPS.length})` }}
          />
        </div>
        <div key={active} className="mt-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <p className="eyebrow text-ember">
            Step {active + 1} of {STEPS.length}
          </p>
          <h3 className="mt-2 text-2xl font-bold">{step.name}</h3>
          <p className="mt-3 max-w-3xl text-lg text-muted-foreground">{step.text}</p>
        </div>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={() => setActive((value) => Math.max(0, value - 1))}
            disabled={active === 0}
            className="rounded-full border border-border px-5 py-2 text-sm font-semibold disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => setActive((value) => Math.min(STEPS.length - 1, value + 1))}
            disabled={active === STEPS.length - 1}
            className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-40"
          >
            Next step
          </button>
        </div>
      </div>
    </div>
  );
}

import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-8", className)} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-ink" />
      <g className="stroke-ink-muted" strokeWidth="3" strokeLinecap="round" opacity="0.7">
        <path d="M20 42 32 20M32 20l13 18M20 42l25-4" />
      </g>
      <circle cx="20" cy="42" r="5" className="fill-ink-muted" />
      <circle cx="45" cy="38" r="5" className="fill-ink-muted" />
      <circle cx="32" cy="20" r="7" className="fill-ember" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="rounded-[10px] ring-1 ring-ink-line" />
      <span className="font-display text-xl font-bold tracking-[0.14em]">SYDER</span>
    </span>
  );
}

import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Hammer, Search, ShieldCheck } from "lucide-react";
import { useRef, type PointerEvent } from "react";

import { cn } from "@/lib/utils";

const ROLES = [
  {
    to: "/register",
    icon: Hammer,
    title: "I am a Skilled Individual",
    purpose: "For a person with skills or services to offer.",
    action: "Register your skills",
  },
  {
    to: "/request",
    icon: Search,
    title: "I am Looking for a Skilled Individual",
    purpose: "For an individual, business or corporation seeking skills or services.",
    action: "Make a request",
  },
  {
    to: "/auth",
    icon: ShieldCheck,
    title: "I am Staff",
    purpose: "For authorised SYDER team members.",
    action: "Secure staff login",
  },
] as const;

function RoleCard({
  role,
  index,
  onFocusRole,
}: {
  role: (typeof ROLES)[number];
  index: number;
  onFocusRole: (index: number | null) => void;
}) {
  const card = useRef<HTMLAnchorElement>(null);
  const Icon = role.icon;

  const tilt = (event: PointerEvent<HTMLAnchorElement>) => {
    const element = card.current;
    if (!element || event.pointerType !== "mouse") return;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    element.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateY(-6px)`;
    element.style.setProperty("--glow-x", `${((x + 0.5) * 100).toFixed(1)}%`);
    element.style.setProperty("--glow-y", `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const rest = () => {
    if (card.current) card.current.style.transform = "";
    onFocusRole(null);
  };

  return (
    <Link
      ref={card}
      to={role.to}
      onPointerMove={tilt}
      onPointerEnter={() => onFocusRole(index)}
      onPointerLeave={rest}
      onFocus={() => onFocusRole(index)}
      onBlur={() => onFocusRole(null)}
      className={cn(
        "group relative flex min-h-56 flex-col overflow-hidden rounded-3xl border border-ink-line bg-ink/55 p-6 text-ink-foreground backdrop-blur-md",
        "transition-[transform,border-color,box-shadow] duration-300 ease-out will-change-transform hover:border-ember/70 hover:shadow-ember focus-visible:border-ember",
      )}
    >
      <span
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(320px circle at var(--glow-x, 50%) var(--glow-y, 50%), color-mix(in oklab, var(--ember) 28%, transparent), transparent 70%)",
        }}
        aria-hidden="true"
      />
      <span className="relative flex items-center justify-between">
        <span className="relative inline-flex size-12 items-center justify-center rounded-2xl bg-ember text-ember-foreground">
          <span className="pulse-ring absolute inset-0 rounded-2xl border border-ember opacity-0 group-hover:opacity-100" aria-hidden="true" />
          <Icon className="size-5" />
        </span>
        <span className="font-display text-sm text-ink-muted">0{index + 1}</span>
      </span>
      <span className="relative mt-6 block font-display text-2xl font-bold leading-tight">
        {role.title}
      </span>
      <span className="relative mt-2 block text-sm text-ink-muted">{role.purpose}</span>
      <span className="relative mt-auto flex items-center gap-2 pt-6 text-sm font-semibold text-ember">
        {role.action}
        <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

export function RoleSelector({ onFocusRole }: { onFocusRole: (index: number | null) => void }) {
  return (
    <div id="choose" className="scroll-mt-24">
      <h2 className="eyebrow text-ember">Choose who you are</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {ROLES.map((role, index) => (
          <RoleCard key={role.to} role={role} index={index} onFocusRole={onFocusRole} />
        ))}
      </div>
      <p className="mt-4 text-sm text-ink-muted">
        Picked the wrong one? Come back to this screen at any time and choose again.
      </p>
    </div>
  );
}

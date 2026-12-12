import type { PointerEvent, ReactNode } from "react";

import { cn } from "@/lib/utils";

function tilt(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse") return;
  const element = event.currentTarget;
  const rect = element.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  element.style.setProperty("--glow-x", `${((x + 0.5) * 100).toFixed(1)}%`);
  element.style.setProperty("--glow-y", `${((y + 0.5) * 100).toFixed(1)}%`);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
}
function rest(event: PointerEvent<HTMLDivElement>) {
  event.currentTarget.style.transform = "";
}


/** Leans a card toward the pointer and moves a soft glow under it. Mouse only. */
export function TiltCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      onPointerMove={tilt}
      onPointerLeave={rest}
      className={cn(
        "group/tilt relative h-full overflow-hidden transition-[transform,box-shadow,border-color] duration-300 ease-out will-change-transform hover:border-ember/60 hover:shadow-lift",
        className,
      )}
    >
      <span className="tilt-glow pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100" aria-hidden="true" />
      <div className="relative flex h-full flex-col">{children}</div>
    </div>
  );
}

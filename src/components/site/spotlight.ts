import type { PointerEvent } from "react";

/** Moves the soft light of a `spotlight-glow` layer to the pointer. */
export function trackSpotlight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const element = event.currentTarget;
  const rect = element.getBoundingClientRect();
  element.style.setProperty("--spot-x", `${(event.clientX - rect.left).toFixed(0)}px`);
  element.style.setProperty("--spot-y", `${(event.clientY - rect.top).toFixed(0)}px`);
}

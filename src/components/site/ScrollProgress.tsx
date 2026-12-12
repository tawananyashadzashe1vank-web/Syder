import { useEffect, useRef } from "react";

/** A thin line under the header that fills as the visitor reads down the page. */
export function ScrollProgress() {
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const update = () => {
      const element = bar.current;
      if (!element) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      element.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <span
      ref={bar}
      data-testid="scroll-progress"
      className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-ember"
      style={{ transform: "scaleX(0)" }}
      aria-hidden="true"
    />
  );
}

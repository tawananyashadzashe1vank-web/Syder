import { ClientOnly } from "@tanstack/react-router";
import { Component, lazy, Suspense, type ReactNode } from "react";

const NetworkScene = lazy(() => import("./NetworkScene"));
const PipelineScene = lazy(() => import("./PipelineScene"));

/** If 3D cannot start on a device, the page keeps its still background instead of breaking. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function HeroNetwork({ focus }: { focus: number | null }) {
  return (
    <ClientOnly fallback={null}>
      <SceneBoundary>
        <Suspense fallback={null}>
          <NetworkScene focus={focus} />
        </Suspense>
      </SceneBoundary>
    </ClientOnly>
  );
}

export function Pipeline(props: { count: number; active: number; onSelect: (index: number) => void }) {
  return (
    <ClientOnly fallback={null}>
      <SceneBoundary>
        <Suspense fallback={null}>
          <PipelineScene {...props} />
        </Suspense>
      </SceneBoundary>
    </ClientOnly>
  );
}

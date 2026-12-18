import type { ComponentChildren } from "preact";
import { cn } from "@/ui/cn";

export interface GridBackgroundProps {
  readonly children?: ComponentChildren;
  readonly class?: string;
}

/**
 * Port of the Aceternity `@aceternity/grid-background-demo` registry item.
 *
 * The registry ships Tailwind classes and a React import; this viewer is
 * Preact with a hand-written stylesheet, so the same layers live in
 * `src/ui/styles.css` as `.jl-grid-*` rules. The demo's "Backgrounds"
 * placeholder text is intentionally left to the consumer's children.
 */
export default function GridBackground({
  children,
  class: className,
}: GridBackgroundProps) {
  return (
    <div class={cn("jl-grid-background", className)}>
      <div class="jl-grid-lines" aria-hidden="true" />
      <div class="jl-grid-fade" aria-hidden="true" />
      {children == null ? null : (
        <div class="jl-grid-content">{children}</div>
      )}
    </div>
  );
}

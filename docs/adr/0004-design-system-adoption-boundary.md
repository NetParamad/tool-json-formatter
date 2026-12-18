# Adopt the design system by layer, not by import

`starter-system-design` is a Next.js 16 / React 19 / Tailwind v4 component library with a
dual-mode shadcn registry. This project is a Preact 11 extension built by Vite into a popup
bundle and an IIFE content script, with no service worker, no remote code, and no runtime
network calls. The two stacks cannot share components, so "using the design system" had to be
decided per layer.

We adopt the **token layer and its contrast discipline**: the neutral OKLCH scale
(background, foreground, muted, border, ring) and the rule that text clears 4.5:1 against its
surface. Those values are copied into `src/ui/styles.css` as `--jl-*` custom properties.
We do not adopt the component layer (Radix primitives, shadcn components, the 133-item
registry), the Tailwind v4 build, or the Next.js app shell.

We own the **syntax highlight layer**. The design system ships no JSON token palette, so
`--jl-key`, `--jl-string`, `--jl-number`, `--jl-boolean`, `--jl-null`, `--jl-punct`, and
`--jl-comment` are this project's own, tuned against our neutral surfaces in both themes.

Consequences: tokens are copied rather than imported, so a design-system release is adopted by
diffing its `app/globals.css` and applying the delta by hand — there is no upgrade path that
compiles. Any new user-facing surface stays on the `--jl-*` scale so a future sync touches one
block. The syntax layer is ours to keep honest: every palette must hold 4.5:1 against the
light and dark surface it is used on, and adding a palette means adding both theme variants.

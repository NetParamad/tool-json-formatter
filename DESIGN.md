---
name: JSON Formatter
description: High-density, disciplined developer instrument for formatting, validating, and exploring JSON locally, using the shadcn/ui b3ERXGwGGG preset (nova, zinc, Noto Sans, JetBrains Mono).
colors:
  primary: "oklch(0.21 0.006 285.885)"
  primary-contrast: "oklch(0.985 0 0)"
  primary-dark: "oklch(0.92 0.004 286.32)"
  primary-contrast-dark: "oklch(0.21 0.006 285.885)"
  neutral-bg: "oklch(1 0 0)"
  neutral-bg-dark: "oklch(0.141 0.005 285.823)"
  neutral-panel: "oklch(1 0 0)"
  neutral-panel-dark: "oklch(0.21 0.006 285.885)"
  neutral-subtle: "oklch(0.967 0.001 286.375)"
  neutral-subtle-dark: "oklch(0.274 0.006 286.033)"
  neutral-border: "oklch(0.92 0.004 286.32)"
  neutral-border-dark: "oklch(1 0 0 / 10%)"
  neutral-border-control: "oklch(0.552 0.016 285.938)"
  text-primary: "oklch(0.141 0.005 285.823)"
  text-primary-dark: "oklch(0.985 0 0)"
  text-muted: "oklch(0.53 0.016 285.938)"
  text-muted-dark: "oklch(0.705 0.015 286.067)"
  ring: "oklch(0.552 0.016 285.938)"
  ring-dark: "oklch(0.705 0.015 286.067)"
  syntax-key: "oklch(0.52 0.22 305)"
  syntax-string: "oklch(0.5 0.17 145)"
  syntax-number: "oklch(0.55 0.18 55)"
  syntax-boolean: "oklch(0.55 0.2 260)"
  syntax-null: "oklch(0.556 0 0)"
  syntax-punct: "oklch(0.54 0 0)"
  syntax-comment: "oklch(0.52 0 0)"
  syntax-comment-dark: "oklch(0.6 0 0)"
  status-error: "oklch(0.577 0.245 27.325)"
  status-error-bg: "oklch(0.577 0.245 27.325 / 0.07)"
  status-error-border: "oklch(0.577 0.245 27.325 / 0.3)"
typography:
  body:
    fontFamily: "'Noto Sans Variable', system-ui, -apple-system, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  code:
    fontFamily: "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Noto Sans Variable', system-ui, -apple-system, sans-serif"
    fontSize: "11.5px"
    fontWeight: 500
    lineHeight: 1.4
  title:
    fontFamily: "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.3
  headline:
    fontFamily: "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  sm: "6px"
  md: "10px"
  lg: "14px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-contrast}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "32px"
  button-secondary:
    backgroundColor: "{colors.neutral-panel}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "32px"
  button-icon:
    backgroundColor: "transparent"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.sm}"
    size: "28px"
---

# Design System: JSON Formatter

## Overview

**Creative North Star: "The Precision Vernier"**

JSON Formatter is designed as an ultra-reliable, high-density developer instrument. Every pixel, character, and line serves clarity, inspectability, and rapid cognitive parsing. Like a fine mechanical vernier caliper, it prizes exact measurement over visual ornament: exact token columns, exact number representations, and unambiguous syntax highlights.

The interface maintains strict visual restraint. Chrome recedes to let the structured data lead. There are no decorative illustrations, gradients, or ambient noise. The same core viewer surface adapts seamlessly from an 800×600 standalone popup to a full-viewport content script takeover inside a shadow DOM.

**Preset:** [shadcn/ui create preset b3ERXGwGGG](https://ui.shadcn.com/create?preset=b3ERXGwGGG) — nova style, zinc base, default 0.625rem radius, Noto Sans body with JetBrains Mono headings and code. The viewer is hand-built Preact/CSS; `src/ui/styles.css` holds the exact token values. Where a preset colour falls just under 4.5:1 on a subtle surface, the stylesheet uses the nearest darker zinc step.

**Key Characteristics:**
- **Zero Distraction Chrome**: Clean neutral surfaces, subtle 1px dividers, and compact toolbars.
- **Surgical Typography**: Monospace code display with exact line heights, paired with modern geometric sans for controls and labels.
- **Accessible Syntax Density**: Default, GitHub, and Solarized JSON palettes, each with a light and dark variant, all measured at ≥4.5:1 against their own surface (worst case 4.62:1) plus ≥3:1 for interactive controls.
- **Dual-Surface Unity**: Identical visual tokens and components shared between popup tool mode and full-page content script mode.

## Colors

The palette is anchored in monochromatic neutrals with purposeful, high-contrast syntax highlights and functional accents.

### Primary
- **Zinc Ink / Zinc Mist** (`oklch(0.21 0.006 285.885)` light, `oklch(0.92 0.004 286.32)` dark): Used for primary actions, pressed controls, and the active theme option.

### Neutral
- **Base Canvas** (`oklch(1 0 0)` light, `oklch(0.141 0.005 285.823)` dark): The root surface and the inner data area of each pane.
- **Panel Surface** (`oklch(1 0 0)` light, `oklch(0.21 0.006 285.885)` dark): Header, pane heads, and cards on the subtle body gutter.
- **Subtle Surface** (`oklch(0.967 0.001 286.375)` light, `oklch(0.274 0.006 286.033)` dark): The gutter around the panes, tab track, and footer.
- **Structural Border** (`oklch(0.92 0.004 286.32)` light, `oklch(1 0 0 / 10%)` dark): 1px borders dividing header, pane cards, and footer.
- **Control Border** (`oklch(0.552 0.016 285.938)` light, `oklch(0.705 0.015 286.067)` dark): Form controls, inputs, and button outlines meeting WCAG 1.4.11 (≥3:1).
- **Text Primary** (`oklch(0.141 0.005 285.823)` light, `oklch(0.985 0 0)` dark): Primary data values, keys, and control labels.
- **Text Muted** (`oklch(0.53 0.016 285.938)` light, `oklch(0.705 0.015 286.067)` dark): Secondary metadata, character counts, and placeholders (≥4.5:1 on subtle surfaces).

### Syntax & Status
- **Syntax String** (#2e7d32 light, #98c379 dark): String literal values, achieving WCAG AA contrast.
- **Syntax Key** (#a626a4 light, #e06c75 dark): Object property names.
- **Syntax Number/Boolean** (#986801 light, #d19a66 dark): Scalar primitives and boolean tokens.
- **Syntax Null** (#6f6f74 light, #56b6c2 dark): Null tokens.
- **Status Error** (#cc0012 light, #e06c75 dark): Parser diagnostics, error panel badges, and invalid token carets.

### Named Rules
**The Instrument Restraint Rule.** Color is reserved exclusively for syntax discrimination, focus navigation, and error recovery. Decorative tints or brand washes are forbidden in the data viewport.

## Typography

**Heading Font:** 'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, monospace
**Body Font:** 'Noto Sans Variable', system-ui, -apple-system, sans-serif
**Label/Mono Font:** 'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, monospace

**Character:** Direct and technical. Noto Sans keeps controls and diagnostics legible, while JetBrains Mono gives brand, headings, and data the fixed widths and tabular alignment essential for code indentation.

### Hierarchy
- **Title** (600 weight, 13px, 1.3 line-height, JetBrains Mono): Brand wordmark, pane titles, and primary headers.
- **Body** (400 weight, 13px, 1.5 line-height): General UI text, control labels, and diagnostic descriptions.
- **Code** (400 weight, 12px, 1.5 line-height): JSON data values, keys, raw input textarea, and paths.
- **Label** (500 weight, 11.5px, 1.4 line-height): Secondary counts, column indicators, and option labels.

### Named Rules
**The Tabular Precision Rule.** All JSON keys, values, line numbers, and byte sizes must render in `JetBrains Mono Variable` with tabular numbers (`font-variant-numeric: tabular-nums`).

## Layout

The tool window operates at a fixed 800×600 canvas in popup mode, and responsive 100vw/100vh in content script page mode.

- **Split Pane (Tool Mode)**: 2-column grid (`minmax(0, 1fr) minmax(0, 1.1fr)`) separating raw input from formatted output, inside a 16px horizontal / 12px vertical subtle gutter with a 12px gap.
- **Pane Cards**: 1px border, `--jl-radius-lg` (14px) corners, and no rest shadow. The input card and output card share one visual treatment.
- **Header**: Fixed 52px height, opaque canvas surface.
- **Pane Heads**: 44px height housing view mode tabs (Formatted, Raw) and pane actions.
- **Footer**: Compact status bar displaying document size, node counts, depth, and duplicate key warnings.
- **Grid backdrop**: The Aceternity grid background (`@aceternity/grid-background-demo`, ported to the `.jl-grid-*` rules) is the backmost layer of the whole viewer — behind the header, panes, and empty state. It is a 40px zinc line grid with a subtle radial fade; the 78%-opaque pane surfaces let it read through without weakening code contrast.

## Elevation & Depth

Surfaces are strictly flat by default. Depth is conveyed entirely through 1px tonal boundary borders and subtle background value shifts (`--jl-bg-subtle`), never through decorative drop shadows.

### Shadow Vocabulary
- **Popover / Toast Elevation**: Tailwind `shadow-lg`-scale shadow for the formatting popover and transient notifications only.
- **Focus Ring**: A 2px solid `--jl-ring` outline at 2px offset (inset on the textarea) with ≥3:1 contrast against its surface.

### Named Rules
**The Flat-at-Rest Rule.** All persistent panels, sidebars, buttons, and rows sit on the same elevation plane at rest. Shadows appear only for temporary floating popovers/toasts; active tabs use a 1px hairline shadow.

## Shapes

- **Base Radius** (10px): Standard buttons, selects, the theme switch track, and the tab track.
- **Compact Radius** (6px): Icon buttons, inline menu actions, and small chips.
- **Overlay Radius** (14px): Pane cards, the file drop-zone overlay, the error panel, and the formatting popover.
- **Divider Lines**: Crisp 1px solid borders without feathering or drop shadows.

## Components

### Buttons
- **Shape**: 10px border radius, 32px height (`padding: 0 12px`).
- **Primary**: Solid zinc ink (or zinc mist in dark) with contrast text; hover mixes 80% primary with the canvas.
- **Secondary**: Outlined panel button with 1px structural border; hover uses the subtle surface and the control border.
- **Icon Button**: 28×28px hit area, transparent background at rest, `--jl-bg-subtle` on hover.
- **Pane actions**: Format (with label) plus icon-only Copy and Download actions. The icon-only controls keep their `aria-label` and tooltip; at 800px this leaves the pane header spare room instead of clipping the Download border.

### View Mode Tabs
- **Style**: Segmented tab track (subtle surface, 3px inset, 10px radius) with 26px tabs and 8px radius.
- **Active State**: Panel background, 600 weight text, hairline shadow, zero layout shift.

### Theme Switch
- **Style**: The same segmented track pattern with direct Auto / Light / Dark buttons and `aria-pressed` state, replacing the old cycling button.

### Error Panel
- **Style**: Alert container (`role="alert"`) with exact line/column callout, caret snippet preview, and one-click repair triggers.

## Long Content

Long content is never hidden from the reader, only deferred:

- **Long line**: the Formatted and Raw views wrap at the last break opportunity the line offers (`overflow-wrap: anywhere`, not `break-all`) so keys, numbers, and punctuation are never split mid-token. Wrapping is opt-in through the `wrapLines` setting; off, the line scrolls horizontally instead.
- **Large document**: above 1,000,000 characters the Formatted and Raw views switch to a virtualized, fixed-line-height window. Colour is applied per visible line (first 4,000 characters of each line), so the reading experience keeps syntax colour without paying for the whole document. Documents in this mode do not wrap, because virtualization depends on a known line height.

## Do's and Don'ts

### Do:
- **Do** preserve exact lexemes for numbers and duplicate keys in all views.
- **Do** ensure all interactive controls have a minimum touch/click target of 24×24px.
- **Do** maintain a minimum contrast ratio of 4.5:1 for body and syntax text against canvas backgrounds.
- **Do** keep the view tabs reachable by keyboard with roving tabindex and visible focus rings.

### Don't:
- **Don't** use decorative drop shadows or colored ambient glows on standard UI panels.
- **Don't** truncate large numbers or convert big integers to floating point numbers.
- **Don't** hide a long value behind a preview with no way to reveal it.
- **Don't** collapse or drop duplicate object keys.
- **Don't** load external fonts, scripts, or analytics over the network.

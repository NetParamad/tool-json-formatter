---
name: JSON Formatter
description: High-density, disciplined developer instrument for formatting, validating, and exploring JSON locally.
colors:
  primary: "#171717"
  primary-contrast: "#fafafa"
  neutral-bg: "#ffffff"
  neutral-panel: "#ffffff"
  neutral-subtle: "#f5f5f5"
  neutral-border: "#e5e5e5"
  neutral-border-control: "#8f8f8f"
  text-primary: "#0a0a0a"
  text-muted: "#737373"
  accent: "#155dfc"
  accent-soft: "#eff6ff"
  syntax-key: "#a626a4"
  syntax-string: "#2e7d32"
  syntax-number: "#986801"
  syntax-boolean: "#986801"
  syntax-null: "#6f6f74"
  syntax-punct: "#737373"
  syntax-comment: "#a0a1a7"
  status-error: "#cc0012"
  status-error-bg: "#fef2f2"
  status-error-border: "#cf6f6f"
typography:
  body:
    fontFamily: "'Geist', system-ui, -apple-system, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.45
  code:
    fontFamily: "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Geist', system-ui, -apple-system, sans-serif"
    fontSize: "11.5px"
    fontWeight: 500
    lineHeight: 1.4
  title:
    fontFamily: "'Geist', system-ui, -apple-system, sans-serif"
    fontSize: "13.5px"
    fontWeight: 650
    lineHeight: 1.3
  headline:
    fontFamily: "'Geist', system-ui, -apple-system, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  sm: "4px"
  md: "6px"
  lg: "10px"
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
    padding: "0 10px"
    height: "28px"
  button-secondary:
    backgroundColor: "{colors.neutral-panel}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "28px"
  button-icon:
    backgroundColor: "transparent"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.sm}"
    size: "24px"
---

# Design System: JSON Formatter

## Overview

**Creative North Star: "The Precision Vernier"**

JSON Formatter is designed as an ultra-reliable, high-density developer instrument. Every pixel, character, and line serves clarity, inspectability, and rapid cognitive parsing. Like a fine mechanical vernier caliper, it prizes exact measurement over visual ornament: exact token columns, exact number representations, and unambiguous syntax highlights.

The interface maintains strict visual restraint. Chrome recedes to let the structured data lead. There are no decorative illustrations, gradients, or ambient noise. The same core viewer surface adapts seamlessly from an 800×600 standalone popup to a full-viewport content script takeover inside a shadow DOM.

**Key Characteristics:**
- **Zero Distraction Chrome**: Clean neutral surfaces, subtle 1px dividers, and compact toolbars.
- **Surgical Typography**: Monospace code display with exact line heights, paired with modern geometric sans for controls and labels.
- **Accessible Syntax Density**: One Light / One Dark Pro syntax palettes tuned for rigorous contrast (≥4.5:1 text, ≥3:1 interactive controls).
- **Dual-Surface Unity**: Identical visual tokens and components shared between popup tool mode and full-page content script mode.

## Colors

The palette is anchored in monochromatic neutrals with purposeful, high-contrast syntax highlights and functional accents.

### Primary
- **Obsidian Dark / Crisp White** (#171717 light, #fafafa dark): Used for primary actions, prominent status badges, and brand anchors.

### Neutral
- **Base Canvas** (#ffffff light, #0a0a0a dark): The root surface for tree, code, and raw panes.
- **Panel Surface** (#ffffff light, #0a0a0a dark): Header, pane heads, and control bars.
- **Subtle Surface** (#f5f5f5 light, #262626 dark): Hover states, tab backgrounds, and active row highlights.
- **Structural Border** (#e5e5e5 light, #262626 dark): 1px borders dividing header, panes, and footer.
- **Control Border** (#8f8f8f light, #666666 dark): Form controls, inputs, and button outlines meeting WCAG 1.4.11 (≥3:1).
- **Text Primary** (#0a0a0a light, #fafafa dark): Primary data values, keys, and control labels.
- **Text Muted** (#737373 light, #a1a1a1 dark): Secondary metadata, character counts, and placeholders.

### Syntax & Status
- **Accent Blue** (#155dfc light, #54a2ff dark): Focus rings, active selections, and search match indicators.
- **Syntax String** (#2e7d32 light, #98c379 dark): String literal values, achieving WCAG AA contrast.
- **Syntax Key** (#a626a4 light, #e06c75 dark): Object property names.
- **Syntax Number/Boolean** (#986801 light, #d19a66 dark): Scalar primitives and boolean tokens.
- **Syntax Null** (#6f6f74 light, #56b6c2 dark): Null tokens.
- **Status Error** (#cc0012 light, #e06c75 dark): Parser diagnostics, error panel badges, and invalid token carets.

### Named Rules
**The Instrument Restraint Rule.** Color is reserved exclusively for syntax discrimination, focus navigation, and error recovery. Decorative tints or brand washes are forbidden in the data viewport.

## Typography

**Display Font:** 'Geist', system-ui, -apple-system, sans-serif
**Body Font:** 'Geist', system-ui, -apple-system, sans-serif
**Label/Mono Font:** 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace

**Character:** Modern geometric engineering. Geist provides neutral, highly legible system chrome, while Geist Mono delivers precise glyph widths and tabular alignment essential for tree rows and code indentation.

### Hierarchy
- **Title** (650 weight, 13.5px, 1.3 line-height): Brand wordmark and primary modal headers.
- **Body** (400 weight, 13px, 1.45 line-height): General UI text, tree node labels, and diagnostic descriptions.
- **Code** (400 weight, 12px, 1.5 line-height): JSON data values, keys, raw input textarea, and paths.
- **Label** (500 weight, 11.5px, 1.4 line-height): Secondary counts, column indicators, and option labels.

### Named Rules
**The Tabular Precision Rule.** All JSON keys, values, line numbers, and byte sizes must render in `Geist Mono` with tabular numbers (`font-variant-numeric: tabular-nums`).

## Layout

The tool window operates at a fixed 800×600 canvas in popup mode, and responsive 100vw/100vh in content script page mode.

- **Split Pane (Tool Mode)**: 2-column grid (`minmax(0, 1fr) minmax(0, 1.2fr)`) separating raw input from formatted output.
- **Header**: Fixed 46px height with backdrop blur (`backdrop-filter: blur(12px)`).
- **Pane Heads**: 38px height housing view mode tabs (Tree, Formatted, Raw) and pane actions.
- **Tree Rows**: 22px fixed row height with 16px per depth indentation guide lines.
- **Footer**: Compact status bar displaying document size, node counts, depth, and duplicate key warnings.

## Elevation & Depth

Surfaces are strictly flat by default. Depth is conveyed entirely through 1px tonal boundary borders and subtle background value shifts (`--jl-bg-subtle`), never through decorative drop shadows.

### Shadow Vocabulary
- **Toast Elevation** (`0 4px 12px rgba(0, 0, 0, 0.15)`): Transient floating notifications only.
- **Focus Ring** (`0 0 0 2px var(--jl-accent-soft), 0 0 0 4px var(--jl-accent)`): High-visibility keyboard focus state.

### Named Rules
**The Flat-at-Rest Rule.** All persistent panels, sidebars, buttons, and rows sit on the same elevation plane at rest. Shadows appear only for temporary floating toasts or focus rings.

## Shapes

- **Base Radius** (6px): Standard buttons, search fields, selects, and container tiles.
- **Compact Radius** (4px): Icon buttons, inline copy badges, and secondary chips.
- **Overlay Radius** (10px): File drop-zone overlay.
- **Divider Lines**: Crisp 1px solid borders without feathering or drop shadows.

## Components

### Buttons
- **Shape**: 6px border radius, 28px height (`padding: 0 10px`).
- **Primary**: Solid dark obsidian (`#171717`) with crisp contrast text (`#fafafa`).
- **Secondary**: Outlined panel button with 1px `--jl-border-control` (`#8f8f8f` light).
- **Icon Button**: 24×24px hit area, transparent background at rest, `--jl-bg-subtle` on hover.

### View Mode Tabs
- **Style**: Segmented tab control, 26px height, 5px radius.
- **Active State**: Solid subtle background (`--jl-bg-subtle`), 600 weight text, zero layout shift.

### Tree View Rows
- **Height**: 22px height per row with roving tabindex.
- **Hover/Focus**: Full-width highlight bar with 2px inset accent focus line.
- **Actions**: Inline copy path (`$`) and copy value icons accessible via mouse and keyboard shortcuts.

### Search Bar
- **Field**: Integrated search input with clear button, match counter (`1 of 12`), navigation arrows, and regex toggles (`Aa`, `ab`, `.*`).

### Error Panel
- **Style**: Alert container (`role="alert"`) with exact line/column callout, caret snippet preview, and one-click repair triggers.

## Do's and Don'ts

### Do:
- **Do** preserve exact lexemes for numbers and duplicate keys in all views.
- **Do** ensure all interactive controls have a minimum touch/click target of 24×24px.
- **Do** maintain a minimum contrast ratio of 4.5:1 for body and syntax text against canvas backgrounds.
- **Do** support full keyboard navigation for the tree view with roving tabindex and visible focus rings.

### Don't:
- **Don't** use decorative drop shadows or colored ambient glows on standard UI panels.
- **Don't** truncate large numbers or convert big integers to floating point numbers.
- **Don't** collapse or drop duplicate object keys.
- **Don't** load external fonts, scripts, or analytics over the network.

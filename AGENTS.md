# Agent Guide

## Overview
Chrome MV3 extension (TypeScript, Vite 8, Preact 11) with two surfaces sharing one local JSON core:
- Popup (`src/popup`) — 800×600 formatter/validator/repairer/viewer.
- Content script (`src/content`, IIFE) — auto-formats JSON pages in a shadow root.

Core seam is pure: `src/core` (parser, format, stats, paths, repair, detect). Never use `JSON.parse`/`JSON.stringify` on a Document (preserves duplicates and original number lexemes). See `docs/adr/`, `CONTEXT.md`.

## Commands
```bash
npm run typecheck        # tsc --noEmit
npm test                 # vitest run
npx vitest run src/core/parser.test.ts   # one test file
npm run test:watch       # vitest
npm run build            # typecheck + build:popup + build:content + verify
npm run build:popup      # vite build (src/popup -> dist)
npm run build:content    # vite build --config vite.content.config.ts (src/content -> dist/content.js)
npm run verify           # scripts/verify-build.mjs
npm run icons            # scripts/make-icons.mjs (regenerates PNGs from public/icons/icon.svg)
npm run e2e              # Playwright against dist/ (needs fresh build; may need `npx playwright install chromium`)
npm run perf             # large-document timings
```
Node: >=22.23.4 (`.nvmrc` pins 24.22.1). No lint, CI, or pre-commit config: `npm run build` is the gate.

## Architecture notes (repo-specific)
- Popup entry: `src/popup/index.html` + `src/popup/main.tsx` mounts `<App mode="tool"/>`. Vite root `src/popup`, `publicDir` `../../public`, base `./`, out `../../dist`.
- Content script: built as IIFE lib `src/content/main.tsx` -> `dist/content.js`, `publicDir:false`, `outDir:dist`, `emptyOutDir:false`. Mounts in shadow root, tracks original text for Raw, can restore page + badge. Runs top-frame at `document_end` on `http://*/*`, `https://*/*` (dormant unless JSON content-type or single `<pre>` JSON). `settings.autoFormat` gates takeover.
- Shared UI: `src/ui/App.tsx`, `CodeView.tsx`, `ErrorPanel.tsx`, `StatsFooter.tsx`, styles in `src/ui/styles.css` (fonts bundled). Logo loaded via `chrome.runtime.getURL` as `icons/logo-mark-{dark|light}.svg` depending on resolved theme.
- Settings: `src/shared/settings.ts` uses `chrome.storage.sync` with localStorage fallback; keys: `indent`, `sortKeys`, `wrapLines`, `theme` (`auto|light|dark`), `autoFormat`, `syntaxPalette` (`default|github|solarized`). Theme resolution in `src/shared/theme.ts`; the chosen palette reaches CSS as `data-syntax` on `.jl-root`.
- Core limits: `MAX_DOCUMENT_CHARS` 25MB, `MAX_DEPTH` 500, `MAX_HIGHLIGHT_CHARS` 1MB before the virtualized text path. Views are Formatted (default) and Raw; there is no tree view.
- Icons: manifest/action use `icons/icon{16,32,48,128}.png`; content can load `icons/logo-mark-light.svg` and `icons/logo-mark-dark.svg` (web-accessible). `npm run icons` regenerates PNGs from `public/icons/icon.svg` (the branded icon source in repo). Mark SVGs are transparent marks chosen per theme.
- No background service worker. No remote code/fonts/network calls at runtime.

## Testing
- Unit/component: `vitest` + jsdom, config `vitest.config.ts`, setup `src/test/setup.ts`. Tests in `src/**/*.test.{ts,tsx}`.
- E2E: `scripts/e2e.mjs` spins local server, loads unpacked extension in Chromium via Playwright, checks auto-format, invalid pages, pre, large/oversized, popup (copy/download/import/themes/offline/auto-format toggle). Expects `dist/` built. It is a single script, so no per-check filter.
- `scripts/verify-build.mjs` asserts manifest V3, popup+content present, icons referenced present in dist, web-accessible resources present, no remote URLs/fetch/XHR in bundles.

## Conventions (repo-specific)
- Domain vocabulary in `CONTEXT.md`: use Document/Node/Entry/Formatted view/Raw view/Auto-format/Repair/Viewer as defined.
- Issue tracker: `.scratch/<feature-slug>/` with `spec.md` and `issues/<NN>-<slug>.md` (Status/Comments; wayfinder rules in `docs/agents/issue-tracker.md`). Triage labels mapped in `docs/agents/triage-labels.md`.
- Domain docs flow in `docs/agents/domain.md` (read CONTEXT.md + relevant ADRs).

## Gotchas
- `npm run build` must run before `npm run e2e`/loading unpacked from `dist/`.
- Content script is IIFE built separately (`vite.content.config.ts`); popup uses default `vite.config.ts`.
- Logo assets must exist in `dist/icons/` as both mark SVGs (web-accessible) and PNG icons (manifest). If icons look wrong, regenerate with `npm run icons` then rebuild.
- Parser is custom (ADR-0002): do not replace with `JSON.parse` for document parsing/formatting flows.
- Content script matches all HTTP(S) (ADR-0003): any changes to detection must preserve “never rewrite ordinary pages / never auto-format invalid non-content-type pages” behavior.

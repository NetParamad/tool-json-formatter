# JSON Formatter — JSON Formatter & Viewer (Chrome extension)

Status: implemented

## Problem Statement

JSON arrives minified, often on one unreadable line, and when it is malformed the browser's built-in error is close to useless. Opening an API URL in Chrome shows a wall of text with no way to fold branches, find a key, or learn which line and column broke. Pasting JSON into a website to read it means moving data off the machine and losing it on refresh.

## Solution

A Chrome extension with two surfaces sharing one formatter/viewer core:

1. **Auto-format**: opening a URL whose response is JSON replaces the raw page with an interactive viewer offering Tree, Formatted, and Raw views. Invalid JSON pages keep their raw content and get a small badge that opens the viewer on the error instead.
2. **Popup tool**: paste, drop a `.json` file, or pick one from disk, then format, validate, repair, inspect, and download — entirely offline.

Both surfaces show exact line/column errors, duplicate-key warnings, exact large numbers, structure statistics, and a searchable collapsible tree. No network requests, no analytics, no stored documents.

## User Stories

1. As a developer opening an API URL, I want JSON to render as a readable tree automatically, so that I can inspect a response without copying it anywhere.
2. As a developer, I want to switch an auto-formatted page back to the raw bytes, so that I can verify exactly what the server sent.
3. As a developer, I want to choose between Tree, Formatted, and Raw views, so that I can browse, copy, or verify the same document.
4. As a developer with malformed JSON, I want the exact line, column, and a plain-English reason, so that I can fix it quickly.
5. As a developer with malformed JSON, I want to click Repair to strip comments, convert single quotes, quote unquoted keys, and remove trailing commas, so that almost-JSON becomes usable.
6. As a developer, I want to see which repairs were applied, so that I trust the result rather than guessing what changed.
7. As a developer, I want duplicate keys flagged with their path and line, so that I do not silently lose data.
8. As a developer, I want very large numbers displayed exactly as written, so that IDs beyond 2^53 are not rounded.
9. As a developer, I want to collapse and expand any object or array, so that a huge payload becomes manageable.
10. As a developer, I want Expand all and Collapse all, so that I can reset the tree in one click.
11. As a developer, I want item counts on object and array nodes, so that I can judge size before opening a branch.
12. As a developer, I want values coloured by type, so that I can scan structure quickly.
13. As a developer, I want to search keys and values, so that I can find one field in a large document.
14. As a developer, I want matching nodes auto-expanded and highlighted, so that search results are visible without manual clicking.
15. As a developer, I want to copy a whole node's JSON, so that I can reuse a fragment.
16. As a developer, I want to copy a node's JSON path, so that I can reference it in code or a bug report.
17. As a developer, I want to format with 2 spaces, 4 spaces, or tabs, so that output matches my project's style.
18. As a developer, I want to minify, so that I can produce a compact canonical form.
19. As a developer, I want to sort object keys recursively, so that two documents can be compared cleanly.
20. As a developer, I want to copy or download the formatted result, so that I can save it.
21. As a developer, I want to import a `.json` file by browsing or dragging it in, so that I do not have to open it elsewhere first.
22. As a developer, I want structure statistics (bytes, keys, objects, arrays, max depth, value types), so that surprises in a payload are obvious.
23. As a developer, I want my chosen indent and theme remembered, so that the tool fits my habits.
24. As a developer, I want light and dark themes that follow my system by default, so that the viewer is comfortable at any hour.
25. As a developer, I want keyboard navigation in the tree, so that I can work without the mouse.
26. As a developer, I want a search shortcut, so that I can jump to search immediately.
27. As a developer, I want the extension to do nothing on ordinary web pages, so that it never interferes with browsing.
28. As a privacy-conscious user, I want a guarantee that documents never leave my machine, so that I can paste production data safely.
29. As a Chrome Web Store reviewer, I want the broad host permission justified and the single purpose stated, so that the listing passes review.
30. As a developer, I want invalid JSON pages not to be rewritten automatically, so that a broken response remains visible and verifiable until I ask for help.
31. As a developer, I want a visible way to restore an auto-formatted page, so that the extension is never a one-way door.
32. As a developer using a very large document, I want a clear limit and warning instead of a frozen tab, so that I understand what happened.
33. As a developer, I want whitespace, BOM, and unicode handled correctly, so that real-world payloads work.
34. As a developer, I want the tool to work offline once installed, so that I can use it on a plane or an air-gapped machine.

## Implementation Decisions

- **Stack**: Chrome Manifest V3 only; TypeScript; Vite; Preact. Popup is an HTML entry; content script is a self-contained IIFE bundle mounted in a shadow root. No service worker in v1. See ADR-0001.
- **Core seam**: one pure module boundary owns JSON understanding:
  - `parseDocument(text)` returns a discriminated result: either an AST plus duplicate-key findings, or a parse error with line, column, offset, and message. AST nodes carry type, source span, and (for numbers) the original lexeme.
  - `formatDocument(ast, { indent, minify, sortKeys })`, `computeStats(ast)`, `toJsonPath(node)`, and `repairText(text)` hang off the same boundary.
  - No code path uses `JSON.parse`/`JSON.stringify` on a Document. See ADR-0002.
- **Parser**: strict recursive descent for RFC 8259 JSON. Accepts a leading UTF-8 BOM, rejects trailing non-whitespace, tracks line/column (1-based), reports the first error with a source excerpt and caret. Duplicate keys are retained as separate Entries and reported with path and line. Numbers are validated by grammar and kept as lexemes.
- **Formatter**: renders from the AST with configurable indentation (2 spaces, 4 spaces, tab), minify, and recursive key sorting (entries sorted by key; duplicates stay adjacent and stable). Output always re-parses.
- **Repair**: string-aware, single pass over the source: removes `//` and `/* */` comments, converts single-quoted strings to double-quoted with escaping, quotes bare object keys, and removes commas before `}`/`]`. Returns the repaired text plus a list of applied fix kinds; it never edits inside strings except the quote conversion. Re-parses after repair and refuses to invent values for unfixable errors.
- **Tree UI**: Preact components with ARIA tree semantics (`role="tree"`, `role="treeitem"`, `aria-expanded`, `aria-level`). Children render only when expanded; nodes start expanded to a shallow depth so small documents are readable and huge ones are not rendered up front. Array and object nodes show item counts. Search matches keys and scalar values, expands ancestors, and caps highlighted results with a total count.
- **Viewer shell**: shared by popup and content script. Header with view tabs and theme toggle; toolbar with indent, minify, sort, copy, download, import, repair; body switches between Tree, Formatted, Raw; footer with statistics and duplicate-key warnings.
- **Content script**: runs in the top frame at `document_end` on http/https. It auto-formats only when `document.contentType` is JSON (`application/json`, any `application/*+json`, `text/json`) or when the body is a single `<pre>` whose trimmed text starts with `{` or `[` and ends with `}` or `]` and parses. Valid JSON is replaced with the viewer; invalid JSON leaves the page untouched and adds a small badge opening the viewer preloaded with the error. The viewer keeps the original text for Raw view and a "Restore page" action. See ADR-0003.
- **Popup**: 800×600 layout, two panes on wide screens (input left, viewer right), stacked with a tab switch when narrow. Empty state offers paste, drag-drop, and file browse.
- **Settings**: `chrome.storage.sync` for indent style, theme (`auto`/`light`/`dark`), and sort-by-default. Reads fall back to defaults when storage is unavailable.
- **Limits**: documents over 25 MB are rejected with an explanatory message; between 5 MB and 25 MB the tree starts fully collapsed and search results are capped. Rendering uses no virtualization in v1; lazy expansion keeps the DOM proportional to what is open.
- **Assets**: `public/manifest.json`, generated PNG icons at 16/32/48/128, and a store-listing document with the permission justification and privacy statement.
- **Naming**: display name "JSON Formatter", package `json-lens`; the name is centralized so it can be rebranded.

## Testing Decisions

Good tests describe externally observable behaviour of the pure core and of the viewer as a user sees it — inputs and outputs, not internal functions or DOM structure. The seams are:

1. `parseDocument` — valid/invalid documents, line/column accuracy, BOM and whitespace, escapes and unicode, duplicate keys and their paths, number lexeme preservation, depth limits.
2. Formatter, stats, paths, and repair — output re-parses, round-trips preserve data, sorting is recursive and stable, repair applies only the fixes it claims, stats match known documents.
3. Viewer component — renders a document, switches views, expands/collapses, searches, shows errors and duplicate warnings, copies via an injected clipboard adapter.
4. Detection — the pure predicate that decides whether a page should be taken over.

Tests use Vitest; component tests use `@testing-library/preact` with jsdom. Build verification (manifest parses, expected bundle files exist) runs in CI-style scripts. There is no prior art in this repo; these are the first tests.

## Out of Scope

- Firefox, Edge-specific packaging, Safari.
- DevTools network panel integration or request interception.
- JSON diff, JSON↔YAML/CSV/XML conversion, schema generation, JSONPath query language.
- Session history, accounts, sync of documents, analytics.
- Context-menu and keyboard-command entry points (require a service worker).
- Formatting JSON embedded in ordinary HTML pages, or selected text on a page.
- Remote code, remote fonts, or any network request at runtime.

## Further Notes

- The reference product is WebToolWorld's JSON Formatter and JSON Viewer web tools plus their Chrome extension. This spec deliberately reproduces the useful behaviour (format, validate, tree, repair, duplicate detection, stats, local-only) while choosing a custom parser to avoid precision loss and to surface duplicate keys.
- Store readiness is part of the work: privacy policy text, permission justification, and a single-purpose statement ship in the repo.
- "Real use" bar: the built extension must work on a local JSON URL, a large real payload, malformed JSON, and a pasted document without network access.

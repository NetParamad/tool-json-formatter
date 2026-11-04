# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are software engineers, API developers, QA testers, and technical power users who frequently inspect, debug, and validate JSON payloads in the browser or paste raw JSON into a quick formatter tool.

## Product Purpose

JSON Formatter makes JSON readable, navigable, and verifiable locally in Chrome without sending data over the network. It auto-formats JSON responses opened in browser tabs into an interactive tree/code view and provides an 800×600 popup formatter, validator, and repair tool. Success means zero friction, instant parsing without page freezing (up to 25 MB), and 100% data privacy.

## Positioning

Private by construction: runs completely offline in Chrome with zero network calls, zero remote scripts, zero telemetry, and zero document persistence. Unlike standard browser formatters or web-based tools relying on native `JSON.parse`, JSON Formatter uses a custom loss-free lexer/parser that preserves duplicate keys, tracks exact token line/column positions, retains high-precision numbers beyond 2^53, and repairs near-JSON (comments, single quotes, unquoted keys, trailing commas) with full visibility.

## Operating Context

- **Auto-format content script**: Operates in Chrome tabs when opening API endpoints, JSON URLs, or pages serving raw JSON. Renders in a shadow DOM to isolate styles from the host page without polluting or breaking host scripts. Provides instant toggle back to raw server response ("Restore page") and an unobtrusive reopen badge.
- **Popup tool**: 800×600 standalone utility for pasting JSON, loading local `.json` files, searching with VSCode-style regex/case/word filters, inspecting structural statistics, re-formatting with customizable indentation (2, 4, tabs, minify, sort keys), and downloading cleaned JSON.

## Capabilities and Constraints

- **Technical Constraints**: Chrome Manifest V3 extension. No remote code execution. Max document limit of 25 MB (`MAX_DOCUMENT_CHARS = 25_000_000`) and max tree depth of 500 (`MAX_DEPTH = 500`).
- **Terminology**:
  - *Document*: The JSON text being formatted or viewed.
  - *Node*: Parsed JSON value (object, array, string, number, boolean, null).
  - *Entry*: Key/value pair inside an object Node; duplicate keys are preserved as separate Entries.
  - *Tree view*: Collapsible hierarchy with type colors and path copying.
  - *Formatted view*: Indented syntax-highlighted code.
  - *Raw view*: Original unaltered text received.
  - *Auto-format*: Replacing JSON page with the viewer.
  - *Repair*: Best-effort transformation of near-JSON into strict JSON.
  - *Viewer*: The UI displaying the document.

## Brand Commitments

- **Name**: JSON Formatter (short name: JSON Formatter, full: JSON Formatter — Formatter & Viewer).
- **Tone**: Focused developer utility: concise, precise, respectful of screen estate, unobtrusive.
- **Visual Identity**: Geist Sans & Geist Mono bundled fonts, One Light / One Dark Pro syntax palettes, crisp dark/light themes that respect system preference or user override.

## Evidence on Hand

- Complete offline extension implementation in [src/](file:///Users/netparamad/Documents/GitHub/tool-json-formatter/src).
- Architecture Decision Records in [docs/adr/](file:///Users/netparamad/Documents/GitHub/tool-json-formatter/docs/adr).
- Chrome Web Store listing draft and privacy policy in [docs/store/listing.md](file:///Users/netparamad/Documents/GitHub/tool-json-formatter/docs/store/listing.md) and [docs/privacy.md](file:///Users/netparamad/Documents/GitHub/tool-json-formatter/docs/privacy.md).
- Domain rules in [CONTEXT.md](file:///Users/netparamad/Documents/GitHub/tool-json-formatter/CONTEXT.md).

## Product Principles

1. **Absolute Local Privacy**: Never transmit, store, or log user data. Everything stays in tab memory.
2. **Lossless Document Fidelity**: Never truncate big integers, drop duplicate keys, or silently mutate valid input.
3. **Fail-Safe Non-Intrusiveness**: Never break non-JSON pages; leave invalid pages intact with a gentle error badge, and always allow one-click return to raw server responses.
4. **Resilient Developer Experience**: Provide actionable, pinpoint line/column error diagnostics and one-click repair for common near-JSON mistakes.

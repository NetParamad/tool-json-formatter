# JSON Formatter

A Chrome extension that makes JSON readable: it auto-formats JSON documents opened in the browser and provides a paste-in formatter/viewer. Everything runs locally; nothing is uploaded.

## Language

**Document**:
One JSON text being formatted or viewed, whether it came from a URL or was pasted.
_Avoid_: file, payload, input

**Node**:
One parsed JSON value — object, array, string, number, boolean, or null — as represented in the Document.
_Avoid_: element, item, value (use "value" only for the scalar payload of a node)

**Entry**:
A key/value pair inside an object Node. Duplicate keys are kept as separate Entries, never collapsed.
_Avoid_: property, field, member

**Formatted view**:
The indented text rendering of a Document.
_Avoid_: beautified view, pretty view

**Raw view**:
The Document exactly as it was received, before any formatting.
_Avoid_: source view, plain view

**Auto-format**:
The content-script behaviour of replacing a JSON page with the viewer.
_Avoid_: inject, hijack, take over

**Repair**:
A best-effort, string-aware transformation of near-JSON (comments, single quotes, unquoted keys, trailing commas) into strict JSON.
_Avoid_: fix, autocorrect, clean up

**Viewer**:
The UI that shows a Document in Formatted or Raw view.
_Avoid_: app, tool, formatter (the formatter is the operation, not the UI)

**Large document**:
A Document above the highlighting limit, shown through a virtualized window instead of a fully rendered view.
_Avoid_: big file, heavy doc

**Syntax palette**:
The colour assignment for JSON token kinds (key, string, number, boolean, null, punctuation, comment), chosen as one unit per Document.
_Avoid_: theme (the theme is light/dark, the palette is colour assignment), color scheme

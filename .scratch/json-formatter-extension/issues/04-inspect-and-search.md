# 04: Inspect, search, and understand a Document

**What to build:** The viewer reports structure statistics (bytes, keys, objects, arrays, max depth, scalar type counts) and duplicate-key warnings with paths and lines. A search box finds keys and scalar values, expands their ancestors, highlights matches, and shows a capped total count.

**Blocked by:** 03

**Status:** done

- [x] Stats are computed from the AST and shown in the viewer footer
- [x] Duplicate keys are surfaced with path and line, and the tree still shows every Entry
- [x] Search matches keys and scalar values with match-case, whole-word, and regular-expression options, auto-expands ancestors, and highlights matches
- [x] Search caps highlighted results and reports the total match count
- [x] Search supports next/previous navigation with an active match and scroll-into-view
- [x] Keyboard shortcuts focus search, move through matches, and clear it
- [x] Component tests cover stats, duplicate warnings, and search behaviour

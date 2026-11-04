# 03: Browse a Document as a tree

**What to build:** The viewer offers a Tree view where objects and arrays collapse and expand, show item counts, and colour values by type. Users can expand all, collapse all, copy a node's JSON, and copy its JSON path. Tree, Formatted, and Raw views switch without losing the document.

**Blocked by:** 02

**Status:** done

- [x] Tree nodes render only when expanded; the default opens a shallow depth for small Documents and stays collapsed for large ones
- [x] Object and array rows show child counts; scalar values show type-coloured text
- [x] Expand all and Collapse all work, with a guard against freezing on very large Documents
- [x] Copy node JSON and copy path act on the correct subtree
- [x] Tree, Formatted, and Raw views all show the same Document and preserve the selected indent/sort options
- [x] Tree is keyboard navigable (arrows, Enter) and exposes ARIA tree roles
- [x] Component tests cover expand/collapse, view switching, and copy actions

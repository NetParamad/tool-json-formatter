# 07: Auto-format JSON pages

**What to build:** Opening a URL whose response is JSON replaces the raw page with the JSON Formatter viewer in a full-screen shadow-DOM overlay, with Tree, Formatted, and Raw views and a Restore page action. Invalid JSON pages stay untouched but show a small badge that opens the viewer on the error. The content script is dormant on non-JSON pages and honours the auto-format setting.

**Blocked by:** 03, 06

**Status:** done

- [x] Detection triggers on JSON media types and on a single `<pre>` body holding a likely JSON Document
- [x] Valid JSON gets the viewer overlay; the original text is available in Raw view; Restore removes the overlay and restores scrolling
- [x] Invalid JSON leaves the page intact and shows a badge that opens the error viewer
- [x] Non-JSON pages and sub-frames are untouched
- [x] The auto-format setting disables takeover
- [x] Detection predicate and overlay lifecycle have automated tests

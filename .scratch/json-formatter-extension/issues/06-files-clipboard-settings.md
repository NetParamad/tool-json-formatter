# 06: Work with files, clipboard, and settings

**What to build:** The popup accepts a `.json` file by browse or drag-and-drop, copies the formatted result and node fragments, downloads the formatted result, and remembers indent, sort-by-default, theme, and the auto-format toggle across sessions. Light, dark, and system themes apply to popup and page viewer alike.

**Blocked by:** 02

**Status:** done

- [x] Drag-and-drop and file browse load a Document; oversized files show the size-limit error
- [x] Copy uses the clipboard with a visible confirmation and a fallback when clipboard access is denied
- [x] Download saves the formatted result with a sensible filename
- [x] Settings persist via `chrome.storage.sync` and fall back to defaults when storage is unavailable
- [x] Theme follows the system by default and can be forced to light or dark
- [x] Tests cover settings fallbacks and the file/clipboard adapters

# 02: Paste, format, and validate a Document

**What to build:** In the popup, pasting JSON shows a formatted result immediately. Invalid JSON shows the exact line, column, and a plain-English reason with a source excerpt and caret. Indent style, minify, and recursive key sorting all work, and the output is always valid JSON that re-parses. Numbers are shown exactly as written, including beyond 2^53.

**Blocked by:** 01

**Status:** done

- [x] A strict parser yields either an AST with source positions or the first error with 1-based line and column, offset, and message
- [x] BOM, whitespace, escapes, unicode, and deeply nested documents parse correctly; over-deep and over-size documents fail with a clear message
- [x] Duplicate object keys are retained as separate Entries and reported with path and line instead of being dropped
- [x] Formatting supports 2 spaces, 4 spaces, tabs, minify, and recursive stable key sorting
- [x] Every formatted output re-parses to the same data
- [x] The popup formats live, shows the error panel on failure, and keeps raw input visible
- [x] Core unit tests cover valid, invalid, duplicate-key, precision, and round-trip cases

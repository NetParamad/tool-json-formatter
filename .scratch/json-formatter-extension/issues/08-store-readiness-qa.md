# 08: Store readiness and real-use QA

**What to build:** A shippable package: generated icons, a store listing with single-purpose and permission justifications, a privacy statement, and a QA pass over the real-use bar — a local JSON URL, a large payload, malformed JSON, pasted data, offline use, and both themes.

**Blocked by:** 07

**Status:** done

- [x] Icons at 16/32/48/128 are generated and referenced by the manifest
- [x] Privacy statement asserts no collection, no network, no remote code
- [x] Store listing states the single purpose and justifies the all-sites content script
- [x] Build verification passes and the bundle contains no remote URLs
- [x] Manual QA checklist results are recorded for the real-use scenarios
- [x] README explains install-unpacked, build, test, and the permission model

## QA results

Date: 21 October 2026
Environment: macOS 26.6.2, Chromium (Playwright 1.64.1, bundled Chromium revision 1248), Node 24.19.0.
Automated suite at sign-off: 93 Vitest tests and 54 Playwright checks, plus `npm run build`, `scripts/verify-build.mjs`, and `scripts/perf.mjs`.

| Scenario                                                 | Result                                                                                                                                                      |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local JSON URL (`application/json`, nested object/array) | Pass — overlay mounts, Tree/Formatted/Raw work, Restore returns the raw page and leaves an Open JSON Formatter badge                                        |
| Single `<pre>` HTML page holding JSON                    | Pass — taken over                                                                                                                                           |
| Ordinary HTML page                                       | Pass — no overlay, no badge                                                                                                                                 |
| Malformed JSON (`{ "a": 1, }`)                           | Pass — page untouched, badge opens the error viewer, Repair produces a tree                                                                                 |
| Oversized page (26 MB)                                   | Pass — badge and viewer explain the 25 MB limit                                                                                                             |
| Large document (>5 MB, 45,000 items)                     | Pass — starts fully collapsed, stats show MB, search expands only a window around the match                                                                 |
| Performance check                                        | Pass — 45,000-item search ~150 ms, formatted ~225 ms, raw ~390 ms; search/theme stayed below long-task thresholds                                           |
| Pasted document with >2^53 integer                       | Pass — number rendered and copied exactly                                                                                                                   |
| Duplicate keys                                           | Pass — both entries retained, warning names path and line                                                                                                   |
| File import, download, oversized file                    | Pass — browse loads, download uses `sample.json`, 26 MB file rejected                                                                                       |
| Clipboard copy (view, node, path)                        | Pass — visible toast, contents verified                                                                                                                     |
| Keyboard tree navigation                                 | Pass — root tabbable, arrows move between rows, copy actions reachable                                                                                      |
| VSCode-style search                                      | Pass — next/previous navigation, current-match highlight, match case, whole word, and regular expressions                                                   |
| Light, dark, and auto themes                             | Pass — applied in popup and page overlay; chrome matches the site palette                                                                                   |
| Formatted and Raw syntax colouring                       | Pass — keys, strings, numbers, booleans, null, comments, and punctuation are coloured without changing text                                                 |
| Offline use                                              | Pass — popup reloaded and parsed with the browser offline                                                                                                   |
| Auto-format toggle                                       | Pass — takeover disabled and re-enabled without a rebuild                                                                                                   |
| Visual review at 800×600 popup and 1280×800 overlay      | Pass — Geist typography, site-matched neutral chrome, One Light/One Dark Pro syntax colours, search controls fit in one row, singular stats are grammatical |

Caveat: QA ran on Playwright's Chromium build, not branded Google Chrome, and the extension was loaded unpacked rather than installed from a signed package. Repeat the matrix in branded Chrome during store submission.

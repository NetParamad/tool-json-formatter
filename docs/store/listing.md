# Chrome Web Store listing — JSON Formatter

Draft copy for version 0.1.0. Replace the bracketed URLs before submitting.

## Basic fields

| Field          | Value                               |
| -------------- | ----------------------------------- |
| Name           | JSON Formatter — Formatter & Viewer |
| Short name     | JSON Formatter                      |
| Category       | Developer Tools                     |
| Language       | English                             |
| Version        | 0.1.0                               |
| Homepage       | [repository URL]                    |
| Support        | [repository issues URL]             |
| Privacy policy | [public URL for docs/privacy.md]    |

### Short description (132 characters max)

Format, validate, repair, and explore JSON locally. Opens JSON pages as a readable tree. No network, no tracking.

## Detailed description

JSON Formatter makes JSON readable without sending it anywhere.

**Auto-format JSON pages.** Open an API URL or any response with a JSON media type and JSON Formatter replaces the raw wall of text with an interactive tree. Switch between Tree, Formatted, and Raw at any time, and use Restore page to return to the exact response the server sent; an Open JSON Formatter badge remains so you can reopen the viewer. If a response is malformed, the page is left alone and a small badge opens the error viewer.

**A formatter that stays on your machine.** Paste JSON into the popup, drop a `.json` file, or browse for one. The popup formats, validates, repairs, searches with VSCode-style next/previous navigation, match case, whole word, and regular expressions, and downloads entirely offline.

**Built for real payloads:**

- Exact line, column, and plain-English reason for the first syntax error.
- Duplicate keys are preserved and flagged with their path and line.
- Large numbers are shown exactly as written, including values beyond 2^53.
- Comments, single quotes, unquoted keys, and trailing commas can be repaired in one click, with a report of what changed.
- Collapsible tree with item counts, type colours, keyboard navigation, Expand all/Collapse all, and per-node copy for JSON and JSON paths.
- Search keys and values; matches expand their ancestors and are highlighted.
- Structure statistics for bytes, keys, objects, arrays, depth, and value types.
- 2-space, 4-space, and tab indentation; minify; recursive key sorting.
- Light, dark, and system themes with a site-matched neutral chrome, One Light/One Dark Pro syntax colours, and bundled Geist/Geist Mono fonts; remembered settings.
- 25 MB document limit with a clear message instead of a frozen tab.

**Private by construction.** No network requests, no analytics, no accounts, no document storage, and no remote code. JSON stays in browser memory.

## Single purpose

JSON Formatter formats and inspects JSON documents locally, including automatically presenting JSON responses as a readable viewer.

## Permission justification

### `storage`

Stores four preferences: indent style, sort-by-default, theme, and the auto-format toggle. No document content is stored. The values are tiny and sync through the user's Chrome profile when Chrome sync is enabled.

### Host access for `http://*/*` and `https://*/*`

The extension's core feature is to recognize JSON responses wherever the user opens them, which requires a content script on all HTTP and HTTPS origins. The script:

- runs only in the top frame, at `document_end`;
- checks `document.contentType` and whether the body is a single `<pre>`;
- reads page text only for a JSON media type or that single-`<pre>` shape;
- does nothing to ordinary pages and never modifies them;
- can be disabled globally with the auto-format setting or dismissed per page with Restore page.

There are no other host permissions, no `tabs`, no `webRequest`, no `scripting`, no `cookies`, and no background service worker.

## Remote code

None. All JavaScript is bundled in the extension package. The extension does not load scripts, styles, fonts, or modules from the network.

## Data usage disclosures

| Question                                                | Answer                                                                                      |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Collects personally identifiable information?           | No                                                                                          |
| Collects health information?                            | No                                                                                          |
| Collects financial or payment information?              | No                                                                                          |
| Collects authentication information?                    | No                                                                                          |
| Collects personal communications?                       | No                                                                                          |
| Collects location?                                      | No                                                                                          |
| Collects web history?                                   | No                                                                                          |
| Collects user activity?                                 | No                                                                                          |
| Collects website content?                               | No. JSON page text is read locally to render the viewer and is never transmitted or stored. |
| Sells or transfers data to third parties?               | No                                                                                          |
| Uses data for purposes unrelated to the single purpose? | No                                                                                          |
| Uses data to determine creditworthiness or for lending? | No                                                                                          |

The extension is designed to qualify for the Chrome Web Store's "no data collection" disclosure. Confirm the final answers in the developer dashboard against the published privacy policy.

## Screenshots and promotional assets

Capture at 1280×800 and 640×400 (store requirement) after a final build:

1. Popup with the sample tree in light mode.
2. Popup in dark mode with search highlighting a match.
3. Auto-formatted JSON page with the tree and statistics.
4. Invalid JSON error panel with Repair.
5. Popup empty state.

Keep the browser chrome clean and avoid showing real production data.

## Submission checklist

- [ ] Publish `docs/privacy.md` at a public URL and paste it into the listing.
- [ ] Replace the repository/support/homepage placeholders.
- [ ] Upload 1280×800 and 640×400 screenshots.
- [ ] Upload the 128×128 store icon (use `public/icons/icon128.png`).
- [ ] Run `npm run build`, load `dist/` unpacked, and repeat the ticket 08 QA pass in branded Chrome.
- [ ] Zip `dist/` for the package upload (do not include `node_modules`, source, or the `.scratch/` directory).
- [ ] Confirm the data-usage answers above in the developer dashboard.

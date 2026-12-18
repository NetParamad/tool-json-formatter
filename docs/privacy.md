# JSON Formatter Privacy Policy

Effective date: 21 October 2026

JSON Formatter is a Chrome extension that formats and inspects JSON documents locally. This policy describes what the extension does with data. It applies to the JSON Formatter extension and no other website or service.

## Summary

- JSON Formatter does **not** collect, transmit, sell, or share personal data.
- JSON documents are processed in browser memory. They are not uploaded and are not written to extension storage.
- The extension makes **no network requests** and loads no remote code, fonts, or analytics.
- The only persistent data is the extension's own settings.

## What the extension processes

- **Documents.** JSON text is parsed and rendered entirely inside the browser. The text lives in memory for the lifetime of the popup or page viewer. Closing the popup, restoring a page, or reloading discards it.
- **Page content.** The content script is declared for `http://*/*` and `https://*/*` so it can recognize JSON responses. On page load it checks the response's `document.contentType` and the shape of the body (whether the body is a single `<pre>` element). It reads the page text only when the response is a JSON media type (`application/json`, `text/json`, `application/x-json`, or any `application/*+json`) or when the body is a single `<pre>`; the text is used only to render the viewer. Ordinary pages are not modified and their text is not retained.
- **Settings.** Indent style, sort keys, wrap long lines, theme preference, JSON syntax palette, and the auto-format toggle are stored in `chrome.storage.sync` (with a `localStorage` fallback when extension storage is unavailable). If Chrome sync is enabled in the user's browser profile, Google may sync those six settings through the user's Google account under Google's terms. Settings never contain document content.

## What the extension does not do

- No analytics, telemetry, crash reporting, advertising, or tracking.
- No remote code, remote fonts, external stylesheets, or runtime network calls. The Noto Sans and JetBrains Mono fonts are bundled in the extension package.
- No accounts, sessions, or document history.
- No sale or sharing of data with third parties.
- No reading of cookies, passwords, form fields, or browsing history.

## Permissions

- **`storage`** — saves the six settings listed above.
- **Content-script access to all HTTP and HTTPS pages** — required to detect and display JSON responses wherever the user opens them. The script runs in the top frame at `document_end`, does nothing on non-JSON pages, and can be bypassed per page with **Restore page** or globally with the auto-format toggle.

## Chrome Web Store Limited Use

JSON Formatter's use of information is limited to providing its single purpose: formatting and inspecting JSON locally. The extension does not use or transfer user data for purposes unrelated to that purpose, does not use it to determine creditworthiness or for lending, and does not sell it. Human access to user data does not occur.

## Children

The extension is a developer tool and is not directed at children. It does not knowingly collect data from anyone.

## Changes

If this policy changes, the effective date above will be updated and the new policy will be published with the extension. Material changes will be noted in the release notes.

## Contact

For privacy questions, open an issue in the repository that hosts this extension. Do not include sensitive document contents in a public issue.

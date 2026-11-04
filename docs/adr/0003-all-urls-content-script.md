# A static content script on all HTTP(S) pages

Auto-format only works if the extension is already running when a JSON URL opens, so the manifest declares a static content script matching `http://*/*` and `https://*/*` in the top frame. The script stays dormant unless `document.contentType` is a JSON media type, or the body is a single `<pre>` holding a JSON document; it never reads input fields, never scans ordinary pages for text, and never makes network requests.

Consequences: Chrome shows the broad "read and change all your data on all websites" warning, and the store listing must justify the permission. The alternative, `activeTab` plus a user click, would remove the warning but also remove the automatic behaviour that makes the extension useful.

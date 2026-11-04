# 01: Loadable extension shell

**What to build:** A Chrome MV3 extension that loads unpacked, shows a toolbar icon, and opens a branded popup saying JSON Formatter with an empty state (paste, file, sample). The build produces a valid manifest, popup bundle, content-script bundle, and icons. This proves the whole toolchain before any JSON logic lands.

**Blocked by:** None (can start immediately).

**Status:** done

- [x] `npm install` then `npm run build` emits `dist/manifest.json`, `dist/index.html`, `dist/content.js`, and four icon sizes
- [x] Manifest declares MV3, the popup, a static top-frame content script on http/https, and the `storage` permission, with no service worker
- [x] Loading `dist/` unpacked in Chrome shows the action icon and the popup renders the empty state
- [x] `npm run typecheck` and `npm test` pass
- [x] A build-verification script checks the manifest and required files

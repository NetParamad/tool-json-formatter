# Chrome MV3, Vite, and Preact, with no service worker

The extension has two surfaces: a popup tool and a content script that auto-formats JSON pages. We build both with Vite from one TypeScript codebase: the popup as an HTML entry, and the content script as a self-contained IIFE bundle (Preact included) that mounts into a shadow root. Manifest V3 is the only target for v1, and no background service worker is declared because neither surface needs one.

Consequences: the content script bundle carries Preact (roughly 15 KB); Firefox is unsupported until a second build target is added; context-menu and keyboard-command entry points are deferred because they would require a service worker.

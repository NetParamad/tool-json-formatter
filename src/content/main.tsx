import { render } from "preact";
import { detectJsonPage, isJsonContentType } from "../core/detect";
import { MAX_DOCUMENT_CHARS, parseDocument } from "../core/parser";
import { loadSettings, type ThemePreference } from "../shared/settings";
import { currentSystemTheme, resolveTheme } from "../shared/theme";
import { App } from "../ui/App";
import styles from "../ui/styles.css?inline";

const OVERLAY_ID = "json-lens-overlay";
const BADGE_ID = "json-lens-badge";

function injectStyles(shadow: ShadowRoot): void {
  if (typeof CSSStyleSheet !== "undefined" && "adoptedStyleSheets" in shadow) {
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(styles);
      shadow.adoptedStyleSheets = [...shadow.adoptedStyleSheets, sheet];
      return;
    } catch {
      // Fall back to a style element below.
    }
  }
  const style = document.createElement("style");
  style.textContent = styles;
  shadow.appendChild(style);
}

function mountOverlay(
  text: string,
  sourceName: string,
  themePreference: ThemePreference,
): void {
  if (document.getElementById(OVERLAY_ID)) return;

  const host = document.createElement("div");
  host.id = OVERLAY_ID;
  host.style.setProperty("all", "initial", "important");
  host.style.setProperty("position", "fixed", "important");
  host.style.setProperty("inset", "0", "important");
  host.style.setProperty("display", "block", "important");
  host.style.setProperty("z-index", "2147483647", "important");

  const shadow = host.attachShadow({ mode: "open" });
  injectStyles(shadow);

  const container = document.createElement("div");
  container.style.height = "100%";
  shadow.appendChild(container);

  const previousOverflow = document.documentElement.style.overflow;
  document.documentElement.style.overflow = "hidden";
  document.documentElement.appendChild(host);

  const unmount = (theme: ThemePreference = themePreference): void => {
    render(null, container);
    host.remove();
    document.documentElement.style.overflow = previousOverflow;
    mountBadge(text, sourceName, "Open JSON Formatter", theme);
  };

  render(
    <App
      mode="page"
      initialText={text}
      sourceName={sourceName}
      onRestore={(theme) => unmount(theme)}
    />,
    container,
  );
}

function mountBadge(
  text: string,
  sourceName: string,
  label: string,
  themePreference: ThemePreference,
): void {
  if (document.getElementById(BADGE_ID) || document.getElementById(OVERLAY_ID))
    return;

  const host = document.createElement("div");
  host.id = BADGE_ID;
  host.style.setProperty("all", "initial", "important");
  host.style.setProperty("position", "fixed", "important");
  host.style.setProperty("right", "16px", "important");
  host.style.setProperty("bottom", "16px", "important");
  host.style.setProperty("z-index", "2147483646", "important");

  const shadow = host.attachShadow({ mode: "open" });
  injectStyles(shadow);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "jl-badge-btn";
  button.textContent = label;
  button.addEventListener("click", () => {
    host.remove();
    mountOverlay(text, sourceName, themePreference);
  });

  // The token block lives on `.jl-root`, so the badge needs that scope too.
  // Without it every `--jl-*` custom property is undefined in the shadow tree.
  const scope = document.createElement("div");
  scope.className = "jl-root jl-badge-root";
  scope.dataset.theme = resolveTheme(themePreference, currentSystemTheme());
  scope.appendChild(button);
  shadow.appendChild(scope);
  document.documentElement.appendChild(host);
}

async function start(): Promise<void> {
  if (window.top !== window.self) return;

  const body = document.body;
  if (!body) return;

  const settings = await loadSettings();
  if (!settings.autoFormat) return;

  const children = Array.from(body.children);
  const onlyChildIsPre =
    children.length === 1 && children[0]?.tagName === "PRE";
  const contentType = document.contentType;
  if (!isJsonContentType(contentType) && !onlyChildIsPre) return;

  const text =
    (onlyChildIsPre ? children[0]?.textContent : body.textContent) ?? "";
  const sourceName = window.location.href;

  const detection = detectJsonPage({
    isTopFrame: window.top === window.self,
    contentType,
    bodyText: text,
    bodyElementCount: children.length,
    onlyChildIsPre,
  });
  if (!detection) return;

  const parsed = parseDocument(detection.text);
  if (parsed.ok) {
    mountOverlay(detection.text, sourceName, settings.theme);
    return;
  }

  if (detection.reason !== "content-type") return;

  const label =
    detection.text.length > MAX_DOCUMENT_CHARS
      ? "JSON is too large — open JSON Formatter"
      : "Invalid JSON — open JSON Formatter";
  mountBadge(detection.text, sourceName, label, settings.theme);
}

void start();

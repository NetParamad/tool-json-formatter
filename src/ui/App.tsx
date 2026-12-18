import type { JSX } from "preact";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "preact/hooks";
import type {
  DocumentStats,
  FormatOptions,
  IndentStyle,
  ParseResult,
  RepairKind,
} from "../core";
import {
  MAX_DOCUMENT_CHARS,
  computeStats,
  formatDocument,
  parseDocument,
  repairText,
} from "../core";
import { copyText } from "../shared/clipboard";
import { downloadFilename, downloadText } from "../shared/download";
import {
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
  type Settings,
  type SyntaxPalette,
  type ThemePreference,
} from "../shared/settings";
import { resolveTheme, useSystemTheme } from "../shared/theme";
import { CodeView } from "./CodeView";
import { ErrorPanel } from "./ErrorPanel";
import { StatsFooter } from "./StatsFooter";
import GridBackground from "../components/grid-background-demo";
import {
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  LogoMark,
  RestoreIcon,
  SlidersIcon,
  TrashIcon,
  UploadIcon,
} from "./icons";

type ViewKind = "formatted" | "raw";

export interface AppProps {
  readonly mode: "tool" | "page";
  readonly initialText?: string;
  readonly sourceName?: string;
  readonly onRestore?: (theme: ThemePreference) => void;
}

const SAMPLE = JSON.stringify(
  {
    user: {
      id: 42,
      name: "Ada Lovelace",
      active: true,
      roles: ["admin", "user"],
      profile: { city: "London", joined: "1843-01-01" },
    },
    projects: [
      { id: 1, tags: ["json", "js"] },
      { id: 2, tags: [] },
    ],
    lastLoginAt: null,
  },
  null,
  2,
);

const MALFORMED_SAMPLE = `{
  // settings file
  name: 'JSON Formatter',
  features: ['format', 'repair',],
  limits: { maxSize: 25, },
}`;

const REPAIR_LABELS: Record<RepairKind, string> = {
  comments: "comments",
  "single-quotes": "single quotes",
  "unquoted-keys": "unquoted keys",
  "trailing-commas": "trailing commas",
};

function useDebounced<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

function sourceLabel(name: string): string {
  if (!name) return "";
  try {
    const url = new URL(name);
    return `${url.host}${url.pathname}`;
  } catch {
    return name;
  }
}

const THEME_OPTIONS = [
  { id: "auto", label: "Auto" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
] as const;

export function App({
  mode,
  initialText = "",
  sourceName = "",
  onRestore,
}: AppProps) {
  const [text, setText] = useState(initialText);
  const [pageText, setPageText] = useState<string | null>(null);
  const [loadedSourceName, setLoadedSourceName] = useState(sourceName);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [minify, setMinify] = useState(false);
  const [view, setView] = useState<ViewKind>("formatted");
  const [dragging, setDragging] = useState(false);
  const [toast, setToast] = useState("");
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [formatOpen, setFormatOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const formatRef = useRef<HTMLDivElement>(null);
  const formatButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!formatOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const format = formatRef.current;
      if (!format) return;
      // In a shadow root `event.target` is retargeted to the host, which makes
      // every pointerdown inside the page overlay look like an outside click.
      // The composed path keeps the real element reachable.
      if (!event.composedPath().includes(format)) setFormatOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFormatOpen(false);
        formatButtonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [formatOpen]);

  const resetInputScroll = useCallback(() => {
    requestAnimationFrame(() => {
      if (textareaRef.current) textareaRef.current.scrollTop = 0;
    });
  }, []);

  const activeText = mode === "page" ? (pageText ?? initialText) : text;
  const debouncedText = useDebounced(activeText, 160);
  const parsed: ParseResult = useMemo(
    () => parseDocument(debouncedText),
    [debouncedText],
  );
  const stats: DocumentStats | null = useMemo(
    () => (parsed.ok ? computeStats(parsed.root, debouncedText) : null),
    [parsed, debouncedText],
  );

  const systemTheme = useSystemTheme();
  const theme = resolveTheme(settings.theme, systemTheme);
  const formatOptions: FormatOptions = useMemo(
    () => ({ indent: settings.indent, minify, sortKeys: settings.sortKeys }),
    [settings.indent, settings.sortKeys, minify],
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current !== undefined)
      window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 3200);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current !== undefined)
        window.clearTimeout(toastTimer.current);
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;
    void loadSettings().then((loaded) => {
      if (cancelled) return;
      setSettings(loaded);
      setSettingsLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((previous) => {
      const next = { ...previous, ...patch };
      void saveSettings(next);
      return next;
    });
  }, []);

  const formatted = useMemo(
    () =>
      parsed.ok && view === "formatted"
        ? formatDocument(parsed.root, formatOptions)
        : "",
    [parsed, view, formatOptions],
  );

  const repairPreview = useMemo(
    () => (!parsed.ok ? repairText(debouncedText) : null),
    [parsed, debouncedText],
  );

  const handleCopy = useCallback(async () => {
    let payload: string;
    if (view === "raw") {
      payload = activeText;
    } else if (parsed.ok) {
      payload = formatDocument(parsed.root, formatOptions);
    } else {
      return;
    }
    const copied = await copyText(payload);
    showToast(
      copied ? "Copied to clipboard" : "Could not access the clipboard",
    );
  }, [view, activeText, parsed, formatOptions, showToast]);

  const handleDownload = useCallback(() => {
    if (!parsed.ok) return;
    downloadText(
      formatDocument(parsed.root, formatOptions),
      downloadFilename(loadedSourceName || (mode === "page" ? sourceName : "")),
    );
    showToast("Download started");
  }, [parsed, formatOptions, loadedSourceName, mode, sourceName, showToast]);

  const handleRepair = useCallback(() => {
    if (!repairPreview || repairPreview.applied.length === 0) return;
    if (mode === "page") {
      setPageText(repairPreview.text);
    } else {
      setText(repairPreview.text);
      resetInputScroll();
    }
    const labels = repairPreview.applied
      .map((kind) => REPAIR_LABELS[kind])
      .join(", ");
    showToast(`Applied: ${labels}`);
  }, [repairPreview, mode, showToast, resetInputScroll]);

  const loadFile = useCallback(
    async (file: File) => {
      if (file.size > MAX_DOCUMENT_CHARS) {
        showToast("File is larger than the 25 MB limit");
        return;
      }
      try {
        const content = await file.text();
        setText(content);
        setLoadedSourceName(file.name);
        setView("formatted");
        resetInputScroll();
        showToast(`Loaded ${file.name}`);
      } catch {
        showToast("Could not read that file");
      }
    },
    [showToast, resetInputScroll],
  );

  const chooseFile = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const showEmpty = mode === "tool" && debouncedText.trim().length === 0;

  const formatPopover = (
    <div
      id="jl-format-popover"
      class="jl-popover jl-format-popover"
      role="dialog"
      aria-label="Formatting options"
    >
      <label class="jl-field">
        <span>Indent</span>
        <span class="jl-select-wrap">
          <select
            value={settings.indent}
            onChange={(event) =>
              updateSettings({ indent: event.currentTarget.value as IndentStyle })
            }
          >
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="tab">Tab</option>
          </select>
        </span>
      </label>
      <label class="jl-check">
        <input
          type="checkbox"
          checked={settings.sortKeys}
          onChange={(event) =>
            updateSettings({ sortKeys: event.currentTarget.checked })
          }
        />
        Sort keys
      </label>
      <label class="jl-check">
        <input
          type="checkbox"
          checked={minify}
          onChange={(event) => setMinify(event.currentTarget.checked)}
        />
        Minify
      </label>
      <label class="jl-check">
        <input
          type="checkbox"
          checked={settings.wrapLines}
          onChange={(event) =>
            updateSettings({ wrapLines: event.currentTarget.checked })
          }
        />
        Wrap long lines
      </label>
      <label class="jl-field">
        <span>Colors</span>
        <span class="jl-select-wrap">
          <select
            value={settings.syntaxPalette}
            onChange={(event) =>
              updateSettings({
                syntaxPalette: event.currentTarget.value as SyntaxPalette,
              })
            }
          >
            <option value="default">Default</option>
            <option value="github">GitHub</option>
            <option value="solarized">Solarized</option>
          </select>
        </span>
      </label>
      {!parsed.ok ? (
        <>
          <div class="jl-popover-divider" />
          <button
            class="jl-popover-action"
            type="button"
            onClick={() => {
              handleRepair();
              setFormatOpen(false);
            }}
            disabled={!repairPreview || repairPreview.applied.length === 0}
          >
            Repair JSON
          </button>
        </>
      ) : null}
    </div>
  );

  const tabs: { id: ViewKind; label: string }[] = [
    { id: "formatted", label: "Formatted" },
    { id: "raw", label: "Raw" },
  ];

  const viewContent = (): JSX.Element => {
    if (!parsed.ok) {
      if (view === "raw") return <CodeView text={activeText} wrap={settings.wrapLines} />;
      return (
        <ErrorPanel
          error={parsed.error}
          canRepair={Boolean(repairPreview && repairPreview.applied.length > 0)}
          repairKinds={
            repairPreview
              ? repairPreview.applied.map((kind) => REPAIR_LABELS[kind])
              : []
          }
          onRepair={handleRepair}
        />
      );
    }

    if (view === "raw") return <CodeView text={activeText} wrap={settings.wrapLines} />;
    return <CodeView text={formatted} wrap={settings.wrapLines} />;
  };

  return (
    <div
      class={`jl-root jl-mode-${mode}`}
      data-theme={theme}
      data-syntax={settings.syntaxPalette}
    >
      <GridBackground class="jl-grid-page" />
      <header class="jl-header">
        <div class="jl-brand">
          <span class="jl-logo" aria-hidden="true">
            <LogoMark theme={theme} size={18} />
          </span>
          <span class="jl-brand-name">JSON Formatter</span>
          {sourceLabel(loadedSourceName) ? (
            <span class="jl-source" title={loadedSourceName}>
              {sourceLabel(loadedSourceName)}
            </span>
          ) : null}
        </div>
        <div class="jl-header-actions">
          {mode === "page" && onRestore ? (
            <button
              class="jl-btn"
              type="button"
              onClick={() => onRestore(settings.theme)}
            >
              <RestoreIcon />
              Restore page
            </button>
          ) : null}
          <div class="jl-theme-switch" role="group" aria-label="Theme">
            {THEME_OPTIONS.map((option) => (
              <button
                key={option.id}
                class="jl-theme-option"
                type="button"
                aria-pressed={settings.theme === option.id}
                onClick={() => updateSettings({ theme: option.id })}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div
        class={`jl-body ${mode === "tool" ? "jl-tool-body" : "jl-page-body"}`}
      >
        {mode === "tool" ? (
          <section
            class="jl-input-pane"
            onDragOver={(event) => {
              if (
                !Array.from(event.dataTransfer?.types ?? []).includes("Files")
              ) {
                return;
              }
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={(event) => {
              const next = event.relatedTarget;
              if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
                setDragging(false);
              }
            }}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              const file = event.dataTransfer?.files?.[0];
              if (file) void loadFile(file);
            }}
          >
            <div class="jl-pane-head">
              <span class="jl-pane-title">Input</span>
              <span class="jl-muted">{text.length.toLocaleString()} chars</span>
              <button
                class="jl-icon-btn"
                type="button"
                title="Clear input"
                aria-label="Clear input"
                onClick={() => {
                  setText("");
                  setLoadedSourceName("");
                  setView("formatted");
                  resetInputScroll();
                }}
              >
                <TrashIcon size={13} />
              </button>
            </div>
            <textarea
              ref={textareaRef}
              class="jl-input"
              value={text}
              placeholder={"Paste JSON here, or drop a .json file"}
              spellcheck={false}
              autocomplete="off"
              autocapitalize="off"
              onInput={(event) => {
                const input = event.currentTarget;
                setText(input.value);
                if (
                  event.inputType === "insertFromPaste" ||
                  event.inputType === "insertFromDrop"
                ) {
                  requestAnimationFrame(() => {
                    input.scrollTop = 0;
                  });
                }
              }}
              aria-label="JSON input"
            />
            <div class="jl-input-foot">
              <label class="jl-check">
                <input
                  type="checkbox"
                  checked={settings.autoFormat}
                  onChange={(event) =>
                    updateSettings({ autoFormat: event.currentTarget.checked })
                  }
                />
                Auto-format JSON pages you open
              </label>
              <button class="jl-link-btn" type="button" onClick={chooseFile}>
                <UploadIcon size={13} />
                Import file
              </button>
            </div>
            {dragging ? (
              <div class="jl-drop-overlay">Drop a .json file</div>
            ) : null}
          </section>
        ) : null}

        <section class="jl-output-pane">
          <div class="jl-pane-head">
            <div class="jl-tabs" role="tablist" aria-label="View">
              {tabs.map((tab, index) => (
                <button
                  key={tab.id}
                  id={`jl-tab-${tab.id}`}
                  class={`jl-tab${view === tab.id ? " is-active" : ""}`}
                  type="button"
                  role="tab"
                  aria-selected={view === tab.id}
                  aria-controls="jl-view-panel"
                  tabIndex={view === tab.id ? 0 : -1}
                  onClick={() => setView(tab.id)}
                  onKeyDown={(event) => {
                    if (
                      event.key !== "ArrowLeft" &&
                      event.key !== "ArrowRight"
                    ) {
                      return;
                    }
                    event.preventDefault();
                    const offset = event.key === "ArrowRight" ? 1 : -1;
                    const next =
                      tabs[(index + offset + tabs.length) % tabs.length];
                    if (!next) return;
                    setView(next.id);
                    document.getElementById(`jl-tab-${next.id}`)?.focus();
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div class="jl-pane-actions">
              {!showEmpty ? (
                <div class="jl-format" ref={formatRef}>
                  <button
                    ref={formatButtonRef}
                    class={`jl-btn jl-btn-icon${formatOpen ? " is-active" : ""}`}
                    type="button"
                    title="Formatting options"
                    aria-label="Formatting options"
                    aria-haspopup="dialog"
                    aria-expanded={formatOpen}
                    aria-controls={formatOpen ? "jl-format-popover" : undefined}
                    onClick={() => setFormatOpen((open) => !open)}
                  >
                    <SlidersIcon />
                    Format
                  </button>
                  {formatOpen ? formatPopover : null}
                </div>
              ) : null}
              <button
                class="jl-btn jl-btn-icon"
                type="button"
                title="Copy current view"
                aria-label="Copy current view"
                onClick={() => void handleCopy()}
                disabled={!parsed.ok && view !== "raw"}
              >
                <CopyIcon />
              </button>
              <button
                class="jl-btn jl-btn-icon"
                type="button"
                title="Download formatted JSON"
                aria-label="Download formatted JSON"
                onClick={handleDownload}
                disabled={!parsed.ok}
              >
                <DownloadIcon />
              </button>
            </div>
          </div>


          <div
            class="jl-view"
            id="jl-view-panel"
            role="tabpanel"
            aria-labelledby={`jl-tab-${view}`}
          >
            {showEmpty ? (
              <div class="jl-empty">
                <div class="jl-empty-mark" aria-hidden="true">
                  <LogoMark theme={theme} size={32} />
                </div>
                <h2>Make JSON readable</h2>
                <p>
                  Paste JSON on the left, drop a .json file, or start with a
                  sample.
                </p>
                <div class="jl-empty-actions">
                  <button
                    class="jl-btn jl-btn-primary"
                    type="button"
                    onClick={() => {
                      setText(SAMPLE);
                      resetInputScroll();
                    }}
                  >
                    Try a sample
                  </button>
                  <button
                    class="jl-btn"
                    type="button"
                    onClick={() => {
                      setText(MALFORMED_SAMPLE);
                      resetInputScroll();
                    }}
                  >
                    Try malformed JSON
                  </button>
                  <button class="jl-btn" type="button" onClick={chooseFile}>
                    Choose a file
                  </button>
                </div>
                <p class="jl-empty-note">
                  Keeps duplicate keys and original number text · 25 MB limit
                </p>
                <p class="jl-empty-note">
                  Everything runs locally in your browser. Nothing is uploaded.
                </p>
              </div>
            ) : (
              viewContent()
            )}
          </div>

          {!showEmpty && parsed.ok && stats ? (
            <StatsFooter stats={stats} duplicates={parsed.duplicates} />
          ) : null}
        </section>
      </div>

      <input
        ref={fileInputRef}
        class="jl-visually-hidden"
        type="file"
        tabIndex={-1}
        accept=".json,application/json,application/*+json"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void loadFile(file);
        }}
      />

      {!settingsLoaded ? (
        <span class="jl-visually-hidden">Loading settings</span>
      ) : null}
      {toast ? (
        <div class="jl-toast" role="status">
          {toast}
          <button
            class="jl-toast-close"
            type="button"
            aria-label="Dismiss"
            onClick={() => setToast("")}
          >
            <CloseIcon size={12} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

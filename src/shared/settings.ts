import type { IndentStyle } from '../core';

export type ThemePreference = 'auto' | 'light' | 'dark';

export type SyntaxPalette = 'default' | 'github' | 'solarized';

export interface Settings {
  readonly indent: IndentStyle;
  readonly sortKeys: boolean;
  readonly wrapLines: boolean;
  readonly theme: ThemePreference;
  readonly autoFormat: boolean;
  readonly syntaxPalette: SyntaxPalette;
}

export const DEFAULT_SETTINGS: Settings = {
  indent: '2',
  sortKeys: false,
  wrapLines: false,
  theme: 'auto',
  autoFormat: true,
  syntaxPalette: 'default',
};

const STORAGE_KEY = 'jsonLens.settings';

function isIndent(value: unknown): value is IndentStyle {
  return value === '2' || value === '4' || value === 'tab';
}

function isTheme(value: unknown): value is ThemePreference {
  return value === 'auto' || value === 'light' || value === 'dark';
}

function isSyntaxPalette(value: unknown): value is SyntaxPalette {
  return value === 'default' || value === 'github' || value === 'solarized';
}

function normalize(value: unknown): Settings {
  if (typeof value !== 'object' || value === null) return DEFAULT_SETTINGS;
  const record = value as Record<string, unknown>;
  return {
    indent: isIndent(record.indent) ? record.indent : DEFAULT_SETTINGS.indent,
    sortKeys: typeof record.sortKeys === 'boolean' ? record.sortKeys : DEFAULT_SETTINGS.sortKeys,
    wrapLines:
      typeof record.wrapLines === 'boolean' ? record.wrapLines : DEFAULT_SETTINGS.wrapLines,
    theme: isTheme(record.theme) ? record.theme : DEFAULT_SETTINGS.theme,
    autoFormat:
      typeof record.autoFormat === 'boolean' ? record.autoFormat : DEFAULT_SETTINGS.autoFormat,
    syntaxPalette: isSyntaxPalette(record.syntaxPalette)
      ? record.syntaxPalette
      : DEFAULT_SETTINGS.syntaxPalette,
  };
}

function storageApi(): chrome.storage.SyncStorageArea | null {
  const storage = (globalThis as { chrome?: typeof chrome }).chrome?.storage;
  return storage?.sync ?? null;
}

export async function loadSettings(): Promise<Settings> {
  const api = storageApi();
  if (api) {
    try {
      const result = await api.get(STORAGE_KEY);
      return normalize(result[STORAGE_KEY]);
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return normalize(JSON.parse(raw));
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  const api = storageApi();
  if (api) {
    try {
      await api.set({ [STORAGE_KEY]: settings });
      return;
    } catch {
      return;
    }
  }

  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage can be unavailable in private or sandboxed contexts.
  }
}

export const SETTINGS_STORAGE_KEY = STORAGE_KEY;

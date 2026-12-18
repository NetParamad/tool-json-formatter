import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, SETTINGS_STORAGE_KEY } from './settings';

beforeEach(() => {
  window.localStorage.clear();
});

describe('settings storage', () => {
  it('returns defaults when nothing is stored', async () => {
    expect(await loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('round-trips settings through localStorage', async () => {
    const custom = {
      indent: '4' as const,
      sortKeys: true,
      wrapLines: true,
      theme: 'dark' as const,
      autoFormat: false,
      syntaxPalette: 'solarized' as const,
    };
    await saveSettings(custom);
    expect(await loadSettings()).toEqual(custom);
  });

  it('normalizes an unknown syntax palette to the default', async () => {
    window.localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({ syntaxPalette: 'neon-pink' }),
    );
    expect((await loadSettings()).syntaxPalette).toBe(DEFAULT_SETTINGS.syntaxPalette);
  });

  it('normalizes invalid stored values', async () => {
    window.localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({ indent: '8', sortKeys: 'yes', theme: 'neon', autoFormat: 0 }),
    );
    expect(await loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('falls back to defaults on malformed storage', async () => {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, '{not json');
    expect(await loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('uses chrome.storage.sync when available', async () => {
    const stored: Record<string, unknown> = {
      [SETTINGS_STORAGE_KEY]: {
        indent: 'tab',
        sortKeys: true,
        wrapLines: false,
        theme: 'light',
        autoFormat: true,
        syntaxPalette: 'github',
      },
    };
    const chromeMock = {
      storage: {
        sync: {
          get: async () => ({ ...stored }),
          set: async (value: Record<string, unknown>) => {
            Object.assign(stored, value);
          },
        },
      },
    };
    const original = globalThis.chrome;
    Object.assign(globalThis, { chrome: chromeMock });

    try {
      expect(await loadSettings()).toEqual({
        indent: 'tab',
        sortKeys: true,
        wrapLines: false,
        theme: 'light',
        autoFormat: true,
        syntaxPalette: 'github',
      });
    } finally {
      Object.assign(globalThis, { chrome: original });
    }
  });
});

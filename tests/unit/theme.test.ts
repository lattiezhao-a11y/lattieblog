import { describe, expect, it } from 'vitest';
import {
  THEME_STORAGE_KEY,
  getPrePaintThemeScript,
  getThemeToggleLabel,
  getThemeToggleScript,
  resolveInitialTheme,
  toggleTheme,
} from '../../src/lib/theme';

describe('theme domain helpers', () => {
  it('defaults to light (Warm Paper) when unset and OS does not prefer dark', () => {
    expect(resolveInitialTheme(null, false)).toBe('light');
    expect(resolveInitialTheme(undefined, false)).toBe('light');
  });

  it('respects OS dark preference when no stored theme exists', () => {
    expect(resolveInitialTheme(null, true)).toBe('dark');
  });

  it('lets valid stored preference override OS preference', () => {
    expect(resolveInitialTheme('dark', false)).toBe('dark');
    expect(resolveInitialTheme('light', true)).toBe('light');
  });

  it('ignores invalid stored theme strings and falls back cleanly', () => {
    expect(resolveInitialTheme('sepia', false)).toBe('light');
    expect(resolveInitialTheme('sepia', true)).toBe('dark');
    expect(resolveInitialTheme('', false)).toBe('light');
  });

  it('toggles between light and dark', () => {
    expect(toggleTheme('light')).toBe('dark');
    expect(toggleTheme('dark')).toBe('light');
  });

  it('returns clear Warm Paper / Dark toggle labels', () => {
    expect(getThemeToggleLabel('light')).toContain('Dark');
    expect(getThemeToggleLabel('dark')).toContain('Paper');
  });

  it('generates a pre-paint script that sets data-theme from localStorage without throwing', () => {
    const script = getPrePaintThemeScript();
    expect(script).toContain(THEME_STORAGE_KEY);
    expect(script).toContain('data-theme');

    const runWithEnv = (stored: string | null | Error, prefersDark: boolean) => {
      const attrs = new Map<string, string>();
      const style: Record<string, string> = {};
      const mockWindow = {
        matchMedia: () => ({ matches: prefersDark }),
      };
      const mockLocalStorage = {
        getItem: () => {
          if (stored instanceof Error) throw stored;
          return stored;
        },
      };
      const mockDocument = {
        documentElement: {
          setAttribute: (k: string, v: string) => attrs.set(k, v),
          style,
        },
      };

      const fn = new Function('window', 'localStorage', 'document', script);
      fn(mockWindow, mockLocalStorage, mockDocument);
      return {
        themeAttr: attrs.get('data-theme'),
        colorScheme: style.colorScheme,
      };
    };

    expect(runWithEnv('dark', false)).toEqual({
      themeAttr: 'dark',
      colorScheme: 'dark',
    });
    expect(runWithEnv(null, false)).toEqual({
      themeAttr: 'light',
      colorScheme: 'light',
    });
    expect(runWithEnv(null, true)).toEqual({
      themeAttr: 'dark',
      colorScheme: 'dark',
    });
    expect(runWithEnv(new Error('SecurityError'), false)).toEqual({
      themeAttr: 'light',
      colorScheme: 'light',
    });
  });
});

/** Minimal DOM + localStorage mocks that the shipped inline scripts run against. */
function createThemeEnv(options: { stored?: string | null | Error; prefersDark?: boolean; withButton?: boolean; storageThrows?: boolean } = {}) {
  const { stored = null, prefersDark = false, withButton = true, storageThrows = false } = options;
  const rootAttrs = new Map<string, string>();
  const rootStyle: Record<string, string> = {};
  const storage = new Map<string, string>();
  if (typeof stored === 'string') storage.set(THEME_STORAGE_KEY, stored);

  const buttonAttrs = new Map<string, string>();
  const listeners: Array<() => void> = [];
  const button = {
    textContent: '☾ Dark',
    setAttribute: (k: string, v: string) => buttonAttrs.set(k, v),
    addEventListener: (type: string, fn: () => void) => {
      if (type === 'click') listeners.push(fn);
    },
    click: () => listeners.forEach((fn) => fn()),
  };

  const document = {
    documentElement: {
      setAttribute: (k: string, v: string) => rootAttrs.set(k, v),
      getAttribute: (k: string) => rootAttrs.get(k) ?? null,
      style: rootStyle,
    },
    querySelector: (selector: string) => (selector === '[data-theme-toggle]' && withButton ? button : null),
  };
  const localStorage = {
    getItem: (k: string) => {
      if (stored instanceof Error) throw stored;
      return storage.get(k) ?? null;
    },
    setItem: (k: string, v: string) => {
      if (storageThrows) throw new Error('QuotaExceededError');
      storage.set(k, v);
    },
  };
  const window = { matchMedia: () => ({ matches: prefersDark }) };

  const run = (script: string) => new Function('window', 'localStorage', 'document', script)(window, localStorage, document);
  return { run, rootAttrs, rootStyle, storage, button, buttonAttrs };
}

describe('shipped theme scripts (pre-paint + toggle)', () => {
  it('pre-paint then toggle: syncs the button with the restored dark theme', () => {
    const env = createThemeEnv({ stored: 'dark' });
    env.run(getPrePaintThemeScript());
    env.run(getThemeToggleScript());
    expect(env.rootAttrs.get('data-theme')).toBe('dark');
    expect(env.button.textContent).toBe(getThemeToggleLabel('dark'));
    expect(env.buttonAttrs.get('aria-pressed')).toBe('true');
  });

  it('clicking the toggle flips theme, color-scheme, label, aria-pressed, and persists it', () => {
    const env = createThemeEnv({ prefersDark: false });
    env.run(getPrePaintThemeScript());
    env.run(getThemeToggleScript());
    expect(env.buttonAttrs.get('aria-pressed')).toBe('false');
    expect(env.button.textContent).toBe(getThemeToggleLabel('light'));

    env.button.click();
    expect(env.rootAttrs.get('data-theme')).toBe(toggleTheme('light'));
    expect(env.rootStyle.colorScheme).toBe('dark');
    expect(env.storage.get(THEME_STORAGE_KEY)).toBe('dark');
    expect(env.button.textContent).toBe(getThemeToggleLabel('dark'));
    expect(env.buttonAttrs.get('aria-pressed')).toBe('true');

    env.button.click();
    expect(env.rootAttrs.get('data-theme')).toBe('light');
    expect(env.rootStyle.colorScheme).toBe('light');
    expect(env.storage.get(THEME_STORAGE_KEY)).toBe('light');
  });

  it('a persisted toggle choice is honoured by the next page load pre-paint', () => {
    const first = createThemeEnv({ prefersDark: true });
    first.run(getPrePaintThemeScript());
    first.run(getThemeToggleScript());
    first.button.click();
    const persisted = first.storage.get(THEME_STORAGE_KEY) ?? null;
    expect(persisted).toBe('light');

    const next = createThemeEnv({ stored: persisted, prefersDark: true });
    next.run(getPrePaintThemeScript());
    expect(next.rootAttrs.get('data-theme')).toBe(resolveInitialTheme(persisted, true));
  });

  it('still toggles when localStorage writes throw, and is a no-op without a button', () => {
    const env = createThemeEnv({ storageThrows: true });
    env.run(getPrePaintThemeScript());
    env.run(getThemeToggleScript());
    expect(() => env.button.click()).not.toThrow();
    expect(env.rootAttrs.get('data-theme')).toBe('dark');

    const bare = createThemeEnv({ withButton: false });
    bare.run(getPrePaintThemeScript());
    expect(() => bare.run(getThemeToggleScript())).not.toThrow();
  });
});

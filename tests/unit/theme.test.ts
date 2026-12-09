import { describe, expect, it } from 'vitest';
import {
  THEME_STORAGE_KEY,
  getPrePaintThemeScript,
  getThemeToggleLabel,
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

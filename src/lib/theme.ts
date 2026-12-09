export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'lattie-theme';

/**
 * Resolves the initial theme from a persisted storage value and OS preference.
 * Defaults to `'light'` (Warm Paper) when unset or invalid and OS does not prefer dark.
 */
export function resolveInitialTheme(
  storedValue: string | null | undefined,
  prefersDark: boolean,
): Theme {
  if (storedValue === 'light' || storedValue === 'dark') {
    return storedValue;
  }
  return prefersDark ? 'dark' : 'light';
}

/**
 * Returns the opposite theme polarity.
 */
export function toggleTheme(current: Theme): Theme {
  return current === 'dark' ? 'light' : 'dark';
}

/**
 * Returns the accessible button text describing the theme that clicking will activate.
 */
export function getThemeToggleLabel(current: Theme): string {
  return current === 'dark' ? '☀ Paper' : '☾ Dark';
}

/**
 * Returns a synchronous inline script executed in `<head>` prior to first paint
 * so returning dark-mode readers never experience a flash of light theme.
 */
export function getPrePaintThemeScript(): string {
  return `(function(){var key=${JSON.stringify(THEME_STORAGE_KEY)};var stored=null;try{stored=localStorage.getItem(key);}catch(e){}var prefersDark=false;try{prefersDark=!!(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);}catch(e){}var theme=(stored==='light'||stored==='dark')?stored:(prefersDark?'dark':'light');var root=document.documentElement;root.setAttribute('data-theme',theme);root.style.colorScheme=theme;})();`;
}

/**
 * Returns the inline client script that binds the masthead `[data-theme-toggle]` button:
 * it syncs the button label/`aria-pressed` with the pre-painted theme and, on click, flips
 * `data-theme`/`color-scheme` on `<html>` and persists the choice to localStorage.
 * This string is exactly what `BaseLayout.astro` ships, so unit tests execute the real code.
 */
export function getThemeToggleScript(): string {
  const key = JSON.stringify(THEME_STORAGE_KEY);
  const lightLabel = JSON.stringify(getThemeToggleLabel('light'));
  const darkLabel = JSON.stringify(getThemeToggleLabel('dark'));
  return `(function(){var key=${key};var lightLabel=${lightLabel};var darkLabel=${darkLabel};var root=document.documentElement;function current(){return root.getAttribute('data-theme')==='dark'?'dark':'light';}function sync(theme){var btn=document.querySelector('[data-theme-toggle]');if(!btn)return;btn.textContent=theme==='dark'?darkLabel:lightLabel;btn.setAttribute('aria-pressed',theme==='dark'?'true':'false');}function apply(theme){root.setAttribute('data-theme',theme);root.style.colorScheme=theme;try{localStorage.setItem(key,theme);}catch(e){}sync(theme);}sync(current());var toggle=document.querySelector('[data-theme-toggle]');if(toggle){toggle.addEventListener('click',function(){apply(current()==='dark'?'light':'dark');});}})();`;
}

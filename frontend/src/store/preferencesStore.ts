import { create } from 'zustand';

export type Theme = 'light' | 'dark';
export type ThemePreference = Theme | 'system';
export type Locale = 'en' | 'pt-BR';

const THEME_KEY = 'theme';
const LOCALE_KEY = 'locale';

function getSystemTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function resolveTheme(preference: ThemePreference): Theme {
  return preference === 'system' ? getSystemTheme() : preference;
}

function applyToDom(resolvedTheme: Theme, locale: Locale) {
  document.documentElement.setAttribute('data-theme', resolvedTheme);
  document.documentElement.lang = locale === 'pt-BR' ? 'pt-BR' : 'en';
}

interface PreferencesState {
  theme: ThemePreference;
  resolvedTheme: Theme;
  locale: Locale;
  setTheme: (theme: ThemePreference) => void;
  toggleTheme: () => void;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  hydrate: () => void;
}

let mediaQuery: MediaQueryList | null = null;
let mediaListener: ((event: MediaQueryListEvent) => void) | null = null;

function bindSystemThemeListener(getTheme: () => ThemePreference, setResolved: (theme: Theme) => void) {
  if (typeof window === 'undefined') return;

  if (mediaQuery && mediaListener) {
    mediaQuery.removeEventListener('change', mediaListener);
  }

  mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaListener = () => {
    if (getTheme() === 'system') {
      const resolved = getSystemTheme();
      setResolved(resolved);
      applyToDom(resolved, usePreferencesStore.getState().locale);
    }
  };
  mediaQuery.addEventListener('change', mediaListener);
}

export const usePreferencesStore = create<PreferencesState>((set, get) => ({
  theme: 'system',
  resolvedTheme: getSystemTheme(),
  locale: 'pt-BR',

  setTheme: (theme) => {
    localStorage.setItem(THEME_KEY, theme);
    const resolvedTheme = resolveTheme(theme);
    set({ theme, resolvedTheme });
    applyToDom(resolvedTheme, get().locale);
    bindSystemThemeListener(() => get().theme, (resolved) => set({ resolvedTheme: resolved }));
  },

  toggleTheme: () => {
    const current = get().resolvedTheme;
    get().setTheme(current === 'dark' ? 'light' : 'dark');
  },

  setLocale: (locale) => {
    localStorage.setItem(LOCALE_KEY, locale);
    set({ locale });
    applyToDom(get().resolvedTheme, locale);
  },

  toggleLocale: () => {
    const next: Locale = get().locale === 'en' ? 'pt-BR' : 'en';
    get().setLocale(next);
  },

  hydrate: () => {
    const storedTheme = localStorage.getItem(THEME_KEY) as ThemePreference | null;
    const storedLocale = localStorage.getItem(LOCALE_KEY) as Locale | null;
    const theme: ThemePreference = storedTheme === 'light' || storedTheme === 'dark' || storedTheme === 'system'
      ? storedTheme
      : 'system';
    const locale: Locale = storedLocale === 'pt-BR' ? 'pt-BR' : 'en';
    const resolvedTheme = resolveTheme(theme);

    set({ theme, resolvedTheme, locale });
    applyToDom(resolvedTheme, locale);
    bindSystemThemeListener(() => get().theme, (resolved) => set({ resolvedTheme: resolved }));
  },
}));

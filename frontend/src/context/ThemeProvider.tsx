import React, { useEffect, useMemo, useState } from 'react';
import { ThemeContext } from './ThemeContext';
import type { AppTheme } from './ThemeContext';

export const THEME_STORAGE_KEY = 'piyush-public-theme';

const readStoredTheme = (): AppTheme | null => {
  const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  return savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : null;
};

const readSystemTheme = (): AppTheme =>
  window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<AppTheme>(() => readStoredTheme() ?? readSystemTheme());
  const [hasPreference, setHasPreference] = useState(() => readStoredTheme() !== null);

  useEffect(() => {
    document.documentElement.dataset.publicTheme = theme;
    document.documentElement.style.colorScheme = theme;
    if (hasPreference) window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    else window.localStorage.removeItem(THEME_STORAGE_KEY);
  }, [hasPreference, theme]);

  useEffect(() => {
    if (hasPreference || !window.matchMedia) return;
    const preference = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => setTheme(event.matches ? 'dark' : 'light');
    preference.addEventListener('change', handleChange);
    return () => preference.removeEventListener('change', handleChange);
  }, [hasPreference]);

  const value = useMemo(() => ({
    theme,
    toggleTheme: () => {
      setHasPreference(true);
      setTheme((current) => current === 'dark' ? 'light' : 'dark');
    },
  }), [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

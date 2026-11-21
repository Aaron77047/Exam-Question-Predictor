import React, { createContext, useState, useContext, useEffect } from 'react';
import {
  safeGetStorageItem,
  safeSetStorageItem,
  STORAGE_KEYS,
} from '../utils/storage';

export type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  fontColor: string;
  setFontColor: (color: string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [theme, setThemeState] = useState<Theme>('light');
  const [fontColor, setFontColorState] = useState<string>('#000000');

  const applyTheme = (newTheme: Theme) => {
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
    safeSetStorageItem(STORAGE_KEYS.theme, newTheme);
    setThemeState(newTheme);
  };

  const applyFontColor = (color: string) => {
    if (!HEX_COLOR_PATTERN.test(color)) return;
    document.documentElement.style.setProperty('--app-font-color', color);
    safeSetStorageItem(STORAGE_KEYS.fontColor, color);
    setFontColorState(color);
  };

  useEffect(() => {
    const storedTheme = safeGetStorageItem(STORAGE_KEYS.theme);
    if (storedTheme === 'light' || storedTheme === 'dark') {
      applyTheme(storedTheme);
    } else {
      const systemPrefersDark = window.matchMedia(
        '(prefers-color-scheme: dark)'
      ).matches;
      applyTheme(systemPrefersDark ? 'dark' : 'light');
    }

    const storedFontColor = safeGetStorageItem(STORAGE_KEYS.fontColor);
    if (storedFontColor && HEX_COLOR_PATTERN.test(storedFontColor)) {
      applyFontColor(storedFontColor);
    }
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = (e: MediaQueryListEvent) => {
      if (!safeGetStorageItem(STORAGE_KEYS.theme)) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  const toggleTheme = () => {
    applyTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme: applyTheme,
        toggleTheme,
        fontColor,
        setFontColor: applyFontColor,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};

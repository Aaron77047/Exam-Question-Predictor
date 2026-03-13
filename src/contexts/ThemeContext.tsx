import React, { createContext, useState, useContext, useEffect } from 'react';

export type Theme = 'light' | 'dark';

interface ThemeContextType {
    theme: Theme;
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
    fontColor: string;
    setFontColor: (color: string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [theme, setThemeState] = useState<Theme>('light');
    const [fontColor, setFontColorState] = useState<string>('#000000');

    const applyTheme = (newTheme: Theme) => {
        document.documentElement.classList.toggle("dark", newTheme === "dark");
        localStorage.setItem("theme", newTheme);
        setThemeState(newTheme);
    };

    const applyFontColor = (color: string) => {
        document.documentElement.style.setProperty('--app-font-color', color);
        localStorage.setItem("fontColor", color);
        setFontColorState(color);
    };

    useEffect(() => {
        const storedTheme = localStorage.getItem("theme") as Theme | null;
        if (storedTheme) {
            applyTheme(storedTheme);
        } else {
            const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
            applyTheme(systemPrefersDark ? "dark" : "light");
        }

        const storedFontColor = localStorage.getItem("fontColor");
        if (storedFontColor) {
            applyFontColor(storedFontColor);
        }
    }, []);

    useEffect(() => {
        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const listener = (e: MediaQueryListEvent) => {
            if (!localStorage.getItem("theme")) {
                applyTheme(e.matches ? "dark" : "light");
            }
        };
        mediaQuery.addEventListener("change", listener);
        return () => mediaQuery.removeEventListener("change", listener);
    }, []);

    const toggleTheme = () => {
        applyTheme(theme === 'dark' ? 'light' : 'dark');
    };
    
    return (
        <ThemeContext.Provider value={{ theme, setTheme: applyTheme, toggleTheme, fontColor, setFontColor: applyFontColor }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within a ThemeProvider');
    return context;
};

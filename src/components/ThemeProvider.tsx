"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { getSettings, saveSettings, type UserSettings } from "@/lib/storage/settings";

interface ThemeContextType {
    theme: UserSettings["theme"];
    accentColor: UserSettings["accentColor"];
    setTheme: (theme: UserSettings["theme"]) => void;
    setAccentColor: (color: UserSettings["accentColor"]) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        // Return default values during SSR/static generation
        return {
            theme: "dark" as const,
            accentColor: "purple" as const,
            setTheme: () => {},
            setAccentColor: () => {},
        };
    }
    return context;
}

interface ThemeProviderProps {
    children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
    const [theme, setThemeState] = useState<UserSettings["theme"]>("dark");
    const [accentColor, setAccentColorState] = useState<UserSettings["accentColor"]>("purple");
    const [mounted, setMounted] = useState(false);

    // Load settings on mount
    useEffect(() => {
        const settings = getSettings();
        setThemeState(settings.theme);
        setAccentColorState(settings.accentColor);
        setMounted(true);
    }, []);

    // Apply theme class to document
    useEffect(() => {
        if (!mounted) return;

        const root = document.documentElement;

        // Handle dark/light mode
        if (theme === "system") {
            const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
            root.classList.toggle("dark", prefersDark);
        } else {
            root.classList.toggle("dark", theme === "dark");
        }

        // Handle accent color
        root.classList.remove("accent-purple", "accent-blue", "accent-green", "accent-orange");
        root.classList.add(`accent-${accentColor}`);
    }, [theme, accentColor, mounted]);

    // Listen for system theme changes
    useEffect(() => {
        if (theme !== "system") return;

        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const handler = (e: MediaQueryListEvent) => {
            document.documentElement.classList.toggle("dark", e.matches);
        };

        mediaQuery.addEventListener("change", handler);
        return () => mediaQuery.removeEventListener("change", handler);
    }, [theme]);

    const setTheme = (newTheme: UserSettings["theme"]) => {
        setThemeState(newTheme);
        saveSettings({ theme: newTheme });
    };

    const setAccentColor = (newColor: UserSettings["accentColor"]) => {
        setAccentColorState(newColor);
        saveSettings({ accentColor: newColor });
    };

    // Prevent flash of wrong theme
    if (!mounted) {
        return <div style={{ visibility: "hidden" }}>{children}</div>;
    }

    return (
        <ThemeContext.Provider value={{ theme, accentColor, setTheme, setAccentColor }}>
            {children}
        </ThemeContext.Provider>
    );
}

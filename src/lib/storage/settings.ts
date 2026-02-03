/**
 * Settings storage utilities for theme and API key management
 */

export interface UserSettings {
    theme: "light" | "dark" | "system";
    accentColor: "purple" | "blue" | "green" | "orange";
    apiKey?: string;
}

const SETTINGS_KEY = "pathfinder-settings";
const API_KEY_KEY = "pathfinder-api-key";

const defaultSettings: UserSettings = {
    theme: "dark",
    accentColor: "purple",
};

/**
 * Get user settings from localStorage
 */
export function getSettings(): UserSettings {
    if (typeof window === "undefined") return defaultSettings;

    try {
        const stored = localStorage.getItem(SETTINGS_KEY);
        if (stored) {
            return { ...defaultSettings, ...JSON.parse(stored) };
        }
    } catch (e) {
        console.error("Failed to load settings:", e);
    }
    return defaultSettings;
}

/**
 * Save user settings to localStorage
 */
export function saveSettings(settings: Partial<UserSettings>): void {
    if (typeof window === "undefined") return;

    try {
        const current = getSettings();
        const updated = { ...current, ...settings };
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));

        // Dispatch event for other components to listen
        window.dispatchEvent(new CustomEvent("settings-changed", { detail: updated }));
    } catch (e) {
        console.error("Failed to save settings:", e);
    }
}

/**
 * Get the user's API key from localStorage
 */
export function getApiKey(): string | null {
    if (typeof window === "undefined") return null;

    try {
        return localStorage.getItem(API_KEY_KEY);
    } catch (e) {
        console.error("Failed to load API key:", e);
        return null;
    }
}

/**
 * Save the user's API key to localStorage
 */
export function saveApiKey(apiKey: string): void {
    if (typeof window === "undefined") return;

    try {
        if (apiKey.trim()) {
            localStorage.setItem(API_KEY_KEY, apiKey.trim());
        } else {
            localStorage.removeItem(API_KEY_KEY);
        }
        window.dispatchEvent(new CustomEvent("api-key-changed"));
    } catch (e) {
        console.error("Failed to save API key:", e);
    }
}

/**
 * Clear the user's API key
 */
export function clearApiKey(): void {
    if (typeof window === "undefined") return;

    try {
        localStorage.removeItem(API_KEY_KEY);
        window.dispatchEvent(new CustomEvent("api-key-changed"));
    } catch (e) {
        console.error("Failed to clear API key:", e);
    }
}

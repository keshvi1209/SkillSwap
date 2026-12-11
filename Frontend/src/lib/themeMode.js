import { createContext, useContext } from "react";

export const THEME_KEY = "skillswap:theme";
const OLD_KEYS = ["skillswap:landing-theme"];

/** The saved choice, or light: the site starts light until someone switches. */
export function readStoredTheme() {
  try {
    OLD_KEYS.forEach((key) => localStorage.removeItem(key));
    const value = localStorage.getItem(THEME_KEY);
    return value === "dark" ? "dark" : "light";
  } catch {
    return "light"; // storage blocked (private mode etc.)
  }
}

export function storeTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Not persisted; the switch still works for this visit.
  }
}

export const ThemeModeContext = createContext({ theme: "light", setTheme: () => {}, toggle: () => {} });

/** `{ theme, setTheme, toggle }` for the whole site: landing, sign-in, onboarding and the app. */
export const useThemeMode = () => useContext(ThemeModeContext);

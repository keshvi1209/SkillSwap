import { useCallback, useEffect, useState } from "react";
import { useColorScheme } from "../../lib/useColorScheme";

const STORAGE_KEY = "skillswap:landing-theme";

function readStored() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null; // storage blocked (private mode etc.): just follow the OS
  }
}

/**
 * Light/dark for the landing page. Follows the OS until the visitor picks one with
 * the navbar switch; that choice is remembered. Every landing colour is a
 * light-dark() token, so setting `color-scheme` is all a switch needs to do.
 */
export function useLandingTheme() {
  const system = useColorScheme();
  const [chosen, setChosen] = useState(readStored);
  const theme = chosen ?? system;

  const toggle = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    setChosen(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Not persisted; the switch still works for this visit.
    }
  }, [theme]);

  // The page root too, so scrollbars and overscroll match. Restored on leaving the page.
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.colorScheme;
    root.style.colorScheme = theme;
    return () => {
      root.style.colorScheme = previous;
    };
  }, [theme]);

  return { theme, toggle };
}

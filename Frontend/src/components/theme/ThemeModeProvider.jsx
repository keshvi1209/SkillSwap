import { useCallback, useEffect, useMemo, useState } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { ThemeModeContext, readStoredTheme, storeTheme } from "../../lib/themeMode";

/**
 * One light/dark setting for every page, light by default and remembered in
 * this browser. Drives the Astryx theme (`mode`) and the brand tokens, which
 * are light-dark() values, so setting `color-scheme` on the root is enough.
 */
export default function ThemeModeProvider({ theme: astryxTheme, children }) {
  const [theme, setThemeState] = useState(readStoredTheme);

  const setTheme = useCallback((next) => {
    setThemeState(next);
    storeTheme(next);
  }, []);
  const toggle = useCallback(() => setTheme(theme === "dark" ? "light" : "dark"), [theme, setTheme]);

  useEffect(() => {
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const value = useMemo(() => ({ theme, setTheme, toggle }), [theme, setTheme, toggle]);

  return (
    <ThemeModeContext.Provider value={value}>
      <Theme theme={astryxTheme} mode={theme}>
        {children}
      </Theme>
    </ThemeModeContext.Provider>
  );
}

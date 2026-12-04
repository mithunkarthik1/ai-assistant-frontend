import { useState, useEffect, useCallback } from "react";
import { STORAGE_KEYS } from "../constants/config";

function resolveInitialTheme(externalTheme) {
  if (externalTheme === "light" || externalTheme === "dark") {
    return externalTheme;
  }
  if (typeof window !== "undefined") {
    const saved =
      localStorage.getItem(STORAGE_KEYS.THEME) ||
      localStorage.getItem(STORAGE_KEYS.AUTH_THEME);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: light)").matches
    ) {
      return "light";
    }
  }
  return "dark";
}

/**
 * Manages global light/dark theme state, syncing with documentElement and localStorage.
 * If externalTheme is supplied, acts as a controlled wrapper while keeping DOM attributes synced.
 */
export function useTheme(externalTheme, externalToggle) {
  const [internalTheme, setInternalTheme] = useState(() =>
    resolveInitialTheme(externalTheme)
  );

  const theme = externalTheme || internalTheme;

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      root.setAttribute("data-theme", "dark");
    } else {
      root.classList.remove("dark");
      root.setAttribute("data-theme", "light");
    }
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
      localStorage.setItem(STORAGE_KEYS.AUTH_THEME, theme);
    } catch {
      // Ignore storage write errors in restricted environments
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    if (externalToggle) {
      externalToggle();
    } else {
      setInternalTheme((prev) => (prev === "dark" ? "light" : "dark"));
    }
  }, [externalToggle]);

  return {
    theme,
    isDark: theme === "dark",
    toggleTheme,
  };
}

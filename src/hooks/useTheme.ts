import { useCallback, useEffect, useState } from "react";

export type ThemeChoice = "light" | "dark";

const THEME_KEY = "praep-matters:theme";

const systemTheme = (): ThemeChoice =>
  window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

const readChoice = (): ThemeChoice | null => {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    return stored === "light" || stored === "dark" ? stored : null;
  } catch {
    return null;
  }
};

const applyTheme = (theme: ThemeChoice) => {
  document.documentElement.setAttribute("data-theme", theme);
};

export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice | null>(readChoice);
  const [theme, setTheme] = useState<ThemeChoice>(
    () => choice ?? systemTheme(),
  );

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (choice !== null) return;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const followSystem = () => {
      const next = media.matches ? "dark" : "light";
      setTheme(next);
      applyTheme(next);
    };
    media.addEventListener("change", followSystem);
    return () => media.removeEventListener("change", followSystem);
  }, [choice]);

  const toggleTheme = useCallback(() => {
    const next: ThemeChoice = theme === "light" ? "dark" : "light";
    setChoice(next);
    setTheme(next);
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // The in-memory choice still works without storage.
    }
  }, [theme]);

  return { theme, toggleTheme };
}

import { useCallback, useEffect, useState } from "react";

export type ThemeName = "light" | "dark";
export type ThemePreference = ThemeName | "system";

/** Shared across Tangi apps so a theme choice means the same thing everywhere. */
export const THEME_STORAGE_KEY = "tangi-theme";

const resolve = (pref: ThemePreference): ThemeName =>
  pref === "system" ? (typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : pref;

/** Puts the theme classes on <html>. `dark` is added too so third-party Tailwind `dark:` styles follow along. */
export function applyTheme(pref: ThemePreference, root: HTMLElement = document.documentElement): ThemeName {
  const name = resolve(pref);
  root.classList.remove("tangi-light", "tangi-theme", "tangi-dark", "dark");
  root.classList.add(...(name === "dark" ? ["tangi-dark", "dark"] : ["tangi-light"]));
  root.dataset.theme = name;
  return name;
}

/** Theme state persisted in localStorage; "system" follows the OS live. Everyone starts on "system" (decided Dec 7):
 *  light or dark like their computer, until they pick one, which is remembered. */
export function useTheme(initial: ThemePreference = "system") {
  const [preference, setPreference] = useState<ThemePreference>(() => {
    if (typeof localStorage === "undefined") return initial;
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" || saved === "system" ? saved : initial;
  });
  const [theme, setTheme] = useState<ThemeName>(() => resolve(preference));

  useEffect(() => {
    setTheme(applyTheme(preference));
    localStorage.setItem(THEME_STORAGE_KEY, preference);
    if (preference !== "system") return;
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const on = () => setTheme(applyTheme("system"));
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [preference]);

  const toggle = useCallback(() => setPreference(theme === "dark" ? "light" : "dark"), [theme]);
  return { theme, preference, setPreference, toggle };
}

/** Inline this in <head> (before your CSS) to avoid a light flash when the saved theme is dark. */
export const themeScript = `(function(){try{var p=localStorage.getItem("${THEME_STORAGE_KEY}")||"system";var d=p==="dark"||(p==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);var c=document.documentElement.classList;c.add(d?"tangi-dark":"tangi-light");if(d)c.add("dark");document.documentElement.dataset.theme=d?"dark":"light"}catch(e){}})();`;

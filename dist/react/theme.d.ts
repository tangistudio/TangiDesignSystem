export type ThemeName = "light" | "dark";
export type ThemePreference = ThemeName | "system";
/** Shared across Tangi apps so a theme choice means the same thing everywhere. */
export declare const THEME_STORAGE_KEY = "tangi-theme";
/** Puts the theme classes on <html>. `dark` is added too so third-party Tailwind `dark:` styles follow along. */
export declare function applyTheme(pref: ThemePreference, root?: HTMLElement): ThemeName;
/** Theme state persisted in localStorage; "system" follows the OS live. Everyone starts on "system" (decided Dec 7):
 *  light or dark like their computer, until they pick one, which is remembered. */
export declare function useTheme(initial?: ThemePreference): {
    theme: ThemeName;
    preference: ThemePreference;
    setPreference: import("react").Dispatch<import("react").SetStateAction<ThemePreference>>;
    toggle: () => void;
};
/** Inline this in <head> (before your CSS) to avoid a light flash when the saved theme is dark. */
export declare const themeScript = "(function(){try{var p=localStorage.getItem(\"tangi-theme\")||\"system\";var d=p===\"dark\"||(p===\"system\"&&matchMedia(\"(prefers-color-scheme: dark)\").matches);var c=document.documentElement.classList;c.add(d?\"tangi-dark\":\"tangi-light\");if(d)c.add(\"dark\");document.documentElement.dataset.theme=d?\"dark\":\"light\"}catch(e){}})();";

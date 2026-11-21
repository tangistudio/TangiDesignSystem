import { type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
/** True when a key event is the combo ("mod+shift+n", "alt+space", "escape"). Letters, digits and Space match by
 *  their key's place (`e.code`), so ⌥ combos and other keyboard layouts still work. */
export declare function matchesShortcut(e: KeyboardEvent, combo: string): boolean;
/** Runs `handler` when a combo is pressed. Combos without ⌘/Ctrl (like "escape") are ignored while typing in a field
 *  unless `inFields` is set. Show the same combo with `Keys` / `keyLabel`. */
export declare function useShortcut(combo: string | string[], handler: (e: KeyboardEvent) => void, { enabled, inFields }?: {
    enabled?: boolean | undefined;
    inFields?: boolean | undefined;
}): void;
/** Saves a usePersistentState value from outside React (e.g. an Undo in a toast); every component using the key sees it. */
export declare function setPersistent<T>(key: string, value: T): void;
/** useState that survives reloads (saved in localStorage under `key`) and stays in step across every component using the key. */
export declare function usePersistentState<T>(key: string, initial: T): readonly [T, import("react").Dispatch<import("react").SetStateAction<T>>];
/** "just now", "3 min ago", "2 h ago", "Yesterday", then "Nov 14". */
export declare function timeAgo(t: number | Date, now?: number): string;
/** Copies text and says so ("Text copied", or your words); if the clipboard says no, a problem toast tells people to
 *  copy it themselves. Pass `onDone` / `onFailed` to say it through your own message catalog instead. */
export declare function copyText(text: string, { done, onDone, onFailed }?: {
    done?: string;
    onDone?: () => void;
    onFailed?: () => void;
}): Promise<boolean>;
type FitProps = {
    value: string;
    look?: "field" | "title";
    className?: string;
    fitClassName?: string;
};
/** A name or title you edit in place, exactly as wide as its text. At rest it looks like text; on hover and while typing
 *  it shows the field outline. A long one ends in "…". `look="title"` for a page title. */
export declare const FitInput: import("react").ForwardRefExoticComponent<Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "value"> & FitProps & import("react").RefAttributes<HTMLInputElement>>;
/** Like FitInput, but a long name wraps onto more lines instead of scrolling. Enter is yours to handle. */
export declare const FitTextarea: import("react").ForwardRefExoticComponent<Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "rows"> & FitProps & import("react").RefAttributes<HTMLTextAreaElement>>;
/**
 * A plain, short reason from anything thrown, for "Couldn't save the clip. <why>." No stack traces or error codes.
 * Pass `words` to say the busy / offline cases your app's way.
 */
export declare function why(e: unknown, words?: {
    busy?: string;
    offline?: string;
}): string;
/** Keeps one floating thing open at a time: when this one opens, any other using useOneOpen closes. */
export declare function useOneOpen(open: boolean, close: () => void): void;
export {};

import { type CSSProperties, type ReactNode } from "react";
export declare const TIP_DELAY = 500;
/** Flat keycaps for a shortcut inside a tooltip: one cap per key, glyphs on a Mac. */
export declare function TipKeys({ combo }: {
    combo: string;
}): import("react").JSX.Element;
/** Wraps an element (usually an icon-only button) and shows `label`, plus its shortcut, in the Tangi tooltip. */
export declare function Tooltip({ label, combo, children, className, style }: {
    label: ReactNode;
    combo?: string;
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
}): import("react").JSX.Element;
/** Mount once near the app root: every plain `title="…"` then shows the Tangi tooltip instead of the browser's grey one.
 *  `data-keys` adds the shortcut; on a labelled button, `data-keys` alone (no title) shows just the keys. */
export declare function TitleTips(): import("react").JSX.Element | null;

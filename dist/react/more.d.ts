import { type CSSProperties, type ReactNode, type TextareaHTMLAttributes } from "react";
import { type IconLike } from "./components.js";
/** A titled group of settings rows, on one soft card. */
export declare function SettingsGroup({ title, description, children, className }: {
    title?: ReactNode;
    description?: ReactNode;
    children: ReactNode;
    className?: string;
}): import("react").JSX.Element;
/** One setting: a label and a short hint on the left, its control on the right. One sentence of hint, never two.
 *  `stacked` puts a wide control (theme or layout tiles) under the label instead. */
export declare function SettingsRow({ label, hint, children, htmlFor, stacked, className }: {
    label: ReactNode;
    hint?: ReactNode;
    children?: ReactNode;
    htmlFor?: string;
    stacked?: boolean;
    className?: string;
}): import("react").JSX.Element;
export type Tab<T extends string> = {
    value: T;
    label: ReactNode;
    icon?: IconLike;
    count?: number;
};
/**
 * Tabs with panels: switch between views of one place (Log | Network). `line` is an underline (dense panels);
 * `pill` sits on the control fill. For switching how the same content is shown, use Segmented.
 */
export declare function Tabs<T extends string>({ tabs, value, onChange, label, variant, actions, children, className, }: {
    tabs: Tab<T>[];
    value: T;
    onChange: (v: T) => void;
    label: string;
    /** `pill` is deprecated: use `Segmented` (it takes a `count` too). */
    variant?: "line" | "pill";
    /** Things on the right of the tab row (a filter, a Clear button). */
    actions?: ReactNode;
    /** The panel for the current tab. */
    children?: ReactNode;
    className?: string;
}): import("react").JSX.Element;
export type RadioOption<T extends string> = {
    value: T;
    label: ReactNode;
    hint?: ReactNode;
    disabled?: boolean;
};
/** One of a few, all visible at once (2 to 5 choices, often with a hint each). For longer lists use Picker. */
export declare function RadioGroup<T extends string>({ options, value, onChange, label, className, }: {
    options: RadioOption<T>[];
    value: T;
    onChange: (v: T) => void;
    label: string;
    className?: string;
}): import("react").JSX.Element;
/** A text box that grows with its words, from `minRows` up to `maxRows`, then scrolls. */
export declare const GrowTextarea: import("react").ForwardRefExoticComponent<Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "rows"> & {
    minRows?: number;
    maxRows?: number;
} & import("react").RefAttributes<HTMLTextAreaElement>>;
/** A small turning ring for "working on it" inside buttons and rows. Pair it with words ("Saving…"). */
export declare function Spinner({ size, label, className }: {
    size?: number;
    label?: string;
    className?: string;
}): import("react").JSX.Element;
/** @deprecated Not used by any Tangi app (Dec 5): off the showcase until one needs it.
 *  A placeholder shape while something loads: a soft block that gently breathes. Match the real layout's sizes. */
export declare function Skeleton({ width, height, round, className, style }: {
    width?: number | string;
    height?: number | string;
    round?: boolean;
    className?: string;
    style?: CSSProperties;
}): import("react").JSX.Element;

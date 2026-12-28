import { type ReactNode, type TextareaHTMLAttributes } from "react";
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
/** A text box that grows with its words, from `minRows` up to `maxRows`, then scrolls. */
export declare const GrowTextarea: import("react").ForwardRefExoticComponent<Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "rows"> & {
    minRows?: number;
    maxRows?: number;
} & import("react").RefAttributes<HTMLTextAreaElement>>;
/** @deprecated Use BusyRing with nearby status words. Kept for compatibility; it fills and never spins. */
export declare function Spinner({ size, label, className }: {
    size?: number;
    label?: string;
    className?: string;
}): import("react").JSX.Element;

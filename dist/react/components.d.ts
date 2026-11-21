import { type ButtonHTMLAttributes, type ComponentType, type HTMLAttributes, type ReactNode } from "react";
/** Anything that renders an icon at a size: the named icons, or `(p) => <Icon icon={SomeIcon} {...p} />`. */
export type IconLike = ComponentType<{
    size?: number;
}>;
import { OS } from "./platform.js";
export declare const cx: (...c: (string | false | null | undefined)[]) => string;
export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "link" | "danger" | "danger-solid"
/** @deprecated Use `primary`. */
 | "recording"
/** @deprecated Use `secondary`. */
 | "soft";
export type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon" | "icon-lg";
export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
};
/** Flat pill button. One `primary` per screen for the next step (Stop recording too); `secondary` for everything else;
 *  `outline` for a quieter bordered one; `ghost` in toolbars; `link` for an action that reads like a link; `danger` to
 *  delete. An icon goes before the words, except an arrow or caret that says "next" or "opens", which goes after. Sizes: lg 38 (default), md 34, sm 30,
 *  xs 24; square icon buttons icon-xs 24, icon-sm 28, icon 32, icon-lg 38. */
export declare const Button: import("react").ForwardRefExoticComponent<ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
} & import("react").RefAttributes<HTMLButtonElement>>;
/** Buttons joined in a row (Archive | Report | Snooze): only the ends are rounded. */
export declare function ButtonGroup({ className, ...rest }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
/** Big option tile with a tinted icon well, e.g. Record / System audio / Upload on the opening screen. */
export declare const Tile: import("react").ForwardRefExoticComponent<ButtonHTMLAttributes<HTMLButtonElement> & {
    icon: IconLike;
    label: ReactNode;
    description?: ReactNode;
    active?: boolean;
} & import("react").RefAttributes<HTMLButtonElement>>;
export declare function Panel({ className, ...rest }: HTMLAttributes<HTMLElement>): import("react").JSX.Element;
/** The big rounded brown feature card. */
export declare function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
/** One title + subtitle style for every screen. */
export declare function PageHeader({ title, description, actions, className }: {
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    className?: string;
}): import("react").JSX.Element;
/** Friendly placeholder with the tangerines hanging out. */
export declare function EmptyState({ title, children, action, mascot }: {
    title: ReactNode;
    children?: ReactNode;
    action?: ReactNode;
    mascot?: boolean;
}): import("react").JSX.Element;
/** Mascot speech bubble, in the thin handwriting font. */
export declare function SpeechBubble({ className, ...rest }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
/** "mod+enter" → "⌘↵" on a Mac, "Ctrl+↵" on Windows and Linux. Pass `os` to show another computer's keys. */
export declare function keyLabel(combo: string, os?: OS): string;
/** A little key hint, e.g. <Keys combo="mod+enter" /> → ⌘↵ (Ctrl+↵ on Windows and Linux). */
export declare function Keys({ combo, os, className }: {
    combo: string;
    os?: OS;
    className?: string;
}): import("react").JSX.Element;
export declare function Waveform({ playing, className }: {
    playing?: boolean;
    className?: string;
}): import("react").JSX.Element;
/** Asks "Sure?" on the first click and only acts on the second (no native confirm dialogs). */
export declare function ConfirmButton({ onConfirm, children, sure, className, title }: {
    onConfirm: () => void;
    children: ReactNode;
    sure?: ReactNode;
    className?: string;
    title?: string;
}): import("react").JSX.Element;
/** A voice's picture in a circle. `kind`: "cover" (generated AI cover art, no outline), "photo" (an upload, thin 10% ring)
 *  or "fruit" (a fruit friend, not cropped). `playing` adds a soft accent glow. */
export declare function Avatar({ src, size, kind, playing, alt, className }: {
    src: string;
    size?: number;
    kind?: "cover" | "photo" | "fruit";
    playing?: boolean;
    alt?: string;
    className?: string;
}): import("react").JSX.Element;

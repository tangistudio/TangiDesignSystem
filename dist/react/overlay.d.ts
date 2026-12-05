import { type ReactElement, type ReactNode } from "react";
import { type IconLike } from "./components.js";
type Side = "bottom" | "top" | "right" | "left";
/** `center` centres the box on what opened it (for a trigger centred on its own, like a big picture). */
export type Align = "start" | "center" | "end";
/**
 * A general popover: a soft card that opens from a trigger (any element; it gets onClick and aria-expanded).
 * For choosing one of many use Picker; for a list of actions use Menu.
 */
export declare function Popover({ trigger, children, side, align, width, label, className, }: {
    trigger: ReactElement<{
        onClick?: (e: React.MouseEvent) => void;
        "aria-expanded"?: boolean;
        "aria-haspopup"?: string;
        ref?: unknown;
    }>;
    /** The content, or a function that gets `close`. */
    children: ReactNode | ((close: () => void) => ReactNode);
    side?: Side;
    align?: Align;
    width?: number;
    label?: string;
    className?: string;
}): import("react").JSX.Element;
/** A list of actions that opens from a trigger (a "⋯" button, a toolbar button). Items: MenuItem, MenuSub,
 *  MenuSeparator, MenuLabel. Arrow keys move, → opens a sub-menu, Esc closes. */
export declare function Menu({ trigger, children, align, label, width, }: {
    trigger: ReactElement<{
        onClick?: (e: React.MouseEvent) => void;
        "aria-expanded"?: boolean;
        "aria-haspopup"?: string;
    }>;
    children: ReactNode;
    align?: Align;
    label: string;
    width?: number;
}): import("react").JSX.Element;
/** Wraps an area so right-clicking it opens a menu at the pointer (Shift+F10 or the context-menu key too). */
/** Right-click menu. While it's open, the thing it belongs to gets `data-open`, so a card keeps its hover look.
 *  `nativeOnSelection`: when the person has already selected text inside it, the system's text menu (Copy, Look Up,
 *  Writing Tools) opens instead, for rows with editable words. */
export declare function ContextMenu({ children, menu, label, width, nativeOnSelection, }: {
    children: ReactElement<{
        onContextMenu?: (e: React.MouseEvent) => void;
        onMouseDown?: (e: React.MouseEvent) => void;
        onKeyDown?: (e: React.KeyboardEvent) => void;
        "data-open"?: string;
    }>;
    menu: ReactNode;
    label: string;
    width?: number;
    nativeOnSelection?: boolean;
}): import("react").JSX.Element;
/** Desktop apps (Tauri, Electron): right-click opens nothing where the app has no menu, so the web view's own menu
 *  ("Reload", "Inspect Element") never shows. Text being typed in or selected keeps the system's text menu, and a
 *  `ContextMenu` still opens its own. Call it once at the app's root, with `enabled` only in the desktop app (a website
 *  keeps the browser's menu). `keepWithAlt` lets Option/Alt+right-click through, for Inspect Element in development. */
export declare function useNativeMenuGuard({ enabled, keepWithAlt }?: {
    enabled?: boolean;
    keepWithAlt?: boolean;
}): void;
/** One action in a Menu. `danger` for destructive ones (red words), `keys` for a shortcut hint on the right. */
export declare function MenuItem({ icon: I, children, onSelect, danger, disabled, keys, description, }: {
    icon?: IconLike;
    children: ReactNode;
    onSelect?: () => void;
    danger?: boolean;
    disabled?: boolean;
    keys?: ReactNode;
    /** A second, quieter line under the label ("Dynamic, with real rhythm"). */
    description?: ReactNode;
}): import("react").JSX.Element;
/** A row that opens a second menu beside it ("Flyout"): on hover, → or Enter. ← or Esc goes back. */
export declare function MenuSub({ icon: I, label, children, width, beside, }: {
    icon?: IconLike;
    label: ReactNode;
    children: ReactNode;
    width?: number;
    /** Trial (Dec 5): the second menu sits 4 px beside the menu it opens from, instead of overlapping it by about 10 px
     *  (it's placed from the row today). Compared on the showcase's Menus page; one of the two stays. */
    beside?: boolean;
}): import("react").JSX.Element;
export declare const MenuSeparator: () => import("react").JSX.Element;
export declare const MenuLabel: ({ children }: {
    children: ReactNode;
}) => import("react").JSX.Element;
export {};

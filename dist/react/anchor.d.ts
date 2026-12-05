import { type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
/** 8 px from the trigger, 16 px from the window edges: the same for every menu and popover. */
export declare const GAP = 4;
export declare const EDGE = 16;
/** Menu width (decided Dec 4): every menu and picker list is 200 px when its rows fit, else 256 px (voices, long
 *  names). Measured from the rows' natural width; a menu given its own width keeps it, a field's list is the field's. */
export declare const MENU_NARROW = 200;
export declare const MENU_WIDE = 256;
export declare function fitMenuWidth(el: HTMLElement): number;
/**
 * Where a menu that opens from a trigger goes: below it when it fits, otherwise on the side with more room, capped to
 * that room (and to `max`) so its rows scroll instead of leaving the window. Above the trigger it's pinned by its bottom
 * edge, so a list that gets shorter (a search) stays next to the pill. Also closes it on Esc (refocusing the trigger),
 * a click outside or a window resize. `width: "trigger"` makes it as wide as the trigger; no width gives it the menu
 * width (200 or 256 px, see `fitMenuWidth`).
 */
export declare function useAnchoredMenu({ open, anchor, menu, width, align, max, minWidth, onClose, onOpen, }: {
    open: boolean;
    anchor: () => HTMLElement | null | undefined;
    menu: {
        current: HTMLElement | null;
    };
    width?: number | "trigger";
    align?: "start" | "center" | "end";
    max?: number;
    /** The narrowest it gets (a `"trigger"` width on a narrow trigger), still kept inside the window. */
    minWidth?: number;
    onClose: (refocus: boolean) => void;
    /** Runs once it's placed and showing (move focus into it here: it can't take focus while it's being measured). */
    onOpen?: () => void;
}): CSSProperties;
/** Wraps a trigger in the package Tooltip when there's a hint; a `field` trigger keeps its full width. */
export declare function withTip(trigger: ReactNode, tooltip: ReactNode | undefined, full?: boolean): string | number | bigint | boolean | import("react").JSX.Element | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined;
/** Menu rows: the enabled `.tg-menu__item` rows of a menu, for arrow keys. */
export declare const MENU_ROWS = ".tg-menu__item:not([aria-disabled=\"true\"])";
/** Up/Down/Home/End move focus between the rows inside `box`. Skipped when someone already handled the key, or while
 *  typing in a field (Home and End belong to the text there). Returns true when it moved. */
export declare function moveBetweenRows(e: ReactKeyboardEvent, box: HTMLElement | null, rows?: string): boolean;

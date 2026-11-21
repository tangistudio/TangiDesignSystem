import { type CSSProperties, type ReactNode } from "react";
/** 8 px from the trigger, 16 px from the window edges: the same for every menu and popover. */
export declare const GAP = 8;
export declare const EDGE = 16;
/**
 * Where a menu that opens from a trigger goes: below it when it fits, otherwise on the side with more room, capped to
 * that room (and to `max`) so its rows scroll instead of leaving the window. Above the trigger it's pinned by its bottom
 * edge, so a list that gets shorter (a search) stays next to the pill. Also closes it on Esc (refocusing the trigger),
 * a click outside or a window resize. `width: "trigger"` makes it as wide as the trigger.
 */
export declare function useAnchoredMenu({ open, anchor, menu, width, align, max, onClose, onOpen, }: {
    open: boolean;
    anchor: () => HTMLElement | null | undefined;
    menu: {
        current: HTMLElement | null;
    };
    width: number | "trigger";
    align?: "start" | "end";
    max?: number;
    onClose: (refocus: boolean) => void;
    /** Runs once it's placed and showing (move focus into it here: it can't take focus while it's being measured). */
    onOpen?: () => void;
}): CSSProperties;
/** Wraps a trigger in the package Tooltip when there's a hint; a `field` trigger keeps its full width. */
export declare function withTip(trigger: ReactNode, tooltip: ReactNode | undefined, full?: boolean): string | number | bigint | boolean | import("react").JSX.Element | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined;

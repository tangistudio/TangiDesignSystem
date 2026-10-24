export type IconNode = readonly [string, Readonly<Record<string, unknown>>];
export type IconData = readonly IconNode[];
/** A hand-picked filled version (see fill-overrides.ts). */
export type FillOverride = {
    none: true;
} | {
    none?: never;
    fill: number[];
    knock?: number[];
    hole?: number[];
    add?: readonly IconNode[];
};
export type FilledParts = {
    /** In the order to draw them in the mask: white = filled, black = cut out. */
    mask: {
        node: IconNode;
        as: "fill" | "hole" | "knockout" | "dot-in" | "dot-out";
    }[];
    /** Drawn on top as normal strokes (lines outside any fill). */
    strokes: IconNode[];
    fillable: boolean;
    /** Overridden to have no filled version: show the normal line icon. */
    plain?: true;
    /** From a hand-picked rule: the icon's parts (with any added fill-only shapes) and which lines hide when filled. */
    picked?: {
        nodes: readonly IconNode[];
        hidden: number[];
    };
};
/** The hand-picked rule for an icon, if it has one. */
export { overrideFor as pickedFill } from "./fill-overrides.js";
export declare function filledParts(data: IconData): FilledParts;
/** How many icons in a set get a real filled version. */
export declare function fillStats(icons: Record<string, unknown>): {
    total: number;
    fillable: number;
};

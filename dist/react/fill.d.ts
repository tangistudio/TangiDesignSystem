export type IconNode = readonly [string, Readonly<Record<string, unknown>>];
export type IconData = readonly IconNode[];
export type FillOverride = {
    none?: true;
    fill?: number[];
    holes?: number[];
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
};
export declare function filledParts(data: IconData): FilledParts;
/** How many icons in a set get a real filled version. */
export declare function fillStats(icons: Record<string, unknown>): {
    total: number;
    fillable: number;
};

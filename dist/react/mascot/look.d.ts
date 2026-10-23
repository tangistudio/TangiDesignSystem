export type Veins = "straight" | "curved" | "none";
/** The outline is the body's last part: a stroke masked to the body shape. */
/** Each leaf is its light fill followed by its dark outline. */
export declare const noLeafOutline: (svg: string) => string;
/** With the outlines gone, the leaves' remaining dark paths are the veins. */
export declare const noVeins: (svg: string) => string;
/** Bowed leaf lines, start → bend → end (quadratic), drawn over the leaves' own ends but bending a little more. */
export declare const CURVED: Record<string, [number, number, number, number, number, number][]>;
export declare const curvedVeins: (k: string) => string;
export declare const noDots: (svg: string) => string;
export declare const noOutline: (svg: string) => string;

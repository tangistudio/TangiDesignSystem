// The tangerines' look options as plain string edits on the art (no React), so scripts can use them too
// (scripts/fruit-avatars.ts draws the picker's tangerine with them).

export type Veins = "straight" | "curved" | "none";
/** The outline is the body's last part: a stroke masked to the body shape. */
/** Each leaf is its light fill followed by its dark outline. */
export const noLeafOutline = (svg: string) => svg.replace(/(<path[^>]*fill="#A5D07D"\/>)\s*<path[^>]*fill="#719450"\/>/g, "$1");
/** With the outlines gone, the leaves' remaining dark paths are the veins. */
export const noVeins = (svg: string) => noLeafOutline(svg).replace(/<path[^>]*fill="#719450"\/>\s*/g, "");
/** Bowed leaf lines, start → bend → end (quadratic), drawn over the leaves' own ends but bending a little more. */
export const CURVED: Record<string, [number, number, number, number, number, number][]> = {
  big: [
    [203.3, 66.8, 156.5, 33.6, 99.5, 26.4],
    [201.7, 64.1, 241.4, 64.4, 271.5, 38.4],
  ],
  small: [
    [501.4, 131.2, 529.0, 101.0, 569.6, 95.7],
    [504.5, 129.6, 474.8, 100.8, 433.6, 97.4],
  ],
};
export const curvedVeins = (k: string) =>
  (CURVED[k] ?? [])
    .map(([x0, y0, cx, cy, x1, y1]) => `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" stroke="#719450" stroke-width="4" stroke-linecap="round" fill="none"/>`)
    .join("");
export const noDots = (svg: string) => svg.replace(/<ellipse[^>]*\/>\s*/g, "");
export const noOutline = (svg: string) => svg.replace(/<mask id="__P__stroke\d+"[\s\S]*?<\/mask>\s*<path[^>]*mask="url\(#__P__stroke\d+\)"[^>]*\/>/g, "");

/** The two tangerine drawings (TangiLook `art`): the classic ones (art.ts) or Sepideh's Figma redraw, the release look
 *  (artFigma.ts: rounder, tangerine-style bodies with blush, big #FF9043, small #FEAC4D, face #723E14). */
export const TANGI_ARTS = {
  classic: { title: "Classic", note: "Big #FF7C21, small #FE9D41, face #722F00." },
  figma: { title: "Figma", note: "Her tangerine-style redraw: rounder, with blush. Big #FF9043, small #FEAC4D." },
} as const;
export type TangiArtName = keyof typeof TANGI_ARTS;

/** Recolour the few tangerine bits drawn outside the art (the recording bars' little one, an app's pointing arm) from
 *  the classic colours to the Figma ones; their dots and shading keep the classic step from the body (OKLCH). */
const INK: Record<string, string> = { "#722F00": "#723E14" };
const BIG: Record<string, string> = {
  ...INK,
  "#FF7C21": "#FF9043",
  "#E9680F": "#EA7C35",
  "#FF9E5B": "#FFAE70",
  "#B84B00": "#BA5E25",
  "#FF974F": "#FFA866",
  "#C54916": "#C75D2E",
  "#A63A0D": "#A94D25",
};
const SMALL: Record<string, string> = { ...INK, "#FE9D41": "#FEAC4D", "#F58F2F": "#F59E3C", "#FFB36B": "#FFC176", "#D26600": "#D37611" };
export const FIGMA = { big: BIG, small: SMALL, ink: INK["#722F00"] };

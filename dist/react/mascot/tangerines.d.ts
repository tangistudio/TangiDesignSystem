/** The two tangerine drawings (TangiLook `art`): the classic ones (art.ts) or Sepideh's Figma redraw, the release look
 *  (artFigma.ts: rounder, tangerine-style bodies with blush, big #FF9043, small #FEAC4D, face #723E14). */
export declare const TANGI_ARTS: {
    readonly classic: {
        readonly title: "Classic";
        readonly note: "Big #FF7C21, small #FE9D41, face #722F00.";
    };
    readonly figma: {
        readonly title: "Figma";
        readonly note: "Her tangerine-style redraw: rounder, with blush. Big #FF9043, small #FEAC4D.";
    };
};
export type TangiArtName = keyof typeof TANGI_ARTS;
export declare const FIGMA: {
    big: Record<string, string>;
    small: Record<string, string>;
    ink: string;
};

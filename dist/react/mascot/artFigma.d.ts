import type { Art } from "./art.js";
export declare const FIG_BIG: Art;
export declare const FIG_SMALL: Art;
/** The small one's face (TangiLook `smallFace`; Nov 15, Sepideh: "I still don't like the smaller one … bring back
 *  how the pupils look … maybe its mouth"). `k` the whole eye, `ps` its pupil, `apart` how much closer the eyes sit
 *  (each), `down` how much lower; `smile` a closed smile like the big one's instead of the open mouth; `mouthDown` how
 *  much lower the mouth sits than in Figma. */
export declare const SMALL_FACES: {
    readonly now: {
        readonly title: "Now";
        readonly note: "As drawn, pupils at 88%, the mouth a little lower.";
        readonly k: 1;
        readonly ps: 0.88;
        readonly apart: 0;
        readonly down: 0;
        readonly smile: false;
        readonly mouthDown: 6;
    };
    readonly biggerPupils: {
        readonly title: "Bigger pupils";
        readonly note: "Like Now, with the pupils at 94%: in between Now (88%) and as drawn.";
        readonly k: 1;
        readonly ps: 0.94;
        readonly apart: 0;
        readonly down: 0;
        readonly smile: false;
        readonly mouthDown: 6;
    };
    readonly smallerEyes: {
        readonly title: "Smaller eyes";
        readonly note: "The eyes 88% with the pupils nearly as drawn, so they look like Figma's.";
        readonly k: 0.88;
        readonly ps: 0.94;
        readonly apart: 0;
        readonly down: 0;
        readonly smile: false;
        readonly mouthDown: 6;
    };
    readonly closer: {
        readonly title: "Closer";
        readonly note: "Smaller eyes a little closer together and lower: a softer, younger face.";
        readonly k: 0.88;
        readonly ps: 0.94;
        readonly apart: 9;
        readonly down: 4;
        readonly smile: false;
        readonly mouthDown: 4;
    };
    readonly smile: {
        readonly title: "Smile";
        readonly note: "Smaller eyes and a closed smile like the big one's.";
        readonly k: 0.88;
        readonly ps: 0.94;
        readonly apart: 0;
        readonly down: 0;
        readonly smile: true;
        readonly mouthDown: 4;
    };
    readonly smallMouth: {
        readonly title: "Small mouth";
        readonly note: "Smaller eyes and the open mouth at 80%.";
        readonly k: 0.88;
        readonly ps: 0.94;
        readonly apart: 0;
        readonly down: 0;
        readonly smile: false;
        readonly mouthDown: 4;
        readonly mouthScale: 0.8;
    };
};
export type SmallFace = keyof typeof SMALL_FACES;
export declare const FIG_FACE: Art;
/** The pair's layout in the same units (TangiPair): whole width, the big one's width, the small one's height and left. */
export declare const FIG_PAIR: {
    w: number;
    bigW: number;
    h: number;
    smallH: number;
    smallW: number;
    smallLeft: number;
};
/** The bodies' shape (TangiLook `shape`; Nov 15, Sepideh: "not as round as today's … what if there was one in between"):
 *  the Figma bodies are wider than today's (width ÷ height: big 1.25, small 1.29; today 1.15). Only the body is
 *  narrowed, around its middle; the face, blush, leaves and stem keep their size. */
export declare const FIG_SHAPES: {
    readonly drawn: {
        readonly title: "As drawn";
        readonly note: "As in Figma: a little wider than today's.";
        readonly big: 1;
        readonly small: 1;
    };
    readonly between: {
        readonly title: "In between";
        readonly note: "Halfway between Figma's and today's roundness.";
        readonly big: 0.961;
        readonly small: 0.949;
    };
    readonly round: {
        readonly title: "Round";
        readonly note: "As round as today's tangerines.";
        readonly big: 0.922;
        readonly small: 0.898;
    };
    readonly tangerine: {
        readonly title: "Tangerine";
        readonly note: "Redrawn: a slightly squashed ball, flatter at the bottom, a dip at the stem.";
        readonly big: 0.96;
        readonly small: 0.947;
    };
};
export type FigShape = keyof typeof FIG_SHAPES;
export declare function figArt(shape: FigShape, face?: SmallFace): {
    big: Art;
    small: Art;
    mic: Art;
    face: Art;
};
/** The pair's layout for a shape: the small one moves left by what both bodies lost, so they overlap as in Figma, and
 *  the width keeps the pair centred. */
export declare function figPair(shape: FigShape): {
    w: number;
    smallLeft: number;
    bigW: number;
    h: number;
    smallH: number;
    smallW: number;
};

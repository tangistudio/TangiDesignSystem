export type Part = {
    ball: string;
    pupil: string;
    c: [number, number];
};
export type Art = {
    viewBox: string;
    w: number;
    h: number;
    ox: number;
    oy: number;
    /** Drawn behind the body / in front of the face (arms, props). */
    back?: string;
    front?: string;
    prop?: string;
    propC?: [number, number];
    body: string;
    leaves: string;
    stem: string;
    brows: string;
    mouth: string;
    eyeA: Part;
    eyeB: Part;
    stemBase: [number, number];
    mouthC: [number, number];
    browsC: [number, number];
    bottom: number;
    cx: number;
};
export declare const BIG: Art;
export declare const SMALL: Art;
/** The big tangerine holding a microphone (from "Big Tangi with microphone.svg"). `prop` is the mic and the hand holding it. */
export declare const BIG_MIC: Art;
/** The small tangerine's face and leaves without its body, so a custom shape can be drawn behind it. */
export declare const FACE: Art;

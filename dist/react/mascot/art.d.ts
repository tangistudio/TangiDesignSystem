export type Part = {
    ball: string;
    pupil: string;
    c: [number, number];
    /** The white's centre and radius and the pupil's (as drawn, before any glance): glances stop before the pupil leaves
     *  the white, keeping a rim. Only the Figma art has it (its pupils nearly fill the whites). */
    fit?: {
        bc: [number, number];
        R: number;
        pc: [number, number];
        r: number;
    };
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
    /** How much the prop follows the voice (1: a held mic; less for one standing on its own). */
    propSway?: number;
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
    /** The smile the mouth was drawn at (the Figma art: 0.45, the resting smile), so at rest it shows at its drawn size. */
    smileRest?: number;
};
export declare const BIG: Art;
export declare const SMALL: Art;
/** The big tangerine holding a microphone (from "Big Tangi with microphone.svg"). `prop` is the mic and the hand holding it. */
export declare const BIG_MIC: Art;
/** The small tangerine's face and leaves without its body, so a custom shape can be drawn behind it. */
export declare const FACE: Art;

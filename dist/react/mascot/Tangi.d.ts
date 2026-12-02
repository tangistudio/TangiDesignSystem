import { type RefObject } from "react";
/** One frame of Tangi's moves. Offsets are in drawing units where Tangi is about 400 tall. */
export type Pose = {
    x?: number;
    y?: number;
    /** Squash and stretch, anchored at Tangi's feet. */
    sx?: number;
    sy?: number;
    rot?: number;
    /** Where the eyes look, -1 to 1. */
    lookX?: number;
    lookY?: number;
    /** 0 open, 1 closed. */
    blink?: number;
    /** The leaf's turn, in degrees. */
    leaf?: number;
    /** Brows up, 0 to 1. */
    brow?: number;
    mouth?: number;
    smile?: number;
};
/** @deprecated Tangi comes at any size now: pass `height`. This was the old fixed size and is still the default. */
export declare const TANGI_SIZE = 120;
/** Moves a drawing of Tangi. Poses are applied directly, so animation loops don't re-render React. */
export type Rig = {
    apply: (p: Pose) => void;
    el: SVGSVGElement | null;
};
/** Tangi's drawing on its own (square, `height` wide, for VoiceBars' little one), moved through the ref. */
export declare const TangiRig: import("react").ForwardRefExoticComponent<{
    height: number;
} & import("react").RefAttributes<Rig>>;
/**
 * Tangi, the mascot: one tangerine. At rest it breathes, blinks and looks straight at you; now and then one small move
 * (a leaf flick, a brow, a tilt, a glance, a nod), never a hop. Its eyes follow the pointer (`followPointer={false}` to
 * stop that). `away` hides it while it's down in the voice bars (see TangiHop); coming back it drops in softly. It's
 * hidden from screen readers and keeps still with reduced motion.
 */
export declare function Tangi({ height, away, followPointer, className }: {
    height?: number;
    away?: boolean;
    followPointer?: boolean;
    className?: string;
}): import("react").JSX.Element;
/** Tangi jumping from `from` (where it sat) down into the voice bars drawn in `to`, when recording starts. It crouches,
 *  rises a little and drops, and on the way down melts into the bars' own little Tangi, landing exactly where that one
 *  sits. `onLanded` fires at touchdown so the bars can come in. Hide the Tangi at `from` meanwhile (`away`). Pass the same
 *  `height` as that Tangi. */
export declare function TangiHop({ from, to, height, onLanded }: {
    from: RefObject<HTMLElement | null>;
    to: RefObject<HTMLElement | null>;
    height?: number;
    onLanded: () => void;
}): import("react").ReactPortal | null;

import { type MutableRefObject, type RefObject } from "react";
/** Where the small tangerine is on screen (client px) and how loud it is, so the big one can look at it. */
export type VoiceLink = {
    x: number;
    y: number;
    level: number;
    ready: boolean;
};
export type VoiceFrame = {
    level: number;
    spectrum: (n: number) => number[];
};
/**
 * Six bars that dance with your voice and, in the middle, a tiny tangerine. It starts next to the big one,
 * hops down into the row, then stretches like a bar while you talk, blinking and glancing around.
 */
/** For small places like a sentence's card (Nov 12): `settled` starts already in the row (no hop in), `short` makes
 *  the row and the bars' tallest shorter, `bars` sets how many (odd; the tangerine is the middle one) and `fill`
 *  spreads them across the whole width, the first and last at its edges. */
export declare function VoiceBars({ getFrame, originRef, link, settled, short, bars: count, fill }: {
    getFrame: () => VoiceFrame;
    originRef: RefObject<HTMLElement | null>;
    link: MutableRefObject<VoiceLink>;
    settled?: boolean;
    short?: boolean;
    bars?: number;
    fill?: boolean;
}): import("react").JSX.Element;

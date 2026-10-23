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
export declare function VoiceBars({ getFrame, originRef, link }: {
    getFrame: () => VoiceFrame;
    originRef: RefObject<HTMLElement | null>;
    link: MutableRefObject<VoiceLink>;
}): import("react").JSX.Element;

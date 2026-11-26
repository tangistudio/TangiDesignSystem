import { type MutableRefObject } from "react";
import { type Veins } from "./Tangi.js";
import type { VoiceLink } from "./VoiceBars.js";
import type { Face } from "./face.js";
import { type TangiLook } from "./TangiLook.js";
export type Scene = "idle" | "watch" | "listen" | "cheer" | "record";
type Props = {
    scene?: Scene;
    /** Pair height in px (the big tangerine's height). */
    height?: number;
    /** "small" or "big" renders just that character. */
    only?: "small" | "big";
    /** 0..1 voice level; read every frame in the "listen" scene. */
    getLevel?: () => number;
    /** The big tangerine is the one with a microphone; its arms stay hidden until the "record" scene. */
    mic?: boolean;
    /** Which tangerine is saying something (idle scene): its mouth moves. */
    speaker?: "big" | "small" | null;
    /** Where the small tangerine is once it has hopped away, so the big one can look at it ("record" scene). */
    link?: MutableRefObject<VoiceLink>;
    /** Idle eyes follow the pointer. */
    followPointer?: boolean;
    className?: string;
    /** A fruit avatar picture to show instead of the tangerines (same moves, picture only). */
    fruit?: string;
    /** Draw the darker line around each body. Off by default: the Tangi look is the "plain notes" one (no outlines, curved leaf veins, peel dots). */
    outline?: boolean;
    /** Defaults to `outline`. */
    leafOutline?: boolean;
    veins?: Veins;
    dots?: boolean;
    /** Which face (FACES); the TangiLookProvider's (or the release look's) when not given. */
    face?: Face;
    /** Any other part of the look (art, shape, smallFace, mic) for this pair, over the TangiLookProvider's. */
    look?: Partial<TangiLook>;
};
/** Where each tangerine sits in the pair, in px for a pair `height` tall: today's drawings (675 × 403 units, the big
 *  one 398 wide, the small one 325 × 325 at 350), or the Figma ones for the chosen shape. Everything that draws the two
 *  separately (a splash, a hover, `only`) uses this, so they match <TangiPair>. `look` as on <TangiPair>. */
export declare function usePairLayout(height: number, look?: Partial<TangiLook>): {
    W: number;
    bigW: number;
    smallH: number;
    smallW: number;
    smallLeft: number;
    smallCx: number;
    smallCy: number;
};
/**
 * The tangerine pair. Scenes:
 * - idle: calm breathing and blinking, with one short eased "moment" at a time (look, nod, lean, hop, leaf flick...)
 * - watch: the small one jumps up and down while the big one watches (loading)
 * - listen: the small one jumps and talks with your voice level, the big one nods along
 * - cheer: both jump for joy
 * - record: the big one pulls out a microphone, glides to the middle and sings along with `getLevel`;
 *   the small one is gone (it hops into the voice bars, see VoiceBars)
 */
export declare function TangiPair({ scene, height, only, getLevel, mic, speaker, link, followPointer, className, fruit, outline, leafOutline, veins, dots, face, look: lookProp }: Props): import("react").JSX.Element;
export {};

import { type Art } from "./art.js";
import { type Veins } from "./look.js";
import { type Face } from "./face.js";
import { type TangiLook } from "./TangiLook.js";
export type { Veins };
export type Pose = {
    /** Offsets in the character's own drawing units (the big tangerine is ~400 tall). */
    x?: number;
    y?: number;
    /** Squash and stretch, anchored at the bottom of the tangerine. */
    sx?: number;
    sy?: number;
    /** Tilt in degrees. */
    rot?: number;
    /** Where the pupils look, -1..1. */
    lookX?: number;
    lookY?: number;
    /** 0 = eyes open, 1 = closed. */
    blink?: number;
    /** 0 = original smile, 1 = mouth wide open. */
    mouth?: number;
    /** 0..1: a wider, happier version of the resting smile. */
    smile?: number;
    /** Leaf sway in degrees. */
    leaf?: number;
    /** Eyebrow lift, 0..1. */
    brow?: number;
    /** Held prop (the microphone): tilt in degrees and lift in drawing units. */
    prop?: number;
    propX?: number;
    propY?: number;
    /** 0..1: how far the arms and the prop have come out from behind the body (art with a prop only). */
    arms?: number;
};
export type Rig = {
    apply: (p: Pose) => void;
    el: SVGSVGElement | null;
};
export type Kind = "big" | "small" | "mic" | "face";
export declare const ART: Record<Kind, Art>;
/** Whether the mic tangerine is drawn from the plain big one (any look other than the original drawing). */
export declare const micOnBig: (look: {
    outline?: boolean;
    leafOutline?: boolean;
    veins?: Veins;
    dots?: boolean;
}) => boolean;
/** `outline: false` drops the darker lines drawn around the body and the whites of the eyes; `leafOutline` (same as
 *  `outline` unless set) does the same for the leaves (the veins stay); `veins` is the line down the middle of each leaf: as drawn
 *  ("straight"), gently bowed ("curved") or gone ("none");
 *  `dots: false` takes the little dots off the peel. */
type Props = {
    kind: Kind;
    height: number;
    className?: string;
    outline?: boolean;
    leafOutline?: boolean;
    veins?: Veins;
    dots?: boolean;
    /** Which face (FACES); the TangiLookProvider's (or the release look's) when not given. */
    face?: Face;
    /** Any other part of the look (art, shape, smallFace, mic) for this one tangerine, over the TangiLookProvider's. */
    look?: Partial<TangiLook>;
};
/** One tangerine. Poses are applied imperatively through the ref so animation loops don't re-render React. */
export declare const Tangi: import("react").ForwardRefExoticComponent<Props & import("react").RefAttributes<Rig>>;

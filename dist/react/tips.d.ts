import type { CSSProperties } from "react";
import { TIP_DOODLES } from "./tipDoodles.js";
import type { WalkthroughTip } from "./pieces.js";
export type TipDoodleName = keyof typeof TIP_DOODLES;
/**
 * A "Before you start" doodle: ink lines with one element in the brand tangerine (like the empty-state doodles).
 * The two parts are separate images that never overlap, so the colour has no dark rim. Set --tg-art-accent to recolour it.
 */
export declare function TipDoodle({ name, size, className, style }: {
    name: TipDoodleName;
    size?: number;
    className?: string;
    style?: CSSProperties;
}): import("react").JSX.Element;
/** Tangi Voice's tips before a first recording, in Sepideh's order (Nov 21). Pass to <Walkthrough tips={RECORD_TIPS} />. */
export declare const RECORD_TIPS: WalkthroughTip[];

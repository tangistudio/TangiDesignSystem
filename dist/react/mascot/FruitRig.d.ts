import type { Rig } from "./Tangi.js";
/**
 * A picture-only stand-in for a tangerine (a fruit avatar): it takes the same poses but only moves the whole body
 * (hop, squash and stretch, tilt). `units` is how tall the matching tangerine drawing is, so poses scale the same.
 */
export declare const FruitRig: import("react").ForwardRefExoticComponent<{
    src: string;
    height: number;
    units: number;
} & import("react").RefAttributes<Rig>>;

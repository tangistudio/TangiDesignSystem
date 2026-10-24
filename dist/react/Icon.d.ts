import { type SVGProps } from "react";
import { type IconData } from "./fill.js";
/** "hover": a line icon that turns solid when its button, link, menu item or tile is hovered, focused or highlighted.
 *  Only icons with a hand-picked fill (fill-overrides.ts) do this; others stay a line. */
export type IconVariant = "stroke" | "filled" | "hover";
export type AnyIconProps = Omit<SVGProps<SVGSVGElement>, "ref" | "fill"> & {
    /** Any icon from the Hugeicons set, e.g. `Mic02Icon` from "@tangi/design/icons". */
    icon: IconData;
    size?: number;
    /** "filled" fills closed shapes and cuts details out of them; icons with nothing to fill get a bolder line instead. */
    variant?: IconVariant;
    strokeWidth?: number;
};
/** Renders any Hugeicons icon the Tangi way: 16 px, 1.8 stroke, round caps, optional filled variant. */
export declare const Icon: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref"> & {
    /** Any icon from the Hugeicons set, e.g. `Mic02Icon` from "@tangi/design/icons". */
    icon: IconData;
    size?: number;
    /** "filled" fills closed shapes and cuts details out of them; icons with nothing to fill get a bolder line instead. */
    variant?: IconVariant;
    strokeWidth?: number;
} & import("react").RefAttributes<SVGSVGElement>>;

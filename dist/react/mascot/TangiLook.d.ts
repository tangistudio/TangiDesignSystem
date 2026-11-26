import { type ReactNode } from "react";
import type { FigShape, SmallFace } from "./artFigma.js";
import type { Face } from "./face.js";
import type { MicLook } from "./micArt.js";
import type { TangiArtName } from "./tangerines.js";
/** How the Tangis are drawn. The defaults are the release look; apps that let people try others (a Design options
 *  panel) wrap themselves in <TangiLookProvider>. `shape` and `smallFace` only apply to the Figma art. */
export type TangiLook = {
    art: TangiArtName;
    shape: FigShape;
    smallFace: SmallFace;
    face: Face;
    mic: MicLook;
};
export declare const TANGI_LOOK: TangiLook;
/** Sets the look for every Tangi inside it; anything left out comes from the provider around it (or the release look). */
export declare function TangiLookProvider({ children, ...look }: Partial<TangiLook> & {
    children?: ReactNode;
}): import("react").JSX.Element;
/** The look in effect here, with `override` (a component's own props) on top. */
export declare function useTangiLook(override?: Partial<TangiLook>): TangiLook;

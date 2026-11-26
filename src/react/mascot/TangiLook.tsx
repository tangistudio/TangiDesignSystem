import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { FigShape, SmallFace } from "./artFigma.js";
import type { Face } from "./face.js";
import type { MicLook } from "./micArt.js";
import type { TangiArtName } from "./tangerines.js";

/** How the Tangis are drawn. The defaults are the release look; apps that let people try others (a Design options
 *  panel) wrap themselves in <TangiLookProvider>. `shape` and `smallFace` only apply to the Figma art. */
export type TangiLook = { art: TangiArtName; shape: FigShape; smallFace: SmallFace; face: Face; mic: MicLook };

export const TANGI_LOOK: TangiLook = { art: "figma", shape: "drawn", smallFace: "biggerPupils", face: "today", mic: "handheld" };

const Ctx = createContext<TangiLook>(TANGI_LOOK);

/** Sets the look for every Tangi inside it; anything left out comes from the provider around it (or the release look). */
export function TangiLookProvider({ children, ...look }: Partial<TangiLook> & { children?: ReactNode }) {
  const outer = useContext(Ctx);
  const { art, shape, smallFace, face, mic } = look;
  const value = useMemo(
    () => ({
      art: art ?? outer.art,
      shape: shape ?? outer.shape,
      smallFace: smallFace ?? outer.smallFace,
      face: face ?? outer.face,
      mic: mic ?? outer.mic,
    }),
    [outer, art, shape, smallFace, face, mic],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** The look in effect here, with `override` (a component's own props) on top. */
export function useTangiLook(override?: Partial<TangiLook>): TangiLook {
  const look = useContext(Ctx);
  if (!override) return look;
  return {
    art: override.art ?? look.art,
    shape: override.shape ?? look.shape,
    smallFace: override.smallFace ?? look.smallFace,
    face: override.face ?? look.face,
    mic: override.mic ?? look.mic,
  };
}

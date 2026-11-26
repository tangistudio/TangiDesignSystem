import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useMemo } from "react";
export const TANGI_LOOK = { art: "figma", shape: "drawn", smallFace: "biggerPupils", face: "today", mic: "handheld" };
const Ctx = createContext(TANGI_LOOK);
/** Sets the look for every Tangi inside it; anything left out comes from the provider around it (or the release look). */
export function TangiLookProvider({ children, ...look }) {
    const outer = useContext(Ctx);
    const { art, shape, smallFace, face, mic } = look;
    const value = useMemo(() => ({
        art: art ?? outer.art,
        shape: shape ?? outer.shape,
        smallFace: smallFace ?? outer.smallFace,
        face: face ?? outer.face,
        mic: mic ?? outer.mic,
    }), [outer, art, shape, smallFace, face, mic]);
    return _jsx(Ctx.Provider, { value: value, children: children });
}
/** The look in effect here, with `override` (a component's own props) on top. */
export function useTangiLook(override) {
    const look = useContext(Ctx);
    if (!override)
        return look;
    return {
        art: override.art ?? look.art,
        shape: override.shape ?? look.shape,
        smallFace: override.smallFace ?? look.smallFace,
        face: override.face ?? look.face,
        mic: override.mic ?? look.mic,
    };
}

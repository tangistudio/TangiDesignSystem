import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createElement, forwardRef, useId } from "react";
import { filledParts } from "./fill.js";
import { enableIconMotion } from "./iconMotion.js";
enableIconMotion();
const draw = (node, i, over = {}) => {
    const [tag, attrs] = node;
    const { key: _key, ...rest } = attrs;
    return createElement(tag, { ...rest, key: i, ...over });
};
/** Renders any Hugeicons icon the Tangi way: 18 px, 1.8 stroke, round caps, optional filled variant. */
/** Icons left at the default size get this class, so CSS can size them by where they sit (18 px in buttons). */
const AUTO = "tg-icon-auto";
export const Icon = forwardRef(function Icon({ icon, size: sizeProp, variant = "stroke", strokeWidth, style, className: cls, ...rest }, ref) {
    const size = sizeProp ?? 18;
    const className = sizeProp === undefined ? (cls ? `${AUTO} ${cls}` : AUTO) : cls;
    const id = useId().replace(/:/g, "");
    const all = variant === "stroke" ? null : filledParts(icon);
    const parts = variant === "hover" && !all?.picked ? null : all;
    const sw = strokeWidth ?? (variant === "filled" && !parts?.fillable && !parts?.plain ? 2.2 : 1.8);
    const line = { stroke: "currentColor", strokeWidth: sw, strokeLinecap: "round", strokeLinejoin: "round" };
    const svgProps = {
        ref,
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        "aria-hidden": rest["aria-label"] ? undefined : true,
        "data-tg-icon": "",
        className,
        ...rest,
        style: { flexShrink: 0, ...style },
    };
    if (!parts?.fillable) {
        return (_jsx("svg", { ...svgProps, children: icon.map((n, i) => draw(n, i, n[1].stroke ? { strokeWidth: sw } : {})) }));
    }
    const maskId = `tg-fill-${id}`;
    const hover = variant === "hover" && parts.picked;
    return (_jsxs("svg", { ...svgProps, children: [_jsx("defs", { children: _jsxs("mask", { id: maskId, maskUnits: "userSpaceOnUse", x: -4, y: -4, width: 32, height: 32, children: [_jsx("rect", { x: -4, y: -4, width: 32, height: 32, fill: "black" }), parts.mask.map(({ node, as }, i) => as === "fill"
                            ? draw(node, i, { fill: "white", stroke: "white", strokeWidth: sw, strokeLinejoin: "round" })
                            : as === "hole"
                                ? draw(node, i, { fill: "black", stroke: "black", strokeWidth: sw, strokeLinejoin: "round" })
                                : as === "knockout"
                                    ? draw(node, i, { fill: "none", stroke: "black", strokeWidth: sw, strokeLinecap: "round", strokeLinejoin: "round" })
                                    : draw(node, i, { fill: as === "dot-in" ? "black" : "white", stroke: "none" }))] }) }), _jsx("rect", { className: hover ? "tg-icon-fill" : undefined, x: -4, y: -4, width: 32, height: 32, fill: "currentColor", mask: `url(#${maskId})` }), hover
                ? hover.nodes.map((n, i) => n[1].stroke === "none" ? null : draw(n, i, { ...line, fill: "none", className: hover.hidden.includes(i) ? "tg-icon-knock" : undefined }))
                : parts.strokes.map((n, i) => draw(n, i, n[1].fill === "currentColor" ? {} : { ...line, fill: "none" }))] }));
});

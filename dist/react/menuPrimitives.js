import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { forwardRef } from "react";
import { cx } from "./components.js";
import { Picked } from "./controls.js";
import { CaretRight } from "./icons.js";
/** Shared menu box. Opening, positioning and keyboard handling belong to its caller. */
export const MenuSurface = forwardRef(function MenuSurface(props, ref) {
    return _jsx("div", { ref: ref, ...props });
});
/** The same focusable row shell for actions and choices. A row with its own button uses a div to avoid nested buttons. */
export const MenuRowSurface = forwardRef(function MenuRowSurface({ asDiv = false, ...rest }, ref) {
    if (asDiv) {
        const { type: _type, ...divRest } = rest;
        return _jsx("div", { ref: ref, ...divRest });
    }
    return _jsx("button", { ref: ref, type: "button", ...rest });
});
/** Shared contents of a row: the two public APIs choose the pieces appropriate to an action or a selection. */
export function MenuRowContent(props) {
    const { children } = props;
    const choice = props.kind === "choice" ? props : undefined;
    const action = props.kind === "action" ? props : undefined;
    const Icon = action?.icon;
    const lines = choice && (choice.meta != null || choice.about != null);
    return (_jsxs(_Fragment, { children: [action ? (Icon ? _jsx(Icon, {}) : _jsx("span", { className: "tg-menu__gap" })) : choice?.media != null && (_jsx("span", { "aria-hidden": true, className: cx("tg-menu__media", choice.avatar && "tg-menu__media--avatar"), children: choice.media })), action?.description ? (_jsxs("span", { className: "tg-menu__label tg-menu__label--two", children: [children, _jsx("span", { className: "tg-menu__description", children: action.description })] })) : lines ? (_jsxs("span", { className: "tg-menu__lines", children: [_jsx("span", { className: "tg-menu__name", children: children }), choice.meta != null && _jsx("span", { className: "tg-menu__meta", children: choice.meta }), choice.about != null && _jsx("span", { className: "tg-menu__about", children: choice.about })] })) : _jsx("span", { className: "tg-menu__label", children: children }), action?.keys && _jsx("span", { className: "tg-menu__keys", children: action.keys }), choice && (choice.end || choice.action != null || choice.selected || choice.caret) && (_jsxs("span", { className: "tg-menu__end", children: [choice.end, choice.action != null && _jsx("span", { className: "tg-menu__action", onClick: (e) => e.stopPropagation(), onKeyDown: (e) => (e.key === "Enter" || e.key === " ") && e.stopPropagation(), children: choice.action }), choice.selected && _jsx(Picked, {}), choice.caret && _jsx(CaretRight, {})] }))] }));
}
/** Both public menu-heading names share this rendering, retaining their existing classes and semantics. */
export function MenuHeading({ children, kind }) {
    return kind === "label"
        ? _jsx("div", { role: "presentation", className: "tg-menu__heading", children: children })
        : _jsx("div", { className: "tg-menu__title", children: children });
}

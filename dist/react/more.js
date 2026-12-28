import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useLayoutEffect, useRef } from "react";
import { BusyRing, cx } from "./components.js";
// ---------- Settings ----------
/** A titled group of settings rows, on one soft card. */
export function SettingsGroup({ title, description, children, className }) {
    return (_jsxs("section", { className: cx("tg-settings", className), children: [(title || description) && (_jsxs("header", { className: "tg-settings__header", children: [title && _jsx("h2", { className: "tg-settings__title", children: title }), description && _jsx("p", { className: "tg-settings__description", children: description })] })), _jsx("div", { className: "tg-settings__card", children: children })] }));
}
/** One setting: a label and a short hint on the left, its control on the right. One sentence of hint, never two.
 *  `stacked` puts a wide control (theme or layout tiles) under the label instead. */
export function SettingsRow({ label, hint, children, htmlFor, stacked = false, className }) {
    return (_jsxs("div", { className: cx("tg-settings__row", stacked && "tg-settings__row--stacked", className), children: [_jsxs("div", { className: "tg-settings__text", children: [htmlFor ? (_jsx("label", { htmlFor: htmlFor, className: "tg-settings__label", children: label })) : (_jsx("div", { className: "tg-settings__label", children: label })), hint && _jsx("div", { className: "tg-settings__hint", children: hint })] }), children && _jsx("div", { className: "tg-settings__control", children: children })] }));
}
// ---------- Growing text box ----------
/** A text box that grows with its words, from `minRows` up to `maxRows`, then scrolls. */
export const GrowTextarea = forwardRef(function GrowTextarea({ minRows = 2, maxRows = 12, className, style, value, ...rest }, ref) {
    const own = useRef(null);
    useLayoutEffect(() => {
        const el = own.current;
        if (!el)
            return;
        const cs = getComputedStyle(el);
        const line = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5;
        const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
        el.style.height = "auto";
        const want = Math.min(Math.max(el.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth), line * minRows + pad), line * maxRows + pad);
        el.style.height = `${want}px`;
        el.style.overflowY = el.scrollHeight + pad > line * maxRows + pad ? "auto" : "hidden";
    }, [value, minRows, maxRows]);
    return (_jsx("textarea", { ref: (el) => {
            own.current = el;
            if (typeof ref === "function")
                ref(el);
            else if (ref)
                ref.current = el;
        }, rows: minRows, value: value, className: cx("tg-input tg-grow", className), style: style, ...rest }));
});
// ---------- Loading ----------
/** @deprecated Use BusyRing with nearby status words. Kept for compatibility; it fills and never spins. */
export function Spinner({ size = 18, label, className }) {
    return _jsx("span", { role: label ? "status" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, className: className, style: { display: "inline-flex" }, children: _jsx(BusyRing, { size: size }) });
}

import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId, useLayoutEffect, useRef } from "react";
import { cx } from "./components.js";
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
const rovingKeys = (e, items, current, pick, vertical = false) => {
    const i = items.indexOf(current);
    const next = vertical ? "ArrowDown" : "ArrowRight";
    const prev = vertical ? "ArrowUp" : "ArrowLeft";
    const to = e.key === next ? i + 1 : e.key === prev ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : null;
    if (to === null)
        return;
    e.preventDefault();
    const v = items[(to + items.length) % items.length];
    pick(v);
    requestAnimationFrame(() => e.currentTarget.querySelector('[aria-selected="true"], [aria-checked="true"]')?.focus());
};
/**
 * Tabs with panels: switch between views of one place (Log | Network). `line` is an underline (dense panels);
 * `pill` sits on the control fill. For switching how the same content is shown, use Segmented.
 */
export function Tabs({ tabs, value, onChange, label, variant = "line", actions, children, className, }) {
    const id = useId();
    return (_jsxs("div", { className: cx("tg-tabs", className), "data-variant": variant, children: [_jsxs("div", { className: "tg-tabs__bar", children: [_jsx("div", { role: "tablist", "aria-label": label, className: "tg-tabs__list", onKeyDown: (e) => rovingKeys(e, tabs.map((t) => t.value), value, onChange), children: tabs.map(({ value: v, label: l, icon: I, count }) => (_jsxs("button", { type: "button", role: "tab", id: `${id}-${v}`, "aria-selected": v === value, "aria-controls": `${id}-panel`, tabIndex: v === value ? 0 : -1, className: "tg-tabs__tab", onClick: () => onChange(v), children: [I && _jsx(I, {}), l, count !== undefined && _jsx("span", { className: "tg-tabs__count", children: count })] }, v))) }), actions && _jsx("div", { className: "tg-tabs__actions", children: actions })] }), children !== undefined && (_jsx("div", { role: "tabpanel", id: `${id}-panel`, "aria-labelledby": `${id}-${value}`, className: "tg-tabs__panel", children: children }))] }));
}
/** One of a few, all visible at once (2 to 5 choices, often with a hint each). For longer lists use Picker. */
export function RadioGroup({ options, value, onChange, label, className, }) {
    const enabled = options.filter((o) => !o.disabled).map((o) => o.value);
    return (_jsx("div", { role: "radiogroup", "aria-label": label, className: cx("tg-radios", className), onKeyDown: (e) => rovingKeys(e, enabled, value, onChange, true), children: options.map((o) => (_jsxs("button", { type: "button", role: "radio", "aria-checked": o.value === value, disabled: o.disabled, tabIndex: o.value === value ? 0 : -1, className: "tg-radio", onClick: () => onChange(o.value), children: [_jsx("span", { className: "tg-radio__dot", "aria-hidden": "true" }), _jsxs("span", { className: "tg-radio__text", children: [_jsx("span", { className: "tg-radio__label", children: o.label }), o.hint && _jsx("span", { className: "tg-radio__hint", children: o.hint })] })] }, o.value))) }));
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
/** A small turning ring for "working on it" inside buttons and rows. Pair it with words ("Saving…"). */
export function Spinner({ size = 18, label, className }) {
    return _jsx("span", { role: label ? "status" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, className: cx("tg-spinner", className), style: { width: size, height: size } });
}
/** @deprecated Not used by any Tangi app (Dec 5): off the showcase until one needs it.
 *  A placeholder shape while something loads: a soft block that gently breathes. Match the real layout's sizes. */
export function Skeleton({ width = "100%", height = 14, round, className, style }) {
    return _jsx("span", { "aria-hidden": "true", className: cx("tg-skeleton", className), style: { width, height, borderRadius: round ? "50%" : undefined, ...style } });
}

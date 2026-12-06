import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createPortal } from "react-dom";
import { forwardRef, useEffect, useId, useRef, useState, } from "react";
import { cx, Button } from "./components.js";
import { Check, MagnifyingGlass, X } from "./icons.js";
import { pushEscape } from "./escape.js";
const toneVars = (tone) => tone ? { "--tg-hue": `var(--tangi-${tone}-500)`, "--tg-hue-dark": `var(--tangi-${tone}-300)` } : undefined;
export const Checkbox = forwardRef(function Checkbox({ className, ...rest }, ref) {
    return _jsx("input", { ref: ref, type: "checkbox", className: cx("tg-checkbox", className), ...rest });
});
/**
 * A choice inside a dialog or panel (replaces a bare checkbox there): a soft card you click anywhere on, with a tick box
 * in the accent colour, a title and an optional quieter line. Checked, it takes the selected tint.
 * Put numbers like sizes in `hint`, not the title, so the title never wraps.
 */
export function OptionCheck({ checked, onChange, title, hint, className, ...rest }) {
    return (_jsxs("button", { type: "button", role: "checkbox", "aria-checked": checked, className: cx("tg-option-check", className), onClick: () => onChange(!checked), ...rest, children: [_jsx("span", { className: "tg-option-check__box", "aria-hidden": "true", children: checked && _jsx(Check, { size: 12, weight: "bold" }) }), _jsxs("span", { className: "tg-option-check__text", children: [_jsx("span", { className: "tg-option-check__title", children: title }), hint && _jsx("span", { className: "tg-option-check__hint", children: hint })] })] }));
}
export const Switch = forwardRef(function Switch({ className, ...rest }, ref) {
    return _jsx("input", { ref: ref, type: "checkbox", role: "switch", className: cx("tg-switch", className), ...rest });
});
/** Small label for dates, tags and statuses. `variant="accent"` for "Today"-style highlights, `tone` for a palette colour. */
export function Chip({ icon: I, tone, variant = "neutral", className, style, children, ...rest }) {
    return (_jsxs("span", { className: cx("tg-chip", variant !== "neutral" && `tg-chip--${variant}`, className), "data-tone": tone, style: { ...toneVars(tone), ...style }, ...rest, children: [I && _jsx(I, { size: 12 }), children] }));
}
/** @deprecated Use `Chip`: the same grey pill. No app uses this one. */
export function Count({ className, ...rest }) {
    return _jsx("span", { className: cx("tg-count", className), ...rest });
}
/** A language's flag, then words, on one line: a voice's second line (decided Dec 5). In a menu: the flag, how it sounds,
 *  an accent's city ("🇨🇳 Young and natural · Beijing"). In a list of voices: the flag, the voice type and the city
 *  ("🇨🇳 Male · Beijing"). Pass the 18 px Tangi Flag with its pale outline as `flag`; with no flag, write the language's
 *  name in the words instead. */
export function FlagLine({ flag, children, className }) {
    return (_jsxs("span", { className: cx("tg-flag-line", className), children: [flag && _jsx("span", { className: "tg-flag-line__flag", children: flag }), children != null && children !== "" && _jsx("span", { className: "tg-flag-line__words", children: children })] }));
}
/** A status dot. `busy`: something is working right now (the voice engine waking up, speaking, learning): a soft halo in
 *  the dot's colour swells and settles behind it (decided Dec 5). */
export function Dot({ tone, color, busy, className, style }) {
    return _jsx("span", { "aria-hidden": true, "data-busy": busy || undefined, className: cx("tg-dot", className), style: { "--tg-dot": color ?? (tone ? `var(--tangi-${tone})` : undefined), ...style } });
}
/** A few views of the same content (By project / By day / Board). */
/** `showLabel` puts the label beside the control on one line ("Corners  0 4 8 16"), for a row of settings. */
export function Segmented({ options, value, onChange, label, showLabel = false, className }) {
    const group = (_jsx("div", { role: "group", "aria-label": label, className: cx("tg-segmented", !showLabel && className), children: options.map(({ value: v, label: l, icon: I, count, tip }) => (_jsxs("button", { type: "button", className: "tg-segmented__option", "aria-pressed": v === value, title: tip, onClick: () => onChange(v), children: [I && _jsx(I, {}), l, count != null && _jsx("span", { className: "tg-tabs__count", children: count })] }, v))) }));
    if (!showLabel)
        return group;
    return (_jsxs("div", { className: cx("tg-labelled", className), children: [_jsx("span", { className: "tg-labelled__label", "aria-hidden": true, children: label }), group] }));
}
/** The browser's own select, styled. Prefer `Picker` for choosing one of many; keep `Select` for long native lists
 *  inside forms where the system menu helps (countries, time zones). */
/** The browser's own dropdown, which opens the computer's menu over the field. For a choice in a form use
 *  `Picker variant="field"` inside `Field`; keep `Select inline` only where it already is. */
export const Select = forwardRef(function Select({ inline, className, ...rest }, ref) {
    return _jsx("select", { ref: ref, className: cx("tg-select", inline && "tg-select--inline", className), ...rest });
});
export const Input = forwardRef(function Input({ className, ...rest }, ref) {
    return _jsx("input", { ref: ref, className: cx("tg-input", className), ...rest });
});
export const Textarea = forwardRef(function Textarea({ className, ...rest }, ref) {
    return _jsx("textarea", { ref: ref, className: cx("tg-input", className), ...rest });
});
/** Label + control + hint or error. The control gets the label's id automatically when it's the only child. */
export function Field({ label, optional, hint, error, children, className }) {
    const id = useId();
    return (_jsxs("div", { className: cx("tg-field", className), "data-invalid": error ? true : undefined, children: [_jsxs("label", { className: "tg-field__label", htmlFor: id, children: [label, optional && _jsx("span", { className: "tg-field__optional", children: "(optional)" })] }), _jsx(FieldControl, { id: id, children: children }), error ? _jsx("span", { className: "tg-field__error", children: error }) : hint && _jsx("span", { className: "tg-field__hint", children: hint })] }));
}
function FieldControl({ id, children }) {
    const ref = useRef(null);
    useEffect(() => {
        const control = ref.current?.querySelector("input, select, textarea, button");
        if (control && !control.id)
            control.id = id;
    }, [id]);
    return (_jsx("div", { ref: ref, style: { display: "contents" }, children: children }));
}
/** A search box. While it has text, a × clears it in one click (and Escape does too); the field keeps focus. */
export const SearchField = forwardRef(function SearchField({ className, placeholder = "Find…", onClear, onKeyDown, ...rest }, ref) {
    const inner = useRef(null);
    const [filled, setFilled] = useState(() => String(rest.value ?? rest.defaultValue ?? "") !== "");
    const has = rest.value !== undefined ? String(rest.value) !== "" : filled;
    const clear = () => {
        const el = inner.current;
        if (!el)
            return;
        // Set the value the way typing does, so a controlled field's onChange runs too.
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, "");
        el.dispatchEvent(new Event("input", { bubbles: true }));
        setFilled(false);
        onClear?.();
        el.focus();
    };
    return (_jsxs("span", { className: cx("tg-search", has && "tg-search--filled", className), children: [_jsx(MagnifyingGlass, {}), _jsx("input", { ref: (el) => {
                    inner.current = el;
                    if (typeof ref === "function")
                        ref(el);
                    else if (ref)
                        ref.current = el;
                }, type: "search", placeholder: placeholder, "aria-label": rest["aria-label"] ?? placeholder, ...rest, onInput: (e) => (setFilled(e.currentTarget.value !== ""), rest.onInput?.(e)), onKeyDown: (e) => {
                    if (e.key === "Escape" && e.currentTarget.value)
                        (e.preventDefault(), clear());
                    onKeyDown?.(e);
                } }), has && (_jsx("button", { type: "button", className: "tg-search__clear", "aria-label": "Clear", title: "Clear", onClick: clear, children: _jsx(X, { size: 14 }) }))] }));
});
/** A bar that fills up, always with one line of words under it (decided Dec 5): the percent by default, or `text`
 *  ("About 2 min left", "Sentence 1 of 2 · About 10 seconds left"), about 12 px from the bar to the letters.
 *  `text={null}` drops the words, only where they're shown somewhere else nearby. Centre the bar and its line together
 *  on what sits beside them (a Play button). `size="lg"` is an 8 px bar (6 px by default). `glide={false}` drops the
 *  fill's easing, for a value that already moves every frame. */
export function Progress({ value, max = 1, tone, label, text, status, size, glide = true, className }) {
    const pct = Math.max(0, Math.min(100, (value / max) * 100));
    const given = status ?? text;
    const words = given === undefined ? `${Math.round(pct)}%` : given;
    const bar = (_jsx("div", { role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": max, "aria-valuenow": value, "aria-valuetext": typeof words === "string" ? words : undefined, "data-size": size, "data-glide": glide ? undefined : "off", className: cx("tg-progress", words === null && className), children: _jsx("span", { style: { width: `${pct}%`, ...(tone && { "--tg-progress": `var(--tangi-${tone})` }) } }) }));
    if (words === null)
        return bar;
    return (_jsxs("div", { className: cx("tg-progress-stack", className), children: [bar, _jsx("p", { className: "tg-progress-stack__text", children: words })] }));
}
/** A long wait where one thing is being made (a voice): the 8 px bar with a tangerine leaf riding its tip and two small
 *  stars twinkling beside it, then a line with where it's at on the left and the percentage on the right (decided
 *  Dec 5, from Tangi Voice). Still with reduced motion. */
export function LeafProgress({ value, max = 1, label, status, className }) {
    const pct = Math.max(0, Math.min(100, (value / max) * 100));
    return (_jsxs("div", { role: "group", "aria-label": label, className: cx("tg-leaf-progress", className), children: [_jsxs("div", { className: "tg-leaf-progress__bar", children: [_jsx(Progress, { value: value, max: max, label: label, text: null, size: "lg" }), _jsxs("span", { "aria-hidden": true, className: "tg-leaf-progress__tip", style: { left: `${pct}%` }, children: [_jsxs("svg", { viewBox: "0 0 20 14", width: 22, height: 15.4, className: "tg-leaf-progress__leaf", children: [_jsx("path", { d: "M1 12 C3 4 10 0 19 2 C16 10 9 14 1 12 Z", fill: "var(--tangi-leaf)" }), _jsx("path", { d: "M2 11.5 C7 8 12 5 17 3", stroke: "var(--tangi-leaf-dark)", strokeWidth: "1.1", fill: "none", strokeLinecap: "round" })] }), [
                                { size: 10, x: 20, y: -27, delay: "0s" },
                                { size: 8, x: 25, y: -15, delay: "1.35s" },
                            ].map((st, i) => (_jsx("svg", { viewBox: "0 0 10 10", width: st.size, height: st.size, className: "tg-leaf-progress__star", style: { left: st.x, top: st.y, animationDelay: st.delay }, children: _jsx("path", { d: "M5 0 C5.6 3.6 6.4 4.4 10 5 C6.4 5.6 5.6 6.4 5 10 C4.4 6.4 3.6 5.6 0 5 C3.6 4.4 4.4 3.6 5 0 Z", fill: "currentColor" }) }, i)))] })] }), _jsxs("div", { className: "tg-leaf-progress__row", children: [_jsx("span", { children: status }), _jsxs("span", { className: "tg-leaf-progress__pct", children: [Math.round(pct), "%"] })] })] }));
}
/** A week (or any run) of days to pick from, e.g. the planner's week strip. */
export function DayPicker({ days, value, onChange, today = new Date(), locale, className, }) {
    const same = (a, b) => !!a && !!b && a.toDateString() === b.toDateString();
    const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" });
    return (_jsx("div", { role: "group", "aria-label": "Days", className: cx("tg-days", className), children: days.map(({ date, dots = 0, caption }) => (_jsxs("button", { type: "button", className: "tg-day", "aria-pressed": same(date, value), "aria-current": same(date, today) ? "date" : undefined, onClick: () => onChange?.(date), children: [_jsx("span", { className: "tg-day__weekday", children: weekday.format(date) }), _jsx("span", { className: "tg-day__date", children: date.getDate() }), _jsx("span", { className: "tg-day__dots", "aria-hidden": true, children: Array.from({ length: Math.min(dots, 4) }, (_, i) => (_jsx("span", {}, i))) }), caption && _jsx("span", { className: "tg-day__caption", children: caption })] }, date.toDateString()))) }));
}
/** @deprecated Not used by any Tangi app (Dec 5): off the showcase until one needs it. */
export function List({ className, ...rest }) {
    return _jsx("div", { role: "list", className: cx("tg-list", className), ...rest });
}
/** @deprecated Not used by any Tangi app (Dec 5): off the showcase until one needs it.
 *  A row in a list: optional leading control, the label, and trailing meta (chips, dates, actions). */
export function ListRow({ leading, children, meta, done, className, ...rest }) {
    return (_jsxs("div", { role: "listitem", className: cx("tg-row", className), "data-done": done || undefined, ...rest, children: [leading, _jsx("span", { className: "tg-row__label", children: children }), meta && _jsx("span", { className: "tg-row__meta", children: meta })] }));
}
export function Board({ className, ...rest }) {
    return _jsx("div", { className: cx("tg-board", className), ...rest });
}
export function BoardColumn({ title, count, children, empty = "Nothing here yet.", className }) {
    const has = Array.isArray(children) ? children.some(Boolean) : !!children;
    return (_jsxs("section", { className: cx("tg-board__column", className), children: [_jsxs("header", { className: "tg-board__header", children: [_jsx("span", { children: title }), count !== undefined && _jsx(Count, { children: count })] }), has ? children : _jsx("div", { className: "tg-board__empty", children: empty })] }));
}
export function BoardCard({ dragging, className, ...rest }) {
    return _jsx("div", { className: cx("tg-board__card", className), "data-dragging": dragging || undefined, ...rest });
}
/** Modal dialog: backdrop, Escape and backdrop-click to close, focus moves in and returns. `eyebrow` is the small label above the title. */
export function Dialog({ open, onClose, eyebrow, title, children, footer, width = 520, }) {
    const panel = useRef(null);
    const titleId = useId();
    const closeRef = useRef(onClose);
    closeRef.current = onClose;
    useEffect(() => {
        if (!open)
            return;
        const before = document.activeElement;
        panel.current?.querySelector("input, select, textarea, button:not([data-close])")?.focus();
        const unEsc = pushEscape(() => closeRef.current());
        return () => {
            unEsc();
            before?.focus?.();
        };
    }, [open]);
    if (!open)
        return null;
    // Rendered into <body> so a scrolling or rounded parent can't clip the dimmed backdrop.
    return createPortal(_jsx("div", { className: "tg-backdrop", onMouseDown: (e) => e.target === e.currentTarget && onClose(), children: _jsxs("div", { ref: panel, role: "dialog", "aria-modal": "true", "aria-labelledby": titleId, className: "tg-dialog tg-dialog--animate", style: { maxWidth: width }, children: [_jsxs("div", { className: "tg-dialog__header", children: [_jsxs("div", { children: [eyebrow && _jsx("div", { className: "tg-label", children: eyebrow }), _jsx("h2", { id: titleId, className: "tg-section-title", style: { fontSize: "var(--tangi-text-2xl)" }, children: title })] }), _jsx(Button, { size: "icon", variant: "ghost", "aria-label": "Close", "data-close": true, onClick: onClose, children: _jsx(X, {}) })] }), children, footer && _jsx("div", { className: "tg-dialog__footer", children: footer })] }) }), document.body);
}
/** The picked row's mark: a little orange dot with a white tick. */
/** `empty`: the same circle with no tick, for a row that can be ticked but isn't (pick-several lists). */
export function Picked({ className, empty }) {
    return (_jsx("span", { "aria-hidden": true, className: cx("tg-picked", empty && "tg-picked--empty", className), children: !empty && _jsx(Check, { size: 12, weight: "bold" }) }));
}
/** A row you pick from (voice lists, menus, history). Hover is a light tint, selected a stronger one plus the Picked mark. */
export const Option = forwardRef(function Option({ selected, leading, children, className, ...rest }, ref) {
    return (_jsxs("button", { ref: ref, type: "button", "aria-pressed": !!selected, className: cx("tg-option", className), ...rest, children: [leading, _jsx("span", { className: "tg-option__label", children: children }), selected && _jsx(Picked, {})] }));
});

import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button, cx } from "./components.js";
import { useAnchoredMenu, withTip } from "./anchor.js";
import { Picked } from "./controls.js";
import { CaretDown } from "./icons.js";
import { scriptProps } from "./catalog.js";
const MAX_MENU = 460;
/** A Picker's trigger on its own, for pickers that draw their own menu (LanguagePicker, QualityPicker): the pill (or the
 *  full-width `field`) with an optional quieter `prefix` ("Quality"), the value and a caret that turns over while open.
 *  `caret={false}` drops the caret, for a chip that opens a popover rather than a list ("Speed 1.00×"). */
export const PickerTrigger = forwardRef(function PickerTrigger({ variant = "secondary", size = "lg", prefix, leading, open, value, caret = true, className, children, ...rest }, ref) {
    const inside = (_jsxs(_Fragment, { children: [leading, prefix != null && _jsx("span", { className: "tg-picker__prefix", children: prefix }), _jsx("span", { className: "tg-picker__value", ...(typeof value === "string" ? scriptProps(value) : {}), children: value }), children, caret && _jsx(CaretDown, { className: "tg-picker__caret", "data-open": open || undefined })] }));
    if (variant === "field")
        return (_jsx("button", { ref: ref, type: "button", "data-size": size === "sm" ? "sm" : undefined, className: cx("tg-picker tg-picker--field", className), ...rest, children: inside }));
    return (_jsx(Button, { ref: ref, variant: variant, size: size === "sm" ? "sm" : "lg", className: cx("tg-picker", prefix != null && "tg-picker--prefix", className), ...rest, children: inside }));
});
/** "Headings, Labels +2": the first two picks, then how many more; `none` when nothing is picked. */
export function pickSummary(labels, none = "None") {
    if (!labels.length)
        return none;
    return labels.slice(0, 2).join(", ") + (labels.length > 2 ? ` +${labels.length - 2}` : "");
}
export function Picker(props) {
    const { options, label, align = "end", variant = "secondary", className, menuWidth, footer, title, groups, size = "lg", leading, prefix, tooltip, disabled, disabledReason, peek, } = props;
    const picked = props.multiple ? props.value : [props.value];
    const isPicked = (v) => picked.includes(v);
    const toggle = (v) => props.multiple ? props.onChange(isPicked(v) ? props.value.filter((x) => x !== v) : [...props.value, v]) : props.onChange(v);
    const [open, setOpen] = useState(false);
    const trigger = useRef(null);
    const menu = useRef(null);
    const listId = useId();
    const all = groups ? groups.flatMap((g) => g.options) : options;
    const anyIcon = all.some((o) => o.icon && !o.avatar);
    const current = props.multiple ? undefined : (all.find((o) => o.value === props.value) ?? all[0]);
    const shown = props.multiple ? (props.summary ?? pickSummary(all.filter((o) => isPicked(o.value)).map((o) => o.label), props.none)) : current?.label;
    const [unfolded, setUnfolded] = useState(new Set());
    const isOpen = (i, g) => !g.foldable || (g.open ?? unfolded.has(i)) || g.options.some((o) => isPicked(o.value));
    const fold = (i, g) => {
        const next = !isOpen(i, g);
        g.onOpenChange?.(next);
        setUnfolded((u) => new Set(next ? [...u, i] : [...u].filter((x) => x !== i)));
    };
    const picture = (a) => (typeof a === "string" ? _jsx("img", { src: a, alt: "" }) : a);
    const close = (refocus = true) => {
        setOpen(false);
        if (refocus)
            trigger.current?.focus();
    };
    const field = variant === "field";
    // Open on the side with room; if neither fits, the roomier side, and the rows scroll so the footer stays in view.
    const style = useAnchoredMenu({
        open,
        anchor: () => trigger.current,
        menu,
        width: field ? "trigger" : menuWidth,
        align: field ? "start" : align,
        max: MAX_MENU,
        onClose: close,
        onOpen: () => (menu.current?.querySelector('[aria-selected="true"]') ?? menu.current?.querySelector('[role="option"]'))?.focus(),
    });
    const move = (e) => {
        const rows = [...(menu.current?.querySelectorAll('[role="option"]') ?? [])];
        const i = rows.indexOf(document.activeElement);
        const to = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 : null;
        if (to === null)
            return;
        e.preventDefault();
        rows[(to + rows.length) % rows.length]?.focus();
    };
    return (_jsxs(_Fragment, { children: [withTip(_jsx(PickerTrigger, { ref: trigger, variant: variant, size: size, prefix: prefix, open: open, disabled: disabled, className: cx(peek && !!current?.avatar && "tg-picker--peek", className), "aria-label": `${label}: ${typeof shown === "string" ? shown : ""}`, "aria-haspopup": "listbox", "aria-expanded": open, "aria-controls": open ? listId : undefined, onClick: () => setOpen((o) => !o), onKeyDown: (e) => (e.key === "ArrowDown" || e.key === "ArrowUp") && (e.preventDefault(), setOpen(true)), leading: leading ??
                    (peek && current?.avatar ? (_jsx("span", { className: "tg-picker__peek", "aria-hidden": true, children: typeof current.avatar === "string" ? _jsx("img", { className: "tg-picker__avatar", src: current.avatar, alt: "" }) : current.avatar })) : current?.avatar ? (typeof current.avatar === "string" ? (_jsx("img", { className: "tg-picker__avatar", src: current.avatar, alt: "" })) : (_jsx("span", { className: "tg-picker__avatar tg-picker__avatar--node", children: current.avatar }))) : (current?.icon)), value: shown }), disabled && disabledReason ? disabledReason : tooltip, field), open &&
                createPortal(_jsxs("div", { ref: menu, className: "tg-popover tg-picker__menu", "data-size": size === "sm" ? "sm" : undefined, style: style, onKeyDown: move, children: [title && _jsx("div", { className: "tg-menu__title", children: title }), _jsx("div", { className: "tg-picker__scroll", children: (groups ?? [{ title: null, options }]).map((g, gi) => (_jsxs("div", { className: "tg-picker__group", "data-untitled": !g.title || undefined, children: [g.title &&
                                        (g.foldable ? (_jsxs("button", { type: "button", className: "tg-menu__title tg-picker__fold", "aria-expanded": isOpen(gi, g), onClick: () => fold(gi, g), children: [_jsxs("span", { children: [g.title, " ", !isOpen(gi, g) && _jsxs("span", { className: "tg-picker__count", children: ["\u00B7 ", g.options.length] })] }), _jsx(CaretDown, { className: "tg-picker__caret", "data-open": isOpen(gi, g) || undefined })] })) : (_jsx("div", { className: "tg-menu__title", children: g.title }))), isOpen(gi, g) && (_jsx("div", { id: gi === 0 ? listId : undefined, role: "listbox", "aria-multiselectable": props.multiple || undefined, "aria-label": typeof g.title === "string" ? g.title : label, className: "tg-picker__list", children: g.options.map((o) => {
                                            const on = isPicked(o.value);
                                            return (_jsxs("button", { type: "button", role: "option", "aria-selected": on, "aria-disabled": o.disabled || undefined, title: o.disabled ? o.disabledReason : undefined, className: "tg-option tg-picker__option", "data-two": o.description ? "" : undefined, onClick: () => {
                                                    if (o.disabled)
                                                        return;
                                                    toggle(o.value);
                                                    if (!props.multiple)
                                                        close();
                                                }, children: [props.multiple && _jsx(Picked, { empty: !on }), o.avatar ? (_jsx("span", { className: cx("tg-menu__media tg-menu__media--avatar", typeof o.avatar !== "string" && "tg-menu__media--node"), children: picture(o.avatar) })) : (
                                                    // A row without an icon keeps an empty icon box when others have one, so every label lines up.
                                                    (o.icon || anyIcon) && _jsx("span", { className: "tg-menu__media", children: o.icon })), o.description ? (_jsxs("span", { className: "tg-option__label tg-menu__label--two", children: [_jsx("span", { ...scriptProps(o.label), children: o.label }), _jsx("span", { className: "tg-menu__description", children: o.description })] })) : (_jsx("span", { className: "tg-option__label", ...scriptProps(o.label), children: o.label })), o.trailing ?? (on && !props.multiple && _jsx(Picked, {}))] }, o.value));
                                        }) }))] }, gi))) }), footer && _jsx("div", { className: "tg-picker__footer", children: footer(() => close()) })] }), document.body)] }));
}

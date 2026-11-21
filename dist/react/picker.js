import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button, cx } from "./components.js";
import { Picked } from "./controls.js";
import { CaretDown } from "./icons.js";
import { scriptProps } from "./catalog.js";
const GAP = 8;
const EDGE = 16; // Same as menus (overlay.tsx): 16 px from the window edges.
const MAX_MENU = 460;
/**
 * Choosing one of many: a gray pill with the current choice and a ⌄ that opens a menu of rows (hover `app-hover`, the
 * pick `app-selected` plus <Picked />). Use it instead of the browser's own select. Picking closes it; Esc or a click
 * outside closes it too; arrow keys, Home and End move between rows.
 */
export function Picker({ value, options, onChange, label, align = "end", variant = "secondary", className, menuWidth = 256, footer, title, groups, size = "lg", leading, disabled, disabledReason, }) {
    const [open, setOpen] = useState(false);
    const trigger = useRef(null);
    const menu = useRef(null);
    // Hidden at its final width while it's measured, so placing it uses the real size (not the whole window).
    const hidden = { position: "fixed", left: 0, top: 0, width: menuWidth, visibility: "hidden" };
    const [style, setStyle] = useState(hidden);
    const listId = useId();
    const all = groups ? groups.flatMap((g) => g.options) : options;
    const current = all.find((o) => o.value === value) ?? all[0];
    const [unfolded, setUnfolded] = useState(new Set());
    const isOpen = (i, g) => !g.foldable || (g.open ?? unfolded.has(i)) || g.options.some((o) => o.value === value);
    const fold = (i, g) => {
        const next = !isOpen(i, g);
        g.onOpenChange?.(next);
        setUnfolded((u) => new Set(next ? [...u, i] : [...u].filter((x) => x !== i)));
    };
    const picture = (a) => (typeof a === "string" ? _jsx("img", { src: a, alt: "" }) : a);
    const close = (refocus = true) => {
        setOpen(false);
        setStyle(hidden);
        if (refocus)
            trigger.current?.focus();
    };
    useLayoutEffect(() => {
        if (!open || !trigger.current || !menu.current)
            return;
        const t = trigger.current.getBoundingClientRect();
        const { width, height } = menu.current.getBoundingClientRect();
        // Open on the side with room; if neither fits, the roomier side, and the rows scroll so the footer stays in view.
        const roomBelow = innerHeight - EDGE - (t.bottom + GAP);
        const roomAbove = t.top - GAP - EDGE;
        const below = height <= roomBelow || roomBelow >= roomAbove;
        const maxHeight = Math.min(MAX_MENU, below ? roomBelow : roomAbove);
        const h = Math.min(height, maxHeight);
        const x = align === "end" ? t.right - width : t.left;
        setStyle({
            position: "fixed",
            left: Math.min(Math.max(x, EDGE), innerWidth - width - EDGE),
            top: below ? t.bottom + GAP : t.top - GAP - h,
            width: menuWidth,
            maxHeight,
        });
    }, [open, align, menuWidth]);
    useEffect(() => {
        if (!open)
            return;
        menu.current?.querySelector('[aria-selected="true"]')?.focus() ?? menu.current?.querySelector('[role="option"]')?.focus();
        const away = (e) => {
            const n = e.target;
            if (!menu.current?.contains(n) && !trigger.current?.contains(n))
                close(false);
        };
        const key = (e) => e.key === "Escape" && (e.preventDefault(), close());
        const shut = () => close(false);
        document.addEventListener("pointerdown", away, true);
        window.addEventListener("keydown", key);
        window.addEventListener("resize", shut);
        return () => {
            document.removeEventListener("pointerdown", away, true);
            window.removeEventListener("keydown", key);
            window.removeEventListener("resize", shut);
        };
    }, [open]);
    const move = (e) => {
        const rows = [...(menu.current?.querySelectorAll('[role="option"]') ?? [])];
        const i = rows.indexOf(document.activeElement);
        const to = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 : null;
        if (to === null)
            return;
        e.preventDefault();
        rows[(to + rows.length) % rows.length]?.focus();
    };
    return (_jsxs(_Fragment, { children: [_jsxs(Button, { ref: trigger, variant: variant, size: size === "sm" ? "sm" : "lg", disabled: disabled, title: disabled ? disabledReason : undefined, className: cx("tg-picker", className), "aria-label": `${label}: ${current?.label ?? ""}`, "aria-haspopup": "listbox", "aria-expanded": open, "aria-controls": open ? listId : undefined, onClick: () => (setStyle(hidden), setOpen((o) => !o)), onKeyDown: (e) => (e.key === "ArrowDown" || e.key === "ArrowUp") && (e.preventDefault(), setOpen(true)), children: [leading ?? (current?.avatar ? typeof current.avatar === "string" ? _jsx("img", { className: "tg-picker__avatar", src: current.avatar, alt: "" }) : _jsx("span", { className: "tg-picker__avatar tg-picker__avatar--node", children: current.avatar }) : current?.icon), _jsx("span", { className: "tg-picker__value", ...scriptProps(current?.label ?? ""), children: current?.label }), _jsx(CaretDown, { className: "tg-picker__caret", "data-open": open || undefined })] }), open &&
                createPortal(_jsxs("div", { ref: menu, className: "tg-popover tg-picker__menu", "data-size": size === "sm" ? "sm" : undefined, style: style, onKeyDown: move, children: [title && _jsx("div", { className: "tg-menu__title", children: title }), _jsx("div", { className: "tg-picker__scroll", children: (groups ?? [{ title: null, options }]).map((g, gi) => (_jsxs("div", { className: "tg-picker__group", children: [g.title &&
                                        (g.foldable ? (_jsxs("button", { type: "button", className: "tg-menu__title tg-picker__fold", "aria-expanded": isOpen(gi, g), onClick: () => fold(gi, g), children: [_jsxs("span", { children: [g.title, " ", !isOpen(gi, g) && _jsxs("span", { className: "tg-picker__count", children: ["\u00B7 ", g.options.length] })] }), _jsx(CaretDown, { className: "tg-picker__caret", "data-open": isOpen(gi, g) || undefined })] })) : (_jsx("div", { className: "tg-menu__title", children: g.title }))), isOpen(gi, g) && (_jsx("div", { id: gi === 0 ? listId : undefined, role: "listbox", "aria-label": typeof g.title === "string" ? g.title : label, className: "tg-picker__list", children: g.options.map((o) => {
                                            const on = o.value === value;
                                            return (_jsxs("button", { type: "button", role: "option", "aria-selected": on, "aria-disabled": o.disabled || undefined, title: o.disabled ? o.disabledReason : undefined, className: "tg-option tg-picker__option", "data-two": o.description ? "" : undefined, onClick: () => {
                                                    if (o.disabled)
                                                        return;
                                                    onChange(o.value);
                                                    close();
                                                }, children: [o.avatar ? (_jsx("span", { className: cx("tg-menu__media tg-menu__media--avatar", typeof o.avatar !== "string" && "tg-menu__media--node"), children: picture(o.avatar) })) : (o.icon && _jsx("span", { className: "tg-menu__media", children: o.icon })), o.description ? (_jsxs("span", { className: "tg-option__label tg-menu__label--two", children: [_jsx("span", { ...scriptProps(o.label), children: o.label }), _jsx("span", { className: "tg-menu__description", children: o.description })] })) : (_jsx("span", { className: "tg-option__label", ...scriptProps(o.label), children: o.label })), o.trailing ?? (on && _jsx(Picked, {}))] }, o.value));
                                        }) }))] }, gi))) }), footer && _jsx("div", { className: "tg-picker__footer", children: footer(() => close()) })] }), document.body)] }));
}

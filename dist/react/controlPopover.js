import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { cloneElement, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button, cx } from "./components.js";
import { moveBetweenRows, useAnchoredMenu, withTip } from "./anchor.js";
import { PickerTrigger } from "./picker.js";
/** The one action at the bottom of a small popover or menu (New voice, Make it again, Record in Persian): after a
 *  full-width line, an optional one-line `note` over one full-width large button, secondary or `primary`, with an icon. */
export function PopoverFooter({ note, label, icon, primary = false, onClick, className }) {
    return (_jsxs("div", { className: cx("tg-popover-footer", className), children: [note != null && _jsx("p", { className: "tg-popover-footer__note", title: typeof note === "string" ? note : undefined, children: note }), _jsxs(Button, { variant: primary ? "primary" : "secondary", className: "tg-popover-footer__button", onClick: onClick, children: [icon, label] })] }));
}
/**
 * One setting behind a pill (Speed, Pitch): the pill opens a small popover with the setting's name on the left and its
 * value on the right, any control under it (a slider, steps), and an optional footer action. Opens 8 px under the pill
 * (over it when there's no room), kept in the window; Esc or a click outside closes it. The footer's button closes it
 * after it runs. The body is just the control: the popover already shows the name and value, so don't pass a control
 * that draws its own label.
 */
export function ControlPopover({ trigger, label, value, footer, width = 288, align = "start", open: openProp, onOpenChange, className, children, }) {
    const [openState, setOpenState] = useState(false);
    const open = openProp ?? openState;
    const host = useRef(null);
    const box = useRef(null);
    const anchor = () => host.current?.firstElementChild;
    const setOpen = (o) => {
        setOpenState(o);
        onOpenChange?.(o);
    };
    const close = (refocus = true) => {
        setOpen(false);
        if (refocus)
            anchor()?.focus();
    };
    const style = useAnchoredMenu({
        open,
        anchor,
        menu: box,
        width,
        align,
        max: 560,
        onClose: close,
        onOpen: () => (box.current?.querySelector(".tg-control-popover__body :is(input, button, select, textarea, [tabindex]:not([tabindex='-1']))") ?? box.current)?.focus(),
    });
    const el = typeof trigger === "function" ? trigger({ open }) : trigger;
    return (_jsxs(_Fragment, { children: [_jsx("span", { ref: host, style: { display: "contents" }, children: cloneElement(el, {
                    "aria-expanded": open,
                    "aria-haspopup": "dialog",
                    onClick: (e) => (el.props.onClick?.(e), setOpen(!open)),
                }) }), open &&
                createPortal(_jsxs("div", { ref: box, role: "dialog", "aria-label": label, tabIndex: -1, className: cx("tg-popover tg-control-popover", className), style: style, children: [_jsxs("div", { className: "tg-control-popover__head", children: [_jsx("span", { children: label }), value != null && _jsx("span", { className: "tg-control-popover__value", children: value })] }), _jsx("div", { className: "tg-control-popover__body", children: typeof children === "function" ? children(() => close()) : children }), footer && _jsx(PopoverFooter, { ...footer, onClick: () => (footer.onClick(), close()) })] }), document.body)] }));
}
/**
 * A form field that opens any popover (Loved sentences, Pronunciations): the full-width `field` trigger (44 px,
 * `app-box` fill, fully round) with an accent `icon`, the `value` and a caret, opening a popover under it as wide as the
 * field (or `width`), capped to the room on its side so its body scrolls. Esc or a click outside closes it. The body is
 * yours: a list of `MenuRow`s (arrow keys move between them), a form, anything. Gets `close` if you pass a function.
 */
export function FieldPopover({ label, value, icon, prefix, title, size = "lg", width = "trigger", minWidth, max = 460, tooltip, disabled, open: openProp, onOpenChange, className, popoverClassName, children, }) {
    const [openState, setOpenState] = useState(false);
    const open = openProp ?? openState;
    const trigger = useRef(null);
    const box = useRef(null);
    const setOpen = (o) => {
        setOpenState(o);
        onOpenChange?.(o);
    };
    const close = (refocus = true) => {
        setOpen(false);
        if (refocus)
            trigger.current?.focus();
    };
    const style = useAnchoredMenu({
        open,
        anchor: () => trigger.current,
        menu: box,
        width,
        minWidth,
        align: "start",
        max,
        onClose: close,
        onOpen: () => (box.current?.querySelector('[aria-checked="true"], [aria-selected="true"]') ??
            box.current?.querySelector("input, button, select, textarea, [tabindex]:not([tabindex='-1'])") ??
            box.current)?.focus(),
    });
    return (_jsxs(_Fragment, { children: [withTip(_jsx(PickerTrigger, { ref: trigger, variant: "field", size: size, prefix: prefix, leading: icon != null ? _jsx("span", { className: "tg-field-popover__icon", children: icon }) : undefined, value: value, open: open, disabled: disabled, className: className, "aria-label": typeof value === "string" ? `${label}: ${value}` : label, "aria-haspopup": "dialog", "aria-expanded": open, onClick: () => setOpen(!open), onKeyDown: (e) => e.key === "ArrowDown" && (e.preventDefault(), setOpen(true)) }), tooltip, true), open &&
                createPortal(_jsxs("div", { ref: box, role: "dialog", "aria-label": label, tabIndex: -1, className: cx("tg-popover tg-field-popover", popoverClassName), style: style, onKeyDown: (e) => moveBetweenRows(e, box.current), children: [title != null && _jsx("div", { className: "tg-menu__title", children: title }), typeof children === "function" ? children(() => close()) : children] }), document.body)] }));
}

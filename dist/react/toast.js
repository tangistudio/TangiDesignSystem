import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Button, cx } from "./components.js";
import { CheckCircle, Warning, WarningCircle, X } from "./icons.js";
const EMOJI = /\p{Extended_Pictographic}/u;
const hasEmoji = (text) => typeof text === "string" && EMOJI.test(text);
/** Default icon rule: success and error get one, info doesn't, and an emoji in the words is icon enough. */
export const toastWantsIcon = (kind, text) => kind !== "info" && !hasEmoji(text);
const ICONS = { success: CheckCircle, error: WarningCircle, "heads-up": Warning };
/** The pill itself. Use it alone with another toaster (e.g. Sonner's `toast.custom`), or let <Toaster /> show it. */
export function Toast({ kind = "info", icon, action, onClose, className, children, }) {
    const showIcon = icon ?? toastWantsIcon(kind, children);
    const I = kind === "info" ? null : ICONS[kind];
    return (_jsxs("div", { role: kind === "error" ? "alert" : "status", className: cx("tg-toast", className), "data-kind": kind, children: [showIcon && I && (_jsx("span", { className: "tg-toast__icon", children: _jsx(I, {}) })), _jsx("span", { className: "tg-toast__words", children: typeof children === "string" ? _jsx(ToastSentences, { text: children }, children) : children }), action && (_jsx(Button, { size: "sm", className: "tg-toast__action", onClick: () => (action.onClick(), onClose?.()), children: action.label })), onClose && (_jsx("button", { type: "button", className: "tg-toast__close", "aria-label": "Close", title: "Close", onClick: onClose, children: _jsx(X, { size: 14 }) }))] }));
}
/**
 * What happened, then what to do: when a toast needs two lines, the second starts with the second sentence, and the
 * toast is only as wide as the longer sentence (no empty strip on the right). Toast does this for plain-text words.
 */
export function ToastSentences({ text }) {
    const parts = text.match(/^(.+?[.!?\u2026])\s+(\S[\s\S]*)$/);
    const first = useRef(null);
    const second = useRef(null);
    const [stacked, setStacked] = useState(false);
    useLayoutEffect(() => {
        if (!stacked && first.current && second.current && second.current.offsetTop > first.current.offsetTop)
            setStacked(true);
    }, [stacked]);
    if (!parts)
        return _jsx(_Fragment, { children: text });
    const style = stacked ? { display: "block" } : { display: "inline-block", maxWidth: "100%" };
    return (_jsxs(_Fragment, { children: [_jsx("span", { ref: first, style: style, children: parts[1] }), " ", _jsx("span", { ref: second, style: style, children: parts[2] })] }));
}
let items = [];
let nextId = 1;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l) => (listeners.add(l), () => listeners.delete(l));
const EXIT_MS = 150;
/** Shows a toast in <Toaster />. Prefer notify(id, …) from your app's message catalog over calling this directly. */
/** Default stay: problems until closed, heads-up 8 s, done 4 s (6 s with an action), information 4 s. */
export const toastDuration = (kind, action) => kind === "error" ? Infinity : kind === "heads-up" ? 8000 : kind === "success" && action ? 6000 : 4000;
export function toast(text, { kind = "info", icon, action, duration } = {}) {
    const id = nextId++;
    items = [...items, { id, kind, text, icon, action, duration: duration ?? toastDuration(kind, action) }];
    emit();
    return id;
}
toast.dismiss = (id) => {
    const gone = items.filter((t) => (id === undefined || t.id === id) && !t.closing);
    if (!gone.length)
        return;
    items = items.map((t) => (gone.includes(t) ? { ...t, closing: true } : t));
    emit();
    setTimeout(() => ((items = items.filter((t) => !gone.some((g) => g.id === t.id))), emit()), EXIT_MS);
};
/**
 * Places the toasts: bottom centre, 28 px up, 10 px apart when spread, up to 3 visible. Mount once near the root.
 * Hovering spreads the stack and pauses the timers.
 */
export function Toaster({ offset = 28, gap = 10, visibleToasts = 3 }) {
    const all = useSyncExternalStore(subscribe, () => items, () => items);
    const [hover, setHover] = useState(false);
    const [heights, setHeights] = useState({});
    const nodes = useRef(new Map());
    const timers = useRef(new Map());
    // Timers: each toast counts down while the stack isn't hovered.
    useEffect(() => {
        const live = new Set(all.map((t) => t.id));
        for (const [id, tm] of timers.current)
            if (!live.has(id))
                (clearTimeout(tm.t), timers.current.delete(id));
        for (const t of all) {
            if (t.closing)
                continue;
            const tm = timers.current.get(t.id) ?? { left: t.duration, start: 0 };
            timers.current.set(t.id, tm);
            if (!Number.isFinite(t.duration))
                continue;
            if (hover && tm.t) {
                clearTimeout(tm.t);
                tm.t = undefined;
                tm.left -= Date.now() - tm.start;
            }
            else if (!hover && !tm.t) {
                tm.start = Date.now();
                tm.t = setTimeout(() => toast.dismiss(t.id), Math.max(tm.left, 0));
            }
        }
    }, [all, hover]);
    useEffect(() => () => timers.current.forEach((tm) => clearTimeout(tm.t)), []);
    useEffect(() => {
        if (!all.length)
            setHover(false);
    }, [all.length]);
    useLayoutEffect(() => {
        const next = {};
        nodes.current.forEach((el, id) => (next[id] = el.firstElementChild?.scrollHeight ?? 0));
        if (Object.keys(next).some((k) => next[+k] !== heights[+k]) || Object.keys(next).length !== Object.keys(heights).length)
            setHeights(next);
    });
    if (typeof document === "undefined")
        return null;
    const shown = [...all].reverse(); // newest first
    const front = shown[0] ? heights[shown[0].id] : undefined;
    let lift = 0;
    return createPortal(_jsx("section", { className: "tg-toaster", "aria-live": "polite", "aria-label": "Notifications", style: { bottom: `var(--tg-toaster-offset, ${offset}px)` }, children: shown.map((t, i) => {
            const y = hover ? -lift : -i * 10;
            lift += (heights[t.id] ?? 0) + gap;
            const behind = !hover && i > 0;
            return (_jsx("div", { ref: (el) => void (el ? nodes.current.set(t.id, el) : nodes.current.delete(t.id)), className: "tg-toaster__item", "data-behind": behind || undefined, "data-closing": t.closing || undefined, "data-hidden": i >= visibleToasts || undefined, style: {
                    zIndex: shown.length - i,
                    transform: `translateX(-50%) translateY(${y}px) scale(${hover ? 1 : 1 - i * 0.05})`,
                    height: behind && front ? front : undefined,
                    ["--tg-toast-gap"]: `${gap}px`,
                }, onPointerEnter: () => setHover(true), onPointerLeave: () => setHover(false), children: _jsx(Toast, { kind: t.kind, icon: t.icon, action: t.action, onClose: Number.isFinite(t.duration) ? undefined : () => toast.dismiss(t.id), children: t.text }) }, t.id));
        }) }), document.body);
}
/** message("success", "Settings → Free up space", (size: string) => `Freed ${size}`, ["4.5 GB"]), and with an action
 *  pill: message("error", "Save audio fails", () => "Couldn't save the clip.", [], { action: "Try again" }). The last
 *  argument can still be just `icon` (true or false). */
export const message = (kind, where, text, sample, opts) => ({
    kind,
    where,
    text,
    sample,
    icon: typeof opts === "boolean" ? opts : opts?.icon,
    action: typeof opts === "object" ? opts.action : undefined,
});
/**
 * Turns a catalog into notify("freed", "4.5 GB"). Shows with <Toaster /> by default; pass `show` to use another
 * toaster (e.g. Sonner: (text, o) => sonner.custom((id) => <Toast {...o} onClick={() => sonner.dismiss(id)}>{text}</Toast>)).
 */
export function createNotify(messages, show = toast) {
    return function notify(id, ...args) {
        const m = messages[id];
        return show(m.text(...args), { kind: m.kind, icon: m.icon });
    };
}
/** Every message in a catalog with its kind, words, where it shows up and id, and a Show button: for a design page. */
export function MessageCatalog({ messages, notify }) {
    return (_jsx("div", { className: "tg-messages", children: Object.keys(messages).map((id) => {
            const m = messages[id];
            const sample = (m.sample ?? []);
            return (_jsxs("div", { className: "tg-messages__row", children: [_jsx("span", { className: "tg-messages__kind", "data-kind": m.kind, children: m.kind }), _jsxs("span", { className: "tg-messages__text", children: [_jsxs("span", { className: "tg-messages__words", children: [m.text(...sample), m.action && _jsx("span", { className: "tg-messages__action", children: m.action })] }), _jsxs("span", { className: "tg-messages__where", children: [m.where, " \u00B7 ", _jsx("code", { children: id })] })] }), _jsx(Button, { size: "sm", variant: "secondary", onClick: () => notify(id, ...sample), children: "Show" })] }, id));
        }) }));
}
/** Every message in a catalog drawn as a real toast, side by side, so all the words can be reviewed at once. */
export function ToastGallery({ messages, className }) {
    return (_jsx("div", { className: cx("tg-toast-gallery", className), children: Object.keys(messages).map((id) => {
            const m = messages[id];
            const text = m.text(...(m.sample ?? []));
            return (_jsxs("figure", { className: "tg-toast-gallery__item", children: [_jsx(Toast, { kind: m.kind, icon: m.icon, action: m.action ? { label: m.action, onClick: () => { } } : undefined, onClose: m.kind === "error" ? () => { } : undefined, children: text }), _jsxs("figcaption", { children: [m.where, " \u00B7 ", _jsx("code", { children: id })] })] }, id));
        }) }));
}
// Everything toasts must stay off right now. One loop serves them all, so the toaster sits above the highest of them.
const keepClear = new Set();
let clearFrame = 0;
let clearLast = "";
function placeToaster() {
    let lift = 28;
    const toasts = document.querySelectorAll(".tg-toaster__item, [data-sonner-toast]");
    const tall = Math.max(56, ...[...toasts].map((t) => t.offsetHeight));
    // Every frame, so a row that moves without resizing (the page settling, the dock tucking) is followed too; it only
    // writes on a change. Lifts only when something would be covered at the usual 28 px (by the tallest toast showing).
    for (const ref of keepClear) {
        const el = ref.current;
        if (!el?.isConnected)
            continue;
        const r = el.getBoundingClientRect();
        if (r.height && r.bottom + 12 > innerHeight - 28 - tall && r.top < innerHeight)
            lift = Math.max(lift, Math.round(innerHeight - r.top + 12));
    }
    const next = `${lift}px`;
    if (next !== clearLast)
        document.documentElement.style.setProperty("--tg-toaster-offset", (clearLast = next));
    clearFrame = requestAnimationFrame(placeToaster);
}
/**
 * Keeps toasts off an element at the bottom of the page (a step's Back and Start recording buttons). Pass a ref to that
 * element: when a toast would cover it, the toaster sits 12 px above it; otherwise toasts stay at the bottom. Several
 * can be on at once (`AppFrame` keeps toasts off its dock this way); the toaster clears the highest.
 */
export function useToastsAbove(ref) {
    useEffect(() => {
        keepClear.add(ref);
        if (!clearFrame)
            placeToaster();
        return () => {
            keepClear.delete(ref);
            if (keepClear.size)
                return;
            cancelAnimationFrame(clearFrame);
            clearFrame = 0;
            clearLast = "";
            document.documentElement.style.removeProperty("--tg-toaster-offset");
        };
    }, [ref]);
}

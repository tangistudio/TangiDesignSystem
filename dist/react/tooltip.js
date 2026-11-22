import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { keyLabel } from "./components.js";
import { KeyCommand, KeyEnter, KeyOption } from "./icons.js";
import { OS } from "./platform.js";
/* Cosy, the Tangi tooltip. Timing and placement, shared by every tooltip:
   - shows after 500 ms of hovering, at once on keyboard focus; if another tip closed in the last 400 ms it shows at
     once too, so scanning a toolbar doesn't make you wait each time;
   - 6 px from what it points at, centred under it; above it only if there's no room below;
   - if centred it would run off the screen, it lines up with the target's left edge (or right edge) instead, and its
     tail still points at the target's centre;
   - rendered in a portal on <body> (position: fixed), so a container's overflow or outline can never clip it;
   - hides on pointer leave, click, scroll or Esc. */
export const TIP_DELAY = 500;
const TIP_SKIP = 400;
const TIP_GAP = 6;
const EDGE = 8;
let lastHidden = 0;
const tipDelay = () => (Date.now() - lastHidden < TIP_SKIP ? 0 : TIP_DELAY);
const markHidden = () => void (lastHidden = Date.now());
const isMac = OS === "mac";
const GLYPHS = isMac ? { mod: KeyCommand, cmd: KeyCommand, alt: KeyOption, enter: KeyEnter } : { enter: KeyEnter };
/** Flat keycaps for a shortcut inside a tooltip: one cap per key, glyphs on a Mac. */
export function TipKeys({ combo }) {
    return (_jsx("kbd", { className: "tg-tip__keys", "aria-label": keyLabel(combo), children: combo
            .toLowerCase()
            .split("+")
            .map((k) => {
            const G = GLYPHS[k];
            return (_jsx("span", { "aria-hidden": true, children: G ? _jsx(G, { size: 12, weight: "bold" }) : keyLabel(k) }, k));
        }) }));
}
/** The bubble itself, drawn on <body> and placed against `target` once its real size is known. */
function Floating({ target, children }) {
    const tip = useRef(null);
    const [style, setStyle] = useState({ position: "fixed", left: -9999, top: -9999, visibility: "hidden" });
    const [below, setBelow] = useState(false);
    useLayoutEffect(() => {
        const el = tip.current;
        if (!el)
            return;
        const { width, height } = el.getBoundingClientRect();
        const cx = target.left + target.width / 2;
        const down = target.bottom + TIP_GAP + height <= innerHeight - EDGE || target.top - TIP_GAP - height < EDGE;
        let left = cx - width / 2;
        if (left < EDGE)
            left = target.left;
        else if (left + width > innerWidth - EDGE)
            left = target.right - width;
        left = Math.min(Math.max(left, EDGE), innerWidth - width - EDGE);
        setBelow(down);
        setStyle({
            position: "fixed",
            left,
            top: down ? target.bottom + TIP_GAP : target.top - TIP_GAP - height,
        });
    }, [target]);
    return createPortal(_jsx("span", { ref: tip, role: "tooltip", className: "tg-tip", "data-side": below ? "bottom" : "top", style: style, children: children }), document.body);
}
/** Wraps an element (usually an icon-only button) and shows `label`, plus its shortcut, in the Tangi tooltip. */
export function Tooltip({ label, combo, children, className, style }) {
    const host = useRef(null);
    const timer = useRef(undefined);
    const [target, setTarget] = useState();
    const show = (delay) => {
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => host.current && setTarget(host.current.getBoundingClientRect()), delay);
    };
    const hide = () => {
        clearTimeout(timer.current);
        setTarget((t) => (t && markHidden(), undefined));
    };
    useEffect(() => {
        if (!target)
            return;
        const esc = (e) => e.key === "Escape" && hide();
        window.addEventListener("keydown", esc);
        window.addEventListener("scroll", hide, true);
        return () => {
            window.removeEventListener("keydown", esc);
            window.removeEventListener("scroll", hide, true);
        };
    }, [target]);
    useEffect(() => () => clearTimeout(timer.current), []);
    return (_jsxs("span", { ref: host, className: className, style: { display: "inline-flex", ...style }, onPointerEnter: () => show(tipDelay()), onPointerLeave: hide, onPointerDown: hide, onFocus: (e) => e.target.matches?.(":focus-visible") && show(0), onBlur: hide, children: [children, target && (_jsxs(Floating, { target: target, children: [label, combo && _jsx(TipKeys, { combo: combo })] }))] }));
}
/** Mount once near the app root: every plain `title="…"` then shows the Tangi tooltip instead of the browser's grey one.
 *  `data-keys` adds the shortcut; on a labelled button, `data-keys` alone (no title) shows just the keys. */
export function TitleTips() {
    const [tip, setTip] = useState();
    useEffect(() => {
        let el = null;
        let timer;
        const restore = () => {
            clearTimeout(timer);
            if (el?.dataset.tgTitle !== undefined) {
                el.setAttribute("title", el.dataset.tgTitle);
                delete el.dataset.tgTitle;
            }
            el = null;
            setTip((t) => (t && markHidden(), undefined));
        };
        const start = (target, delay) => {
            // A title, or just data-keys on a button that already says what it does (then the tip shows only the keys).
            const next = target?.closest?.("[title], [data-keys]");
            if (!next || next === el)
                return;
            restore();
            const text = next.getAttribute("title") ?? "";
            const keys = next.dataset.keys || undefined;
            if (!text && !keys)
                return;
            el = next;
            if (next.hasAttribute("title")) {
                el.dataset.tgTitle = text;
                el.removeAttribute("title");
            }
            timer = window.setTimeout(() => el && setTip({ text, keys, target: el.getBoundingClientRect() }), delay);
        };
        const over = (e) => start(e.target, tipDelay());
        const out = (e) => el && !el.contains(e.relatedTarget) && restore();
        const focus = (e) => e.target.matches?.(":focus-visible") && start(e.target, 0);
        const esc = (e) => e.key === "Escape" && restore();
        window.addEventListener("pointerover", over);
        window.addEventListener("pointerout", out);
        window.addEventListener("focusin", focus);
        window.addEventListener("focusout", restore);
        window.addEventListener("pointerdown", restore);
        window.addEventListener("keydown", esc);
        window.addEventListener("scroll", restore, true);
        return () => {
            restore();
            window.removeEventListener("pointerover", over);
            window.removeEventListener("pointerout", out);
            window.removeEventListener("focusin", focus);
            window.removeEventListener("focusout", restore);
            window.removeEventListener("pointerdown", restore);
            window.removeEventListener("keydown", esc);
            window.removeEventListener("scroll", restore, true);
        };
    }, []);
    return tip ? (_jsxs(Floating, { target: tip.target, children: [tip.text || null, tip.keys && _jsx(TipKeys, { combo: tip.keys })] })) : null;
}

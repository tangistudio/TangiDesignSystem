import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useEffect, useState } from "react";
import { TangiPair } from "./mascot/TangiPair.js";
import { OS } from "./platform.js";
export const cx = (...c) => c.filter(Boolean).join(" ");
/** Flat pill button. One `primary` per screen for the next step (Stop recording too); `secondary` for everything else;
 *  `outline` for a quieter bordered one; `ghost` in toolbars; `link` for an action that reads like a link; `danger` to
 *  delete. An icon goes before the words, except an arrow or caret that says "next" or "opens", which goes after. Sizes: lg 38 (default), md 34, sm 30,
 *  xs 24; square icon buttons icon-xs 24, icon-sm 28, icon 32, icon-lg 38. */
export const Button = forwardRef(function Button({ variant = "secondary", size = "lg", className, type = "button", ...rest }, ref) {
    return _jsx("button", { ref: ref, type: type, className: cx("tg-button", `tg-button--${variant}`, size !== "lg" && `tg-button--${size}`, className), ...rest });
});
/** Buttons joined in a row (Archive | Report | Snooze): only the ends are rounded. */
export function ButtonGroup({ className, ...rest }) {
    return _jsx("div", { role: "group", className: cx("tg-button-group", className), ...rest });
}
/** Big option tile with a tinted icon well, e.g. Record / System audio / Upload on the opening screen. */
export const Tile = forwardRef(function Tile({ icon: I, label, description, active, className, type = "button", ...rest }, ref) {
    return (_jsxs("button", { ref: ref, type: type, "data-active": active || undefined, className: cx("tg-tile", className), ...rest, children: [_jsx("span", { className: "tg-tile__icon", children: _jsx(I, { size: 20 }) }), _jsxs("span", { className: "tg-tile__text", children: [_jsx("span", { children: label }), description && _jsx("span", { className: "tg-tile__description", children: description })] })] }));
});
export function Panel({ className, ...rest }) {
    return _jsx("section", { className: cx("tg-panel", className), ...rest });
}
/** The big rounded brown feature card. */
export function Card({ className, ...rest }) {
    return _jsx("div", { className: cx("tg-card", className), ...rest });
}
/** One title + subtitle style for every screen. */
export function PageHeader({ title, description, actions, className }) {
    return (_jsxs("div", { className: className, style: { display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 16, marginBottom: 24 }, children: [_jsxs("div", { style: { minWidth: 0, flex: "1 1 20rem" }, children: [_jsx("h1", { className: "tg-page-title", children: title }), description && _jsx("p", { className: "tg-page-subtitle", style: { marginTop: 8 }, children: description })] }), actions] }));
}
/** Friendly placeholder with the tangerines hanging out. */
export function EmptyState({ title, children, action, mascot = true }) {
    return (_jsxs("div", { style: { display: "flex", flexDirection: "column", alignItems: "center", padding: "56px 24px", textAlign: "center" }, children: [mascot && _jsx(TangiPair, { height: 110, followPointer: false }), _jsx("h2", { className: "tg-page-title", style: { marginTop: 20 }, children: title }), children && _jsx("p", { className: "tg-page-subtitle", style: { marginTop: 8, maxWidth: "24rem" }, children: children }), action && _jsx("div", { style: { marginTop: 20 }, children: action })] }));
}
/** Mascot speech bubble, in the thin handwriting font. */
export function SpeechBubble({ className, ...rest }) {
    return _jsx("div", { className: cx("tg-bubble", className), ...rest });
}
const KEY_LABELS = {
    mod: { mac: "⌘", other: "Ctrl" },
    cmd: "⌘",
    ctrl: { mac: "⌃", other: "Ctrl" },
    shift: { mac: "⇧", other: "Shift" },
    alt: { mac: "⌥", other: "Alt" },
    enter: "↵",
    escape: "Esc",
    esc: "Esc",
    backspace: { mac: "⌫", other: "Backspace" },
    space: "Space",
    up: "↑",
    down: "↓",
    left: "←",
    right: "→",
};
/** "mod+enter" → "⌘↵" on a Mac, "Ctrl+↵" on Windows and Linux. Pass `os` to show another computer's keys. */
export function keyLabel(combo, os = OS) {
    const mac = os === "mac";
    const parts = combo.toLowerCase().split("+").map((k) => {
        const l = KEY_LABELS[k];
        return l === undefined ? k.toUpperCase() : typeof l === "string" ? l : mac ? l.mac : l.other;
    });
    return parts.join(mac ? "" : "+");
}
/** A little key hint, e.g. <Keys combo="mod+enter" /> → ⌘↵ (Ctrl+↵ on Windows and Linux). */
export function Keys({ combo, os, className }) {
    return _jsx("kbd", { className: cx("tg-keys", className), children: keyLabel(combo, os) });
}
const heights = Array.from({ length: 56 }, (_, i) => 0.18 + 0.82 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.53)));
export function Waveform({ playing = false, className }) {
    return (_jsx("div", { className: cx("tg-waveform", playing && "tg-waveform--playing", className), "aria-hidden": true, children: heights.map((h, i) => (_jsx("span", { style: { height: `${h * 100}%`, animationDelay: `${(i % 11) * 60}ms` } }, i))) }));
}
/** Asks "Sure?" on the first click and only acts on the second (no native confirm dialogs). */
export function ConfirmButton({ onConfirm, children, sure = "Sure?", className, title }) {
    const [armed, setArmed] = useState(false);
    useEffect(() => {
        if (!armed)
            return;
        const t = setTimeout(() => setArmed(false), 3000);
        return () => clearTimeout(t);
    }, [armed]);
    return (_jsx(Button, { size: "sm", variant: armed ? "danger" : "ghost", title: title, "aria-label": title, onClick: () => (armed ? (setArmed(false), onConfirm()) : setArmed(true)), className: className, children: armed ? sure : children }));
}
/** A voice's picture in a circle. `kind`: "cover" (generated AI cover art, no outline), "photo" (an upload, thin 10% ring)
 *  or "fruit" (a fruit friend, not cropped). `playing` adds a soft accent glow. */
export function Avatar({ src, size = 32, kind = "photo", playing, alt = "", className }) {
    return _jsx("img", { src: src, alt: alt, width: size, height: size, draggable: false, "data-playing": playing || undefined, className: cx("tg-avatar", `tg-avatar--${kind}`, className) });
}

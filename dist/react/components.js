import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useEffect, useState } from "react";
import { Tangi } from "./mascot/Tangi.js";
import { FRIENDS } from "./friends.js";
import { OS } from "./platform.js";
import { KeyCommand, KeyEnter, KeyOption } from "./icons.js";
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
/** @deprecated An old exploration (a big choice between ways to start). Use `StartPills` with `selected` (choice pills). */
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
    return (_jsxs("div", { className: className, style: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 24 }, children: [_jsxs("div", { style: { minWidth: 0, flex: "1 1 20rem" }, children: [_jsx("h1", { className: "tg-page-title", children: title }), description && _jsx("p", { className: "tg-page-subtitle", style: { marginTop: 8 }, children: description })] }), actions] }));
}
/** A screen with nothing in it yet: art on top (the tangerines hanging out, or your own `art`), a title, a line or two,
 *  one action. Centred in the page's height; `inline` sits inside a section or a table instead (80 px above and below, a section-size title).
 *  `mascot={false}` drops the art. */
export function EmptyState({ title, children, action, mascot = true, art, inline = false }) {
    return (_jsxs("div", { className: "tg-empty", style: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: inline ? "80px 24px" : "24px", minHeight: inline ? undefined : "calc(100vh - 14rem)", textAlign: "center" }, children: [mascot && (art ?? _jsx(Tangi, { height: 110, followPointer: false })), _jsx("h2", { className: inline ? "tg-section-title" : "tg-page-title", style: { marginTop: 20 }, children: title }), children && _jsx("p", { className: "tg-page-subtitle", style: { marginTop: 8, maxWidth: "24rem" }, children: children }), action && _jsx("div", { style: { marginTop: 20 }, children: action })] }));
}
/** Mascot speech bubble, in the thin handwriting font. */
/** @deprecated Dec 5: no app shows it; it lives in Figma (Design System to check). */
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
/** A shortcut as soft keycaps, one per key, the same in tooltips and shortcut lists (decided Dec 5):
 *  <Keys combo="mod+enter" /> → ⌘ ↵ on a Mac (glyphs for ⌘ ⌥ ↵), Ctrl ↵ elsewhere. */
export function Keys({ combo, os = OS, className }) {
    const mac = os === "mac";
    const glyphs = mac ? { mod: KeyCommand, cmd: KeyCommand, alt: KeyOption, enter: KeyEnter } : { enter: KeyEnter };
    return (_jsx("kbd", { className: cx("tg-keys", className), "aria-label": keyLabel(combo, os), children: combo
            .toLowerCase()
            .split("+")
            .map((k, i) => {
            const G = glyphs[k];
            return (_jsx("span", { "aria-hidden": true, children: G ? _jsx(G, { size: 12, weight: "bold" }) : keyLabel(k, os) }, i));
        }) }));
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
/** The picture a voice with no picture of its own shows: Tangi. */
const TANGI_PICTURE = FRIENDS.find((f) => f.id === "tangi").url;
/** A voice's picture in a circle. `kind`: "cover" (generated AI cover art, no outline), "photo" (an upload, thin 10% ring)
 *  or "fruit" (a fruit friend, not cropped). A voice with no picture shows Tangi (decided Dec 5); the old `kind="orb"`
 *  still works and draws Tangi too. `playing` adds a soft accent glow; `muted` greys it out; `badge` sits on its
 *  top-right edge. */
export function Avatar(props) {
    const { size = 32, playing, muted, badge, alt = "", className } = props;
    const noPicture = props.kind === "orb" && !props.src;
    const kind = noPicture ? "fruit" : props.kind === "orb" ? "photo" : (props.kind ?? "photo");
    const pic = (_jsx("img", { src: noPicture ? TANGI_PICTURE : props.src, alt: alt, width: size, height: size, draggable: false, "data-playing": playing || undefined, "data-muted": muted || undefined, className: cx("tg-avatar", `tg-avatar--${kind}`, badge == null && className) }));
    if (badge == null)
        return pic;
    return (_jsxs("span", { className: cx("tg-avatar-wrap", className), children: [pic, _jsx("span", { className: "tg-avatar__badge", children: badge })] }));
}

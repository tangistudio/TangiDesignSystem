import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { Children, forwardRef, useEffect, useState } from "react";
import { Tangi } from "./mascot/Tangi.js";
import { FRIENDS } from "./friends.js";
import { OS } from "./platform.js";
import { CaretRight, KeyCommand, KeyEnter, KeyOption, Play, Stop } from "./icons.js";
export const cx = (...c) => c.filter(Boolean).join(" ");
/** Flat pill button. One `primary` per screen for the next step (Stop recording too); `secondary` for everything else;
 *  `outline` for a quieter bordered one; `ghost` in toolbars; `link` for an action that reads like a link; `danger` to
 *  delete. An icon goes before the words, except an arrow or caret that says "next" or "opens", which goes after. Sizes: lg 38 (default), md 34, sm 30,
 *  xs 24; square icon buttons icon-xs 24, icon-sm 28, icon 32, icon-lg 38. `busy` while its action runs. */
export const Button = forwardRef(function Button({ variant = "secondary", size = "lg", busy, onStop, progress, disabled, onClick, children, className, type = "button", ...rest }, ref) {
    const stoppable = busy && !!onStop;
    const ring = busy && _jsx(BusyRing, { size: size.endsWith("xs") ? 14 : 18, progress: progress, stop: stoppable });
    return (_jsx("button", { ref: ref, type: type, disabled: disabled || (busy && !stoppable), "aria-busy": busy || undefined, "data-stop": stoppable || undefined, onClick: stoppable ? () => onStop() : onClick, className: cx("tg-button", `tg-button--${variant}`, size !== "lg" && `tg-button--${size}`, className), ...rest, children: busy && size.startsWith("icon") ? ring : (_jsxs(_Fragment, { children: [ring, children] })) }));
});
/** A choice made in a dialog: up to four 20 px logos, its label and an arrow, or "Set up" before a choice. */
export const ChoiceButton = forwardRef(function ChoiceButton({ label, logos, className, ...rest }, ref) {
    const pictures = Children.toArray(logos).slice(0, 4);
    return (_jsx(Button, { ...rest, ref: ref, size: "lg", variant: "secondary", "aria-haspopup": rest["aria-haspopup"] ?? "dialog", className: cx("tg-choice-button", className), children: label ? (_jsxs(_Fragment, { children: [pictures.length > 0 && _jsx("span", { className: "tg-choice-button__logos", "aria-hidden": true, children: pictures }), _jsx("span", { className: "tg-choice-button__label", children: label }), _jsx(CaretRight, { className: "tg-choice-button__caret" })] })) : "Set up" }));
});
/** A filling ring, never a spinner. `progress` is actual progress (0 to 1); without it the ring moves at an estimated
 *  pace and slows before completion. Its line stays the same CSS-pixel width at every size. With `stop`, a small square
 *  shows inside it while its button is pointed at or focused. */
export function BusyRing({ size = 18, progress, stop, strokeWidth = 1.6 }) {
    const [estimated, setEstimated] = useState(0);
    const estimating = progress == null;
    useEffect(() => {
        if (!estimating)
            return;
        const start = Date.now();
        setEstimated(0);
        const timer = setInterval(() => {
            const t = (Date.now() - start) / 4000;
            setEstimated(t < 1 ? 0.9 * t : 0.9 + 0.05 * (1 - Math.exp(-(t - 1))));
        }, 250);
        return () => clearInterval(timer);
    }, [estimating]);
    const r = 7.25;
    const c = 2 * Math.PI * r;
    const done = Math.max(0, Math.min(1, progress ?? estimated));
    const scaledStroke = strokeWidth * 18 / Math.max(1, size);
    return (_jsxs("span", { "aria-hidden": true, className: "tg-busy-ring", style: { width: size, height: size }, children: [_jsxs("svg", { viewBox: "0 0 18 18", children: [_jsx("circle", { cx: "9", cy: "9", r: r, className: "tg-busy-ring__track", style: { strokeWidth: scaledStroke } }), _jsx("circle", { cx: "9", cy: "9", r: r, className: "tg-busy-ring__arc", style: { strokeWidth: scaledStroke }, strokeDasharray: c, strokeDashoffset: c * (1 - done) })] }), stop && _jsx("span", { className: "tg-busy-ring__stop" })] }));
}
/** Buttons joined in a row (Archive | Report | Snooze): only the ends are rounded. */
export function ButtonGroup({ className, ...rest }) {
    return _jsx("div", { role: "group", className: cx("tg-button-group", className), ...rest });
}
/** @deprecated The same white box as `Card` (decided Dec 6: one name, Card). Still works. */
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
/** @deprecated An old exploration (Dec 5): no Tangi app uses it, only Tangi Voice's landing page. Kept so that page
 *  still works; not shown in the showcase. */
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
 *  still works and draws Tangi too. `playing` puts a soft accent circle behind it (decided Dec 6, "Soft ring"); `muted` greys
 *  it out; `badge` sits on its top-right edge. A picture that plays when clicked is an `AvatarPlay`. */
export function Avatar(props) {
    const { size = 32, playing, muted, badge, alt = "", className } = props;
    const noPicture = props.kind === "orb" && !props.src;
    const kind = noPicture ? "fruit" : props.kind === "orb" ? "photo" : (props.kind ?? "photo");
    const pic = (_jsx("img", { src: noPicture ? TANGI_PICTURE : props.src, alt: alt, width: size, height: size, draggable: false, "data-muted": muted || undefined, className: cx("tg-avatar", `tg-avatar--${kind}`, badge == null && playing === undefined && className) }));
    if (badge == null && playing === undefined)
        return pic;
    return (_jsxs("span", { className: cx("tg-avatar-wrap", className), "data-playing": playing || undefined, children: [pic, badge != null && _jsx("span", { className: "tg-avatar__badge", children: badge })] }));
}
/** A voice's picture that plays it when clicked: a small white button with the accent play glyph shows on hover and
 *  focus, and while it plays a soft accent circle sits behind the picture (decided Dec 6, "Soft ring") and the button
 *  shows Stop. `busy` (the voice is being made) shows the busy ring. Photos, covers and fruit look the same. `corner`:
 *  one small button of its own (Change picture) on the picture's lower right, over the picture and under the play
 *  button (decided Dec 6). */
export function AvatarPlay({ playing = false, busy, label, onClick, corner, className, ...avatar }) {
    const play = (_jsxs("button", { type: "button", onClick: onClick, "aria-label": playing || busy ? `Stop ${label}` : `Play ${label}`, title: playing || busy ? "Stop" : "Play", "data-on": playing || busy || undefined, className: cx("tg-avatar-play", className), children: [_jsx(Avatar, { ...avatar, playing: playing }), _jsx("span", { className: "tg-avatar-play__button", "aria-hidden": true, children: busy ? _jsx(BusyRing, { size: 14 }) : playing ? _jsx(Stop, { variant: "filled", size: 12 }) : _jsx(Play, { variant: "filled", size: 12 }) })] }));
    if (corner == null)
        return play;
    return (_jsxs("span", { className: "tg-avatar-play-wrap", "data-on": playing || busy || undefined, children: [play, _jsx("span", { className: "tg-avatar-play__corner", children: corner })] }));
}

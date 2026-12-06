import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useEffect, useId, useState } from "react";
import { Tangi } from "./mascot/Tangi.js";
import { FRIENDS } from "./friends.js";
import { OS } from "./platform.js";
import { KeyCommand, KeyEnter, KeyOption, Play, Stop } from "./icons.js";
export const cx = (...c) => c.filter(Boolean).join(" ");
/** Flat pill button. One `primary` per screen for the next step (Stop recording too); `secondary` for everything else;
 *  `outline` for a quieter bordered one; `ghost` in toolbars; `link` for an action that reads like a link; `danger` to
 *  delete. An icon goes before the words, except an arrow or caret that says "next" or "opens", which goes after. Sizes: lg 38 (default), md 34, sm 30,
 *  xs 24; square icon buttons icon-xs 24, icon-sm 28, icon 32, icon-lg 38. `busy` while its action runs. */
export const Button = forwardRef(function Button({ variant = "secondary", size = "lg", busy, onStop, progress, disabled, onClick, children, className, type = "button", ...rest }, ref) {
    const stoppable = busy && !!onStop;
    const spin = busy && _jsx(BusyRing, { size: size.endsWith("xs") ? 14 : 18, progress: progress, stop: stoppable });
    return (_jsx("button", { ref: ref, type: type, disabled: disabled || (busy && !stoppable), "aria-busy": busy || undefined, "data-stop": stoppable || undefined, onClick: stoppable ? () => onStop() : onClick, className: cx("tg-button", `tg-button--${variant}`, size !== "lg" && `tg-button--${size}`, className), ...rest, children: busy && size.startsWith("icon") ? spin : (_jsxs(_Fragment, { children: [spin, children] })) }));
});
/** The busy ring (decided Dec 5, from Tangi Voice's sentence card): a thin ring the size of the icon it stands in
 *  for, spinning, or filling up with `progress` (0 to 1). With `stop`, a small filled square shows inside it while its
 *  button is pointed at or focused, saying a click stops it. `Button busy` draws it; use it alone in your own button. */
export function BusyRing({ size = 18, progress, stop }) {
    const r = 7.25;
    const c = 2 * Math.PI * r;
    const done = progress == null ? 0.28 : Math.max(0, Math.min(1, progress));
    return (_jsxs("span", { "aria-hidden": true, className: "tg-busy-ring", "data-spin": progress == null || undefined, style: { width: size, height: size }, children: [_jsxs("svg", { viewBox: "0 0 18 18", children: [_jsx("circle", { cx: "9", cy: "9", r: r, className: "tg-busy-ring__track" }), _jsx("circle", { cx: "9", cy: "9", r: r, className: "tg-busy-ring__arc", strokeDasharray: c, strokeDashoffset: c * (1 - done) })] }), stop && _jsx("span", { className: "tg-busy-ring__stop" })] }));
}
/** Buttons joined in a row (Archive | Report | Snooze): only the ends are rounded. */
export function ButtonGroup({ className, ...rest }) {
    return _jsx("div", { role: "group", className: cx("tg-button-group", className), ...rest });
}
/** Big option tile with a tinted icon well, e.g. Record / System audio / Upload on the opening screen. */
/** @deprecated An old exploration (a big choice between ways to start). Use `StartPills` with `selected` (choice pills). */
export const Tile = forwardRef(function Tile({ icon: I, label, description, active, className, type = "button", ...rest }, ref) {
    return (_jsxs("button", { ref: ref, type: type, "data-active": active || undefined, className: cx("tg-tile", className), ...rest, children: [_jsx("span", { className: "tg-tile__icon", children: _jsx(I, { size: 20 }) }), _jsxs("span", { className: "tg-tile__text", children: [_jsx("span", { children: label }), description && _jsx("span", { className: "tg-tile__description", children: description })] })] }));
});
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
 *  still works and draws Tangi too. `playing` rings it in the accent (decided Dec 5: "Button and ring"); `muted` greys
 *  it out; `badge` sits on its top-right edge. A picture that plays when clicked is an `AvatarPlay`. */
export function Avatar(props) {
    const { size = 32, playing, muted, badge, alt = "", className } = props;
    const noPicture = props.kind === "orb" && !props.src;
    const kind = noPicture ? "fruit" : props.kind === "orb" ? "photo" : (props.kind ?? "photo");
    // A fruit friend isn't round, so its playing ring traces its own outline (decided Dec 5): an SVG filter grows its
    // shape by 2 px (the gap, left see-through) and 4 px, and paints the difference in the accent.
    const ringId = `tg-ring${useId().replace(/:/g, "")}`;
    const traced = kind === "fruit" && playing !== undefined;
    const pic = (_jsx("img", { src: noPicture ? TANGI_PICTURE : props.src, alt: alt, width: size, height: size, draggable: false, "data-muted": muted || undefined, "data-traced": traced || undefined, style: traced ? { "--tg-ring": `url(#${ringId})` } : undefined, className: cx("tg-avatar", `tg-avatar--${kind}`, badge == null && playing === undefined && className) }));
    if (badge == null && playing === undefined)
        return pic;
    return (_jsxs("span", { className: cx("tg-avatar-wrap", className), "data-playing": playing || undefined, "data-traced": traced || undefined, children: [traced && (_jsx("svg", { className: "tg-avatar__ring", "aria-hidden": true, width: "0", height: "0", children: _jsxs("filter", { id: ringId, x: "-25%", y: "-25%", width: "150%", height: "150%", colorInterpolationFilters: "sRGB", children: [_jsx("feGaussianBlur", { in: "SourceAlpha", stdDeviation: "1.4", result: "gapBlur" }), _jsx("feComponentTransfer", { in: "gapBlur", result: "gap", children: _jsx("feFuncA", { type: "linear", slope: "50", intercept: "-3.35" }) }), _jsx("feGaussianBlur", { in: "SourceAlpha", stdDeviation: "2.6", result: "outerBlur" }), _jsx("feComponentTransfer", { in: "outerBlur", result: "outer", children: _jsx("feFuncA", { type: "linear", slope: "50", intercept: "-2.6" }) }), _jsx("feComposite", { in: "outer", in2: "gap", operator: "out", result: "band" }), _jsx("feFlood", { className: "tg-avatar__ring-colour" }), _jsx("feComposite", { in2: "band", operator: "in", result: "ring" }), _jsxs("feMerge", { children: [_jsx("feMergeNode", { in: "ring" }), _jsx("feMergeNode", { in: "SourceGraphic" })] })] }) })), pic, badge != null && _jsx("span", { className: "tg-avatar__badge", children: badge })] }));
}
/** A voice's picture that plays it when clicked ("Button and ring", decided Dec 5): a small white button with the
 *  accent play glyph shows on hover and focus, and while it plays the picture gets the accent ring and the button shows
 *  Stop. `busy` (the voice is being made) shows a Spinner in the button. Photos, covers and fruit look the same. */
export function AvatarPlay({ playing = false, busy, label, onClick, className, ...avatar }) {
    return (_jsxs("button", { type: "button", onClick: onClick, "aria-label": playing || busy ? `Stop ${label}` : `Play ${label}`, title: playing || busy ? "Stop" : "Play", "data-on": playing || busy || undefined, className: cx("tg-avatar-play", className), children: [_jsx(Avatar, { ...avatar, playing: playing }), _jsx("span", { className: "tg-avatar-play__button", "aria-hidden": true, children: busy ? _jsx(BusyRing, { size: 14 }) : playing ? _jsx(Stop, { variant: "filled", size: 12 }) : _jsx(Play, { variant: "filled", size: 12 }) })] }));
}

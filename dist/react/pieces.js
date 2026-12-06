import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// Pieces brought in from Tangi Voice: tiles, rails, pills, menus, the script box, recording bars.
import { forwardRef, useEffect, useLayoutEffect, useMemo, useRef, useState, } from "react";
import { createPortal } from "react-dom";
import { HourglassIcon } from "@hugeicons/core-free-icons";
import { cx, Button } from "./components.js";
import { OptionCheck, Picked, SearchField } from "./controls.js";
import { CaretDown, CaretRight, Check, Info, Stop, Trash, icon } from "./icons.js";
import { Tooltip } from "./tooltip.js";
import { PickerTrigger } from "./picker.js";
import { EDGE, GAP, fitMenuWidth, moveBetweenRows, useAnchoredMenu, withTip } from "./anchor.js";
import { scriptProps } from "./catalog.js";
import { useSlide } from "./slide.js";
const Hourglass = icon(HourglassIcon, "Hourglass");
/** One colour theme as a tiny window: a top bar, a card with two lines, the soft dot beside the strong button.
 *  Picked, it gets the accent ring and a light tick on the button. Put several in `ThemeTiles`. */
export function ThemeTile({ name, colors, selected = false, className, style, type = "button", ...rest }) {
    const vars = {
        "--tg-theme-strong": colors.strong,
        "--tg-theme-soft": colors.soft ?? `color-mix(in srgb, ${colors.strong} 35%, var(--tangi-app-box))`,
        ...style,
    };
    return (_jsxs("button", { type: type, role: "radio", "aria-checked": selected, className: cx("tg-pick-tile tg-theme-tile", className), style: vars, ...rest, children: [_jsxs("span", { className: "tg-pick-tile__preview", "aria-hidden": true, children: [_jsx("span", { className: "tg-theme-tile__card" }), _jsxs("span", { className: "tg-theme-tile__swatches", children: [_jsx("span", { className: "tg-theme-tile__soft" }), _jsx("span", { className: "tg-theme-tile__strong", children: selected && _jsx(Check, { size: 14, weight: "bold" }) })] })] }), _jsx("span", { children: name })] }));
}
/** The Look tiles' frame with any picture inside (decided Dec 5, from Tangi Flags): a 68 px picture above its name, an
 *  accent ring when picked. For one of a few looks where a small picture shows the difference (flag palettes, card
 *  styles). Colour themes and menu layouts have their own: ThemeTile and LayoutTile. Put them in `PickTiles`. */
export function PickTile({ name, selected = false, className, children, type = "button", ...rest }) {
    return (_jsxs("button", { type: type, role: "radio", "aria-checked": selected, className: cx("tg-pick-tile", className), ...rest, children: [_jsx("span", { className: "tg-pick-tile__preview tg-pick-tile__picture", "aria-hidden": true, children: children }), _jsx("span", { children: name })] }));
}
/** A row of `PickTile`s (a radio group), two to four across. */
export function PickTiles({ label, className, ...rest }) {
    return _jsx("div", { role: "radiogroup", "aria-label": label, className: cx("tg-pick-tiles tg-pick-tiles--wide", className), ...rest });
}
/** A row of `ThemeTile`s (a radio group). */
export function ThemeTiles({ label = "Theme", className, ...rest }) {
    return _jsx("div", { role: "radiogroup", "aria-label": label, className: cx("tg-pick-tiles tg-pick-tiles--themes", className), ...rest });
}
const LAYOUT_NAMES = { side: "Side", top: "Top", dock: "Dock", floatie: "Floatie" };
const fill = (v) => ({ fill: `var(--tg-lt-${v})` });
const CARD_W = 40;
const CARD_H = 14;
/** The page's content, the same in every layout: a card with two lines, centred in the area given. */
function PageCard({ x, y, w, h }) {
    const cx0 = x + (w - CARD_W) / 2;
    const cy0 = y + (h - CARD_H) / 2;
    return (_jsxs(_Fragment, { children: [_jsx("rect", { x: cx0, y: cy0, width: CARD_W, height: CARD_H, rx: "2.5", style: fill("box") }), _jsx("rect", { x: cx0 + 4, y: cy0 + 4.2, width: "24", height: "2.2", rx: "1.1", style: fill("line") }), _jsx("rect", { x: cx0 + 4, y: cy0 + 8.4, width: "16", height: "2.2", rx: "1.1", style: fill("line") })] }));
}
const dot = (x, y, on = false) => _jsx("circle", { cx: x, cy: y, r: on ? 1.9 : 1.6, style: fill(on ? "on" : "dot") }, `${x}-${y}`);
/** The compact look (decided Nov 17): one page colour with a thin line where the menu ends, like the app itself.
 *  Tiles are wider than 2:1, so the drawing fits by height and the page colour fills the sides. Side and Floatie draw
 *  the menu in its own layer pinned to the left edge, with the card centred in the room the menu leaves. */
function LayoutDrawing({ kind }) {
    if (kind === "side" || kind === "floatie") {
        const shift = kind === "side" ? 7 : 0;
        return (_jsxs(_Fragment, { children: [_jsx("svg", { viewBox: "0 0 80 40", preserveAspectRatio: "xMinYMid meet", overflow: "visible", "aria-hidden": true, children: kind === "side" ? (_jsxs(_Fragment, { children: [_jsx("rect", { x: "13.5", y: "-40", width: ".7", height: "120", style: fill("line") }), _jsx("rect", { x: "3", y: "4", width: "8", height: "7", rx: "3.5", style: fill("pill") }), dot(7, 7.5, true), [14, 19.5, 25].map((y) => dot(7, y))] })) : (_jsxs(_Fragment, { children: [_jsx("circle", { cx: "7", cy: "6.5", r: "3.5", style: fill("on") }), _jsx("rect", { x: "3.5", y: "12", width: "20", height: "17.5", rx: "3", style: fill("box") }), _jsx("rect", { x: "5", y: "13.5", width: "17", height: "5", rx: "2", style: fill("pill") }), [16, 21, 26].map((y, i) => (_jsx("rect", { x: "7", y: y - 0.9, width: i === 0 ? 10 : 11, height: "1.8", rx: ".9", style: fill(i === 0 ? "on" : "dot") }, y)))] })) }), _jsx("svg", { viewBox: "0 0 80 40", preserveAspectRatio: "xMidYMid meet", overflow: "visible", "aria-hidden": true, children: _jsx(PageCard, { x: shift, y: 0, w: 80, h: 40 }) })] }));
    }
    return (_jsxs("svg", { viewBox: "0 0 80 40", preserveAspectRatio: "xMidYMid meet", overflow: "visible", "aria-hidden": true, children: [kind === "top" && (_jsxs(_Fragment, { children: [_jsx("rect", { x: "28", y: "2", width: "9", height: "7", rx: "3.5", style: fill("pill") }), dot(32.5, 5.5, true), [39, 44.5, 50].map((x) => dot(x, 5.5)), _jsx("rect", { x: "-80", y: "10.5", width: "240", height: ".7", style: fill("line") }), _jsx(PageCard, { x: 0, y: 11.2, w: 80, h: 28.8 })] })), kind === "dock" && (_jsxs(_Fragment, { children: [_jsx(PageCard, { x: 0, y: 0, w: 80, h: 30 }), _jsx("rect", { x: "27", y: "30", width: "26", height: "7", rx: "3.5", style: fill("box") }), _jsx("rect", { x: "28.5", y: "31", width: "8", height: "5", rx: "2.5", style: fill("pill") }), dot(32.5, 33.5, true), [38.5, 44, 49.5].map((x) => dot(x, 33.5))] }))] }));
}
/** Where the menu sits (Side, Top, Dock, Floatie), drawn small in the current theme, the same height as a theme tile.
 *  Every kind draws the same page card. Picked, it gets the accent ring. Put several in `LayoutTiles`. */
export function LayoutTile({ kind, name, selected = false, className, type = "button", ...rest }) {
    return (_jsxs("button", { type: type, role: "radio", "aria-checked": selected, className: cx("tg-pick-tile tg-layout-tile", className), ...rest, children: [_jsx("span", { className: "tg-pick-tile__preview", children: _jsx(LayoutDrawing, { kind: kind }) }), _jsx("span", { children: name ?? LAYOUT_NAMES[kind] })] }));
}
/** A row of `LayoutTile`s (a radio group). */
export function LayoutTiles({ label = "Layout", className, ...rest }) {
    return _jsx("div", { role: "radiogroup", "aria-label": label, className: cx("tg-pick-tiles tg-pick-tiles--wide", className), ...rest });
}
/** The menu down the left for four or five main places: 22 px icons with their names under them. `logo` sits on top,
 *  `footer` (a `RailButton`, usually Settings) at the bottom. */
export function Rail({ items, value, onChange, look = "peach", logo, footer, label = "Main", className, style, }) {
    return (_jsxs("nav", { "aria-label": label, "data-look": look, "data-slide-root": "", className: cx("tg-rail", className), style: style, children: [logo && _jsx("div", { className: "tg-rail__logo", children: logo }), items.map(({ id, label: name, icon: I, activeIcon, keys }) => {
                const on = id === value;
                const Shown = on && activeIcon ? activeIcon : I;
                return (_jsxs("button", { type: "button", className: "tg-rail__item", "aria-current": on ? "page" : undefined, "data-keys": keys, onClick: () => onChange(id), children: [_jsxs("span", { className: "tg-rail__pill", children: [on && _jsx(SlidePill, { id: "rail-pill", dep: value, radius: 18 }), _jsx(Shown, { size: 22 })] }), name, on && (look === "line" || look === "dot") && _jsx(SlideMark, { className: "tg-rail__mark", dep: value })] }, id));
            }), footer && (_jsxs(_Fragment, { children: [_jsx("div", { className: "tg-rail__spacer" }), footer] }))] }));
}
/** The chosen place's pill: it slides from the old place to the new one whenever `dep` changes. Its colour comes from
 *  the nav's `data-look` (--tg-pick). */
export function SlidePill({ id, dep, radius, className }) {
    const ref = useSlide(id, dep, radius);
    return _jsx("span", { ref: ref, "aria-hidden": true, className: cx("tg-slide-pill", className), style: { borderRadius: radius } });
}
/** The Line or Dot look's mark beside or under the chosen place; it slides between places too. */
export function SlideMark({ dep, className }) {
    const ref = useSlide("nav-mark", dep, 9999);
    return _jsx("span", { ref: ref, "aria-hidden": true, className: cx("tg-slide-mark", className) });
}
/** An icon-only place in a `Rail` (Settings at the bottom): a 40 px square marked like the rail's items. */
export const RailButton = forwardRef(function RailButton({ label, current, className, type = "button", ...rest }, ref) {
    return _jsx("button", { ref: ref, type: type, "aria-label": label, title: label, "aria-current": current ? "page" : undefined, className: cx("tg-rail__button", className), ...rest });
});
// ---------- Start pill ----------
/** A white pill with a tinted round well and a short label. No subtitle. Put them in `StartPills`.
 *  - A way in (Record / System audio / Upload): `icon` and `onClick`.
 *  - One of a few choices (the first run's theme and colour): add `selected` (true or false) and it becomes a radio;
 *    the picked one takes the selected row colour and its icon fills.
 *  - A colour choice: `swatch` (a CSS colour) instead of `icon`; the well is tinted in that colour with a dot of it.
 *  - `hideLabel`: a 56 px circle with no words; the label becomes its name and tooltip. With `swatch` it is one
 *    40 px dot on the plain pill (no tinted well), as big as a named pill's circle. A row of these stays on one line. */
export const StartPill = forwardRef(function StartPill({ icon: I, swatch, label, selected, hideLabel, className, style, type = "button", ...rest }, ref) {
    const name = typeof label === "string" ? label : undefined;
    const choice = selected !== undefined;
    const vars = swatch ? { "--tg-swatch": swatch, ...style } : style;
    return (_jsxs("button", { ref: ref, type: type, role: choice ? "radio" : undefined, "aria-checked": choice ? selected : undefined, className: cx("tg-start-pill", swatch && "tg-start-pill--swatch", hideLabel && "tg-start-pill--well-only", className), style: vars, "aria-label": hideLabel ? name : undefined, title: hideLabel ? name : undefined, ...rest, children: [_jsx("span", { className: "tg-start-pill__well", "aria-hidden": true, children: swatch ? _jsx("span", { className: "tg-start-pill__dot" }) : I && _jsx(I, { size: 20, weight: selected ? "fill" : "regular" }) }), !hideLabel && label] }));
});
/** A row of `StartPill`s. Give it `label` when the pills are choices, so it reads as one radio group. */
export function StartPills({ label, className, ...rest }) {
    return _jsx("div", { role: label ? "radiogroup" : undefined, "aria-label": label, className: cx("tg-start-pills", className), ...rest });
}
// ---------- Card with Tangi on top ----------
/** A card with Tangi (or any art) on its top edge: centred 18 px lines on a plain card, like a script someone reads
 *  aloud. The card tucks 20 px under the art, so Tangi sits in front of its top edge (decided Dec 5; give Tangi
 *  `height={84}`). New lines in the text are kept (a blank
 *  line starts a new paragraph). `art` sits on the top edge (the tangerines); `action` in the top-right corner (the
 *  script's language). `dim` fades it while the mic wakes up. */
export function TangiCard({ art, action, dim, className, children, ...rest }) {
    return (_jsxs("div", { className: cx("tg-story", className), ...rest, children: [art && _jsx("div", { className: "tg-story__art", children: art }), _jsxs("div", { className: "tg-story__card", children: [action && _jsx("div", { className: "tg-story__action", children: action }), _jsx("div", { className: "tg-story__text", "data-dim": dim || undefined, children: children })] })] }));
}
/** @deprecated Old name of `TangiCard`. */
export const StoryCard = TangiCard;
// ---------- Recording bars ----------
const BAR_SHAPE = [0.55, 0.72, 0.86, 1, 0.86, 0.72, 0.55];
const BAR_MIN = 20;
const barMax = (i) => (i === 3 ? 76 : 46);
/** @deprecated An old exploration (Dec 5): Tangi Voice records with the mascot's `VoiceBars`. Not shown in the showcase.
 *  Seven tangerine bars that move while the mic listens, with Cancel and Stop recording (the primary button) under
 *  them. Give `level` (0 to 1, the mic's loudness) to move them with the voice; without it they breathe gently.
 *  Still when the system asks for reduced motion. */
export function RecordingBars({ level, onStop, onCancel, stopLabel = "Stop recording", cancelLabel = "Cancel", className, }) {
    const idle = level === undefined;
    const l = Math.min(1, Math.max(0, level ?? 0));
    return (_jsxs("div", { role: "group", "aria-label": "Recording", className: cx("tg-rec", className), children: [_jsx("div", { className: "tg-rec__bars", "data-idle": idle || undefined, "aria-hidden": true, children: BAR_SHAPE.map((s, i) => {
                    const span = barMax(i) - BAR_MIN;
                    const vars = idle
                        ? { "--tg-bar-lo": `${BAR_MIN + span * s * 0.3}px`, "--tg-bar-hi": `${BAR_MIN + span * s * 0.85}px`, "--tg-bar-h": `${BAR_MIN + span * s * 0.55}px`, animationDelay: `${i * 130}ms` }
                        : { "--tg-bar-h": `${BAR_MIN + span * s * l}px` };
                    return _jsx("span", { className: "tg-rec__bar", style: vars }, i);
                }) }), _jsxs("div", { className: "tg-rec__actions", children: [onCancel && (_jsx(Button, { variant: "secondary", onClick: onCancel, children: cancelLabel })), _jsxs(Button, { variant: "primary", onClick: onStop, children: [_jsx(Stop, {}), " ", stopLabel] })] })] }));
}
// ---------- Script box ----------
/** The one big place people type what to say: a white card with 18 px text and a footer for its controls (`footer`
 *  on the left: voice, quality, language; `actions` on the right: feeling, pause, Make clip). Pass `children` to use
 *  your own editor (give it `tg-script-box__text`) instead of the plain textarea. `boxRef` reaches the box itself (to
 *  measure it), with or without your own editor. */
export const ScriptBox = forwardRef(function ScriptBox({ footer, actions, children, boxClassName, boxStyle, boxRef, className, rows = 4, ...rest }, ref) {
    return (_jsxs("div", { ref: boxRef, className: cx("tg-script-box tg-on-box", boxClassName), style: boxStyle, children: [children ?? _jsx("textarea", { ref: ref, rows: rows, className: cx("tg-script-box__text", className), ...rest }), (footer || actions) && (_jsxs("div", { className: "tg-script-box__footer", children: [footer, actions && _jsx("div", { className: "tg-script-box__actions", children: actions })] }))] }));
});
/** A pause's label: "No pause", "0.5 s", "1 s". */
export const pauseLabel = (s) => (s <= 0 ? "No pause" : `${+s.toFixed(2)} s`);
const escapeHtml = (t) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
/** A pause pill as an HTML string, for an editor that builds its HTML itself (a contenteditable box). Looks the same as
 *  `PausePill`. `open` lights it while its menu is open; `still` for text you can't change; `small` on a clip's wave.
 *  `editing` hides it (keeping its room) while a `PauseLengthField` drawn over it takes its place. */
/**
 * One space each side of a pill, like a word. Pass the character just before and after the pill ("" at a line's start
 * or end, null for another pill). Spread the result on the pill: a side gets data-gap-before / -after when no space
 * was typed there. Between two touching pills only the first gets the gap, so it's never two.
 */
export const pillGaps = (prev, next) => ({
    "data-gap-before": prev !== null && prev !== "" && !/\s/.test(prev) ? "" : undefined,
    "data-gap-after": next !== "" && (next === null || !/\s/.test(next)) ? "" : undefined,
});
/** pillGaps for pills already in an editable box: sets both attributes from what's beside each pill. Run it after every change. */
export function markPillGaps(root) {
    const PILL = ".tg-pause-pill, .tg-feeling-pill";
    const pills = [...root.querySelectorAll(PILL)];
    if (!pills.length)
        return;
    const isPill = (n) => n instanceof HTMLElement && n.matches(PILL);
    const block = (n) => n instanceof HTMLElement && getComputedStyle(n).display === "block";
    const side = (pill, dir) => {
        let n = pill;
        for (;;) {
            let sib = dir < 0 ? n.previousSibling : n.nextSibling;
            while (!sib) {
                n = n.parentNode;
                if (!n || n === root || block(n))
                    return "";
                sib = dir < 0 ? n.previousSibling : n.nextSibling;
            }
            if (isPill(sib))
                return null;
            if (sib.nodeName === "BR" || block(sib))
                return "";
            const t = sib.textContent ?? "";
            if (t)
                return dir < 0 ? t.slice(-1) : t[0];
            n = sib;
        }
    };
    for (const p of pills) {
        const g = pillGaps(side(p, -1), side(p, 1));
        p.toggleAttribute("data-gap-before", g["data-gap-before"] !== undefined);
        p.toggleAttribute("data-gap-after", g["data-gap-after"] !== undefined);
    }
}
export function pausePillHtml(seconds, { open, still, small, editing } = {}) {
    const cls = cx("tg-pause-pill", still && "tg-pause-pill--still", small && "tg-pause-pill--small");
    return `<span contenteditable="false" dir="ltr" class="${cls}" data-seconds="${escapeHtml(String(seconds))}"${open ? " data-open" : ""}${editing ? " data-editing" : ""}>${escapeHtml(pauseLabel(seconds))}</span>`;
}
const capital = (w) => w.charAt(0).toUpperCase() + w.slice(1);
/** A feeling pill as an HTML string, for a contenteditable box: one piece holding only the emoji, the word drawn by CSS
 *  from `data-word` (so the text inside stays one character). `look: "emoji"` drops the word. Looks the same as
 *  `FeelingPill`. */
export function feelingPillHtml(id, word, emoji, look = "pill", { open, still } = {}) {
    const cls = cx("tg-feeling-pill", look === "emoji" && "tg-feeling-pill--emoji", still && "tg-feeling-pill--still");
    return `<span contenteditable="false" class="${cls}" data-feeling="${escapeHtml(id)}" data-word="${escapeHtml(word)}" title="${escapeHtml(capital(word))}"${open ? " data-open" : ""}>${escapeHtml(emoji)}</span>`;
}
/** "1.5", "1,5 s", ".6", "2s" as seconds (0 to `max`); anything else is undefined. */
export function parsePauseSeconds(text, max = 10) {
    const m = text.trim().match(/^(\d+(?:[.,]\d+)?|[.,]\d+)\s*s?$/i);
    return m ? Math.min(max, Math.max(0, parseFloat(m[1].replace(",", ".")))) : undefined;
}
/** A pause pill turned into a small number field, to type a length in seconds: same height and colours, as wide as
 *  what's typed, with "s" after it (not when `small`). Enter or leaving the field keeps a new length (`onCommit`); Esc,
 *  an unchanged length or something that isn't a number calls `onCancel`. Draw it in place of the pill; if it floats
 *  over the pill instead, mark the pill `data-editing` (or `pausePillHtml(s, { editing: true })`) to hide it meanwhile. */
export function PauseLengthField({ seconds, small, max = 10, autoFocus = true, commitOnBlur = true, onCommit, onCancel, className, style, }) {
    const shown = seconds > 0 ? String(+seconds.toFixed(2)) : "";
    const [typed, setTyped] = useState(shown);
    const field = useRef(null);
    const done = useRef(false);
    useEffect(() => {
        if (!autoFocus)
            return;
        field.current?.focus();
        field.current?.select();
    }, [autoFocus]);
    const finish = (keep, fromBlur = false) => {
        if (done.current)
            return;
        const s = keep ? parsePauseSeconds(typed, max) : undefined;
        const changed = s !== undefined && typed.trim() !== shown;
        // Leaving an unchanged field doesn't end the edit, so focus can come back (e.g. after clicking a menu under it).
        if (fromBlur && !changed)
            return;
        done.current = true;
        if (changed)
            onCommit(s);
        else
            onCancel();
    };
    return (_jsxs("label", { dir: "ltr", className: cx("tg-pause-pill tg-pause-pill--edit", small && "tg-pause-pill--small", className), "data-open": true, style: style, children: [_jsx("span", { className: "tg-pause-pill__size", "data-value": typed || "0", children: _jsx("input", { ref: field, value: typed, inputMode: "decimal", size: 1, maxLength: 5, "aria-label": "Pause length in seconds", onChange: (e) => setTyped(e.target.value), onBlur: () => commitOnBlur && finish(true, true), onKeyDown: (e) => {
                        if (e.key === "Enter")
                            (e.preventDefault(), finish(true));
                        else if (e.key === "Escape")
                            (e.preventDefault(), e.stopPropagation(), finish(false));
                    } }) }), !small && _jsx("span", { "aria-hidden": true, children: "s" })] }));
}
/** A pause inside the text, shown as its length ("1 s"). A button when it has `onClick` (to change it), plain otherwise.
 *  `still` for text you can't change (no hover); `small` on a clip's wave. `editing` turns it into a `PauseLengthField`
 *  in place, with `onCommit` and `onCancel`. */
export function PausePill({ seconds, open, still, small, editing, onCommit, onCancel, className, onClick, ...rest }) {
    if (editing)
        return _jsx(PauseLengthField, { seconds: seconds, small: small, className: className, onCommit: (s) => onCommit?.(s), onCancel: () => onCancel?.() });
    const props = { dir: "ltr", className: cx("tg-pause-pill", still && "tg-pause-pill--still", small && "tg-pause-pill--small", className), "data-seconds": seconds, "data-open": open || undefined, ...rest };
    return onClick ? (_jsx("button", { type: "button", onClick: onClick, "aria-label": `Pause, ${pauseLabel(seconds)}`, ...props, children: pauseLabel(seconds) })) : (_jsx("span", { ...props, children: pauseLabel(seconds) }));
}
/** "Said your way" and other small labels in the pause pill's colours, at 12 px: on a sentence's card, beside its text. */
export function SaidPill({ className, ...rest }) {
    return _jsx("span", { className: cx("tg-said-pill", className), ...rest });
}
/** A laugh or sigh inside the text: its emoji and word in the pause pill's colours, drawn the same way as
 *  `feelingPillHtml` (the word comes from CSS). `emojiOnly` drops the word; `id` goes in `data-feeling` (the word if not
 *  given). */
export function FeelingPill({ emoji, word, id, emojiOnly, open, still, className, onClick, ...rest }) {
    const props = {
        className: cx("tg-feeling-pill", emojiOnly && "tg-feeling-pill--emoji", still && "tg-feeling-pill--still", className),
        "data-feeling": id ?? word,
        "data-word": word,
        "data-open": open || undefined,
        title: capital(word),
        ...rest,
    };
    return onClick ? (_jsx("button", { type: "button", onClick: onClick, "aria-label": capital(word), ...props, children: emoji })) : (_jsx("span", { ...props, children: emoji }));
}
// ---------- Menus with a title and leading media ----------
/** The small title on top of a menu ("Add a feeling", "Your voices"). */
export function MenuTitle({ children }) {
    return _jsx("div", { className: "tg-menu__title", children: children });
}
/** A menu drawn in place (a popover card with menu rows), with an optional title. Up, Down, Home and End move between
 *  its rows; Enter or Space picks one. For a menu that opens from a trigger, put the same rows in `Menu` or `Popover`. */
export const MenuPanel = forwardRef(function MenuPanel({ title, width = 224, role = "menu", className, style, children, onKeyDown, ...rest }, ref) {
    return (_jsxs("div", { ref: ref, role: role, "aria-label": typeof title === "string" ? title : undefined, className: cx("tg-popover tg-menu", className), style: { width, ...style }, onKeyDown: (e) => (onKeyDown?.(e), moveBetweenRows(e, e.currentTarget)), ...rest, children: [title && _jsx(MenuTitle, { children: title }), children] }));
});
/** One row in a `MenuPanel`: leading `media` (an 18 px icon or emoji, or a 28 px avatar with `avatar`), the name, then
 *  optional `meta` and `about` lines. `selected` is the pick (row tint plus Picked); `active` is the keyboard
 *  highlight; `end` holds marks such as `PersonalUse`; `caret` shows that it opens a second level. `action` is a button
 *  of its own before the Picked mark (a `MenuRowAction`, e.g. delete): clicking it doesn't pick the row, and the row
 *  becomes a focusable element that isn't a button (a button can't hold one), still picked with Enter or Space. */
export const MenuRow = forwardRef(function MenuRow({ media, avatar, meta, about, selected, active, end, caret, action, role = "menuitemradio", disabled, className, children, onClick, onKeyDown, ...rest }, ref) {
    const lines = meta != null || about != null;
    const shared = {
        role,
        "aria-checked": role === "menuitemradio" ? !!selected : undefined,
        "aria-selected": role === "option" ? !!selected : undefined,
        "aria-disabled": disabled || undefined,
        "data-active": active || undefined,
        className: cx("tg-menu__item", lines && "tg-menu__item--lines", className),
    };
    const inside = (_jsxs(_Fragment, { children: [media != null && (_jsx("span", { "aria-hidden": true, className: cx("tg-menu__media", avatar && "tg-menu__media--avatar"), children: media })), lines ? (_jsxs("span", { className: "tg-menu__lines", children: [_jsx("span", { className: "tg-menu__name", children: children }), meta != null && _jsx("span", { className: "tg-menu__meta", children: meta }), about != null && _jsx("span", { className: "tg-menu__about", children: about })] })) : (_jsx("span", { className: "tg-menu__label", children: children })), (end || action != null || selected || caret) && (_jsxs("span", { className: "tg-menu__end", children: [end, action != null && (_jsx("span", { className: "tg-menu__action", onClick: (e) => e.stopPropagation(), onKeyDown: (e) => (e.key === "Enter" || e.key === " ") && e.stopPropagation(), children: action })), selected && _jsx(Picked, {}), caret && _jsx(CaretRight, {})] }))] }));
    if (action != null) {
        const { type: _type, ...divRest } = rest;
        return (_jsx("div", { ref: ref, tabIndex: disabled ? -1 : 0, ...shared, ...divRest, onClick: disabled ? undefined : onClick, onKeyDown: (e) => {
                onKeyDown?.(e);
                if (e.defaultPrevented || e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " "))
                    return;
                e.preventDefault();
                e.currentTarget.click();
            }, children: inside }));
    }
    return (_jsx("button", { ref: ref, type: "button", ...shared, onClick: disabled ? undefined : onClick, onKeyDown: onKeyDown, ...rest, children: inside }));
});
/** A small round icon button inside a `MenuRow` (its `action`): delete, edit. `label` names it and shows on hover. */
export const MenuRowAction = forwardRef(function MenuRowAction({ label, className, children, ...rest }, ref) {
    return withTip(_jsx("button", { ref: ref, type: "button", "aria-label": label, className: cx("tg-menu__action-button", className), ...rest, children: children }), label);
});
/** Tangi Voice's nine feelings. */
export const FEELINGS = [
    { id: "laugh", name: "Laugh", emoji: "😂" },
    { id: "chuckle", name: "Chuckle", emoji: "😄" },
    { id: "sigh", name: "Sigh", emoji: "😮‍💨" },
    { id: "gasp", name: "Gasp", emoji: "😲" },
    { id: "groan", name: "Groan", emoji: "😩" },
    { id: "shush", name: "Shush", emoji: "🤫" },
    { id: "sniff", name: "Sniff", emoji: "🤧" },
    { id: "cough", name: "Cough", emoji: "😷" },
    { id: "clear throat", name: "Clear throat", emoji: "🗣️" },
];
/** Add or change a feeling: each one with its emoji, the current one picked. With `onRemove`, the picked row gets a
 *  trash button to take the feeling out. Panel props (ref, role, aria-label, tabIndex, className, style) pass through,
 *  so an app can place it at the caret. */
export const FeelingsMenu = forwardRef(function FeelingsMenu({ title = "Add a feeling", feelings = FEELINGS, value, onPick, onRemove, removeLabel = "Remove feeling", ...panel }, ref) {
    return (_jsx(MenuPanel, { ref: ref, title: title, ...panel, children: feelings.map((f) => {
            const picked = f.id === value;
            return (_jsx(MenuRow, { media: f.emoji, selected: picked, onClick: () => onPick(f.id), action: picked && onRemove ? (_jsx(MenuRowAction, { label: removeLabel, onClick: onRemove, children: _jsx(Trash, { size: 16 }) })) : undefined, children: f.name }, f.id));
        }) }));
});
/** Quick inserts while typing: the feelings and pauses matching what follows a colon. `active` is the row Enter adds
 *  (marked `data-active`, so it can be scrolled into view). `rowRole="option"` makes it a listbox, for when the caret
 *  stays in the text. Panel props pass through. */
export const ColonMenu = forwardRef(function ColonMenu({ items, active = 0, onActive, onPick, rowRole = "menuitem", role, ...panel }, ref) {
    const feelings = items.filter((i) => i.kind === "feeling");
    const pauses = items.filter((i) => i.kind === "pause");
    const row = (item, i) => (_jsx(MenuRow, { role: rowRole, active: i === active, "aria-selected": rowRole === "option" ? i === active : undefined, media: item.kind === "feeling" ? item.feeling.emoji : _jsx(Hourglass, { size: 18 }), onPointerEnter: () => onActive?.(i), onMouseDown: rowRole === "option" ? (e) => e.preventDefault() : undefined, onClick: () => onPick(item), children: item.kind === "feeling" ? item.feeling.name : item.seconds > 0 ? `Pause ${pauseLabel(item.seconds)}` : "No pause" }, item.kind === "feeling" ? item.feeling.id : `p${item.seconds}`));
    return (_jsxs(MenuPanel, { ref: ref, role: role ?? (rowRole === "option" ? "listbox" : "menu"), "aria-label": "Feelings and pauses", ...panel, children: [feelings.length > 0 && _jsx(MenuTitle, { children: "Feelings" }), feelings.map((f, i) => row(f, i)), pauses.length > 0 && _jsx(MenuTitle, { children: "Pause" }), pauses.map((p, i) => row(p, feelings.length + i))] }));
});
/** A licence limit on one option: a quiet info icon, with the words in its tooltip. */
export function PersonalUse({ note = "Free for personal use only." }) {
    return (_jsx(Tooltip, { label: note, children: _jsx("span", { className: "tg-personal-use", role: "img", "aria-label": note, children: _jsx(Info, { size: 18 }) }) }));
}
/** The same 4 px as a menu from its trigger (one gap for every menu, decided Dec 5). */
const FLYOUT_GAP = GAP;
/** The second level beside a row: lined up with the row, moved up just enough to stay in the window, on the side with
 *  room. Its ::before bridges the gap so moving across it doesn't close it. */
function Flyout({ row, label, width: given, again, children }) {
    const ref = useRef(null);
    const [pos, setPos] = useState({ visibility: "hidden" });
    const [side, setSide] = useState("right");
    useLayoutEffect(() => {
        const el = ref.current;
        const r = row.current;
        const panel = el?.offsetParent;
        if (!el || !r || !panel)
            return;
        // The menu width (200 or 256 px) unless one is given.
        const width = given ?? fitMenuWidth(el);
        el.style.width = `${width}px`;
        const p = panel.getBoundingClientRect();
        const first = el.querySelector('[role="option"]');
        const firstAt = first ? first.getBoundingClientRect().top - el.getBoundingClientRect().top : 0;
        const h = el.offsetHeight;
        let top = r.getBoundingClientRect().top - p.top - firstAt;
        // Kept in the window when the menu floats (a menu drawn in a page scrolls with it, so it just lines up).
        if (getComputedStyle(panel).position === "fixed") {
            const over = p.top + top + h - (innerHeight - EDGE);
            if (over > 0)
                top -= over;
            if (p.top + top < EDGE)
                top = EDGE - p.top;
        }
        // Beside the menu on the side with room (the right first); with room on neither, the roomier side, nudged in.
        const roomRight = innerWidth - EDGE - (p.right + FLYOUT_GAP);
        const roomLeft = p.left - FLYOUT_GAP - EDGE;
        const right = roomRight >= width || (roomLeft < width && roomRight >= roomLeft);
        const x = right ? p.right + FLYOUT_GAP : p.left - FLYOUT_GAP - width;
        setSide(right ? "right" : "left");
        setPos({ top, left: Math.min(Math.max(x, EDGE), innerWidth - EDGE - width) - p.left, width });
    }, [row, given, again]);
    return (_jsx("div", { ref: ref, role: "listbox", "aria-label": label, "data-side": side, className: "tg-popover tg-menu tg-quality__flyout", style: { width: given, ...pos }, children: children }));
}
function QualityRow({ o, value, model, isOpen, hasLevel, groups, title, flyoutWidth, onEnter, onClick, onPickModel, }) {
    const row = useRef(null);
    const picked = o.id === value && !o.disabled;
    const [unfolded, setUnfolded] = useState(new Set());
    const groupOpen = (i, g) => !g.foldable || (g.open ?? unfolded.has(i)) || (picked && g.options.some((m) => m.id === model));
    const fold = (i, g) => {
        const next = !groupOpen(i, g);
        g.onOpenChange?.(next);
        setUnfolded((u) => new Set(next ? [...u, i] : [...u].filter((x) => x !== i)));
    };
    return (_jsxs("div", { className: "tg-quality__row", onPointerEnter: onEnter, children: [_jsx(MenuRow, { ref: row, role: "option", selected: picked, active: isOpen && !picked, "aria-disabled": o.disabled || undefined, "aria-expanded": hasLevel ? isOpen : undefined, className: o.disabled ? "tg-quality__off" : undefined, about: _jsxs(_Fragment, { children: [o.disabled && o.disabledReason != null ? o.disabledReason : o.hint, o.cost != null && !o.disabled && _jsx("span", { className: "tg-menu__cost", children: o.cost })] }), caret: hasLevel, onClick: onClick, children: o.title }), isOpen && hasLevel && groups && groups.some((g) => g.options.length) && (_jsxs(Flyout, { row: row, label: typeof title === "string" ? title : `${o.title} models`, width: flyoutWidth, again: [...unfolded].join(), children: [title && _jsx(MenuTitle, { children: title }), groups.map((g, gi) => (_jsxs("div", { className: "tg-quality__group", children: [g.title &&
                                (g.foldable ? (_jsxs("button", { type: "button", className: "tg-menu__title tg-picker__fold", "aria-expanded": groupOpen(gi, g), onClick: () => fold(gi, g), children: [_jsxs("span", { children: [g.title, " ", !groupOpen(gi, g) && _jsxs("span", { className: "tg-picker__count", children: ["\u00B7 ", g.options.length] })] }), _jsx(CaretDown, { className: "tg-picker__caret", "data-open": groupOpen(gi, g) || undefined })] })) : (_jsx(MenuTitle, { children: g.title }))), groupOpen(gi, g) && g.options.map((m) => (_jsx(MenuRow, { role: "option", selected: picked && m.id === model, disabled: m.disabled || g.disabled || o.disabled, meta: [m.by, m.size].filter(Boolean).join(" · ") || undefined, about: m.about, end: m.personal && _jsx(PersonalUse, {}), onClick: () => onPickModel?.(m.id, o.id), children: m.name }, m.id)))] }, gi)))] }))] }));
}
/** Pick an option and, one level in, how it's made: pointing at a row (or clicking it) opens its models beside it, at
 *  once for the first row, after 150 ms when moving to another and closing 300 ms after the pointer leaves. Rows
 *  without a second level pick on click. Give each option its own `models` / `modelGroups` / `modelsTitle`, or keep the
 *  open row yourself with `open` + `onOpen` and pass `models` for it. Models free for personal use only carry
 *  `PersonalUse`. The picked row shows the tick and the ›, like every row with a second level. */
export const QualityMenu = forwardRef(function QualityMenu({ options, value, open, onOpen, onPick, models, modelGroups, model, onPickModel, modelsTitle, levels, width = 340, flyoutWidth, className, style }, ref) {
    const [peek, setPeek] = useState();
    const shown = open ?? peek;
    const later = useRef(undefined);
    useEffect(() => () => clearTimeout(later.current), []);
    const own = options.some((o) => o.models || o.modelGroups);
    const twoLevels = levels ?? (own || !!onOpen || !!models || !!modelGroups);
    const hasLevel = (o) => twoLevels && (own ? !!(o.models?.length || o.modelGroups?.length) : true);
    const groupsOf = (o) => o.modelGroups ?? (o.models ? [{ options: o.models }] : own ? undefined : (modelGroups ?? (models ? [{ options: models }] : undefined)));
    const show = (id) => {
        clearTimeout(later.current);
        setPeek(id);
        if (id)
            onOpen?.(id);
    };
    const soon = (id, wait) => {
        clearTimeout(later.current);
        later.current = window.setTimeout(() => show(id), wait);
    };
    return (_jsx(MenuPanel, { ref: ref, role: "listbox", "aria-label": "Quality", width: width, className: cx("tg-quality", className), style: style, onPointerLeave: () => twoLevels && soon(undefined, 300), children: options.map((o) => (_jsx(QualityRow, { o: o, value: value, model: model, isOpen: shown === o.id, hasLevel: hasLevel(o), groups: groupsOf(o), title: o.modelsTitle ?? modelsTitle, flyoutWidth: flyoutWidth, onEnter: () => (hasLevel(o) ? soon(o.id, shown === undefined || shown === o.id ? 0 : 150) : twoLevels && soon(undefined, 150)), onClick: () => (hasLevel(o) ? show(o.id) : !o.disabled && onPick?.(o.id)), onPickModel: onPickModel }, o.id))) }));
});
/**
 * Quality as a pill that opens a `QualityMenu`: `variant="outline"` in an editor, `variant="field"` for a full-width
 * row in a form (its menu as wide as it), or `size="sm"` with a `prefix` ("Quality") as a small chip. Picking a model in
 * the second level picks its row too. Placed like `Picker`.
 */
export function QualityPicker({ options, value, model, onPick, models, modelGroups, modelsTitle, levels, label = "Quality", placeholder = "…", variant = "outline", size = "lg", prefix, tooltip, disabled, disabledReason, width, flyoutWidth, align = "start", className, }) {
    const [open, setOpen] = useState(false);
    const trigger = useRef(null);
    const menu = useRef(null);
    const current = options.find((o) => o.id === value);
    const field = variant === "field";
    const close = (refocus = true) => {
        setOpen(false);
        if (refocus)
            trigger.current?.focus();
    };
    const style = useAnchoredMenu({
        open,
        anchor: () => trigger.current,
        menu,
        width: field ? "trigger" : width,
        align,
        max: 560,
        onClose: close,
        onOpen: () => (menu.current?.querySelector('[aria-selected="true"]') ?? menu.current?.querySelector('[role="option"]'))?.focus(),
    });
    return (_jsxs(_Fragment, { children: [withTip(_jsx(PickerTrigger, { ref: trigger, variant: variant, size: size, prefix: prefix, open: open, disabled: disabled, className: className, "aria-label": `${label}: ${current?.title ?? ""}`, "aria-haspopup": "listbox", "aria-expanded": open, onClick: () => setOpen((o) => !o), value: current?.title ?? placeholder }), disabled && disabledReason != null ? disabledReason : tooltip, field), open &&
                createPortal(_jsx(QualityMenu, { ref: menu, options: options, value: value, model: model, models: models, modelGroups: modelGroups, modelsTitle: modelsTitle, levels: levels, flyoutWidth: flyoutWidth, width: field ? undefined : width, className: "tg-quality--floating", style: style, onPick: (id) => (close(), onPick(id)), onPickModel: (m, id) => (close(), onPick(id, m)) }), document.body)] }));
}
const MAX_RESULTS = 80;
/** A long list people search: a search field on top, each language with its own name under it, the current one picked.
 *  `featured` is the short list shown before searching (the current one is added on top if it isn't in it); a search
 *  looks through every language, its own name, `aliases` and id, and shows the first 80. Opens with the pick in the
 *  middle of the list. `footer` (hidden while searching) is usually a `PopoverFooter`. */
export const LanguageMenu = forwardRef(function LanguageMenu({ languages, value, onPick, featured, placeholder, maxHeight = 360, width = 320, autoFocus, empty, footer, onClose, className, style }, ref) {
    const [query, setQuery] = useState("");
    const list = useRef(null);
    const shown = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) {
            if (!featured)
                return languages;
            const short = featured.map((id) => languages.find((l) => l.id === id)).filter((l) => !!l);
            const cur = languages.find((l) => l.id === value);
            return cur && !short.includes(cur) ? [cur, ...short] : short;
        }
        const has = (t) => !!t && t.toLowerCase().includes(q);
        return languages.filter((l) => has(l.name) || has(l.native) || l.aliases?.some(has) || l.id.toLowerCase() === q).slice(0, MAX_RESULTS);
    }, [languages, featured, value, query]);
    const flags = languages.some((l) => l.media != null);
    useEffect(() => {
        // Open on the pick, in the middle of the list (after the menu around it has been placed).
        const raf = requestAnimationFrame(() => {
            const l = list.current;
            const row = l?.querySelector('[aria-selected="true"]');
            if (!l || !row)
                return;
            const a = l.getBoundingClientRect();
            const b = row.getBoundingClientRect();
            l.scrollTop += b.top - a.top - (a.height - b.height) / 2;
        });
        return () => cancelAnimationFrame(raf);
    }, []);
    const move = (e) => {
        const rows = [...(list.current?.querySelectorAll('[role="option"]') ?? [])];
        if (!rows.length)
            return;
        const i = rows.indexOf(document.activeElement);
        const to = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? (i < 0 ? rows.length - 1 : i - 1) : null;
        if (to === null)
            return;
        e.preventDefault();
        rows[(to + rows.length) % rows.length]?.focus();
    };
    return (_jsxs(MenuPanel, { ref: ref, role: "group", "aria-label": "Language", width: width, className: cx("tg-language", className), style: style, onKeyDown: move, children: [_jsx(SearchField, { className: "tg-menu__search", autoFocus: autoFocus, value: query, onChange: (e) => setQuery(e.target.value), onKeyDown: (e) => e.key === "Enter" && query && shown[0] && (e.preventDefault(), onPick(shown[0].id)), placeholder: placeholder ?? `Find a language (${languages.length})`, "aria-label": "Find a language" }), _jsxs("div", { ref: list, role: "listbox", "aria-label": "Language", className: "tg-menu__scroll", style: maxHeight == null ? undefined : { maxHeight }, children: [shown.map((l) => (_jsx(MenuRow, { role: "option", "data-lang": l.id, selected: l.id === value, className: flags ? "tg-menu__item--flag" : undefined, media: flags ? (l.media ?? "") : undefined, about: l.native ? (_jsx("span", { ...scriptProps(l.native, { lang: l.nativeLang }), className: "tg-menu__native", children: l.native })) : undefined, onClick: () => onPick(l.id), children: l.name }, l.id))), query && !shown.length && _jsx("p", { className: "tg-menu__empty", children: empty ? empty(query) : _jsxs(_Fragment, { children: ["No language called \u201C", query, "\u201D."] }) })] }), footer && !query && footer(() => onClose?.())] }));
});
/** A language as an outline pill that opens a `LanguageMenu`, placed like `Picker` (at most 440 px tall, capped to the
 *  room on its side). `tooltip` says why it's set ("Tangi heard this language in your text"). */
export function LanguagePicker({ languages, value, onPick, featured, placeholder, empty, footer, label = "Language", tooltip, variant = "outline", size = "lg", prefix, disabled, disabledReason, width, maxHeight = 440, align = "start", className, }) {
    const [open, setOpen] = useState(false);
    const trigger = useRef(null);
    const menu = useRef(null);
    const current = languages.find((l) => l.id === value);
    const close = (refocus = true) => {
        setOpen(false);
        if (refocus)
            trigger.current?.focus();
    };
    const field = variant === "field";
    const style = useAnchoredMenu({ open, anchor: () => trigger.current, menu, width: field ? "trigger" : width, align, max: maxHeight, onClose: close, onOpen: () => menu.current?.querySelector("input")?.focus() });
    return (_jsxs(_Fragment, { children: [withTip(_jsx(PickerTrigger, { ref: trigger, variant: variant, size: size, prefix: prefix, open: open, disabled: disabled, className: className, "aria-label": `${label}: ${current?.name ?? ""}`, "aria-haspopup": "listbox", "aria-expanded": open, onClick: () => setOpen((o) => !o), value: current?.name ?? "…" }), disabled && disabledReason != null ? disabledReason : tooltip, field), open &&
                createPortal(_jsx(LanguageMenu, { ref: menu, languages: languages, value: value, featured: featured, placeholder: placeholder, empty: empty, footer: footer, onClose: () => close(), maxHeight: null, className: "tg-language--floating", style: style, onPick: (id) => (close(), onPick(id)) }), document.body)] }));
}
// ---------- Walkthrough: "Before you start" ----------
/** A rounded box's outline as if drawn by hand: a gentle wobble, the two ends overlapping where the pen stopped. */
function drawnOutline(w, h, seed, wobble = 0.4, r = 16, inset = 1.5) {
    const x0 = inset, y0 = inset, x1 = w - inset, y1 = h - inset;
    const q = (Math.PI * r) / 2;
    const sides = [x1 - x0 - 2 * r, q, y1 - y0 - 2 * r, q, x1 - x0 - 2 * r, q, y1 - y0 - 2 * r, q];
    const total = sides.reduce((a, b) => a + b, 0);
    const arc = (cx, cy, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a), Math.cos(a), Math.sin(a)];
    const seg = [
        (t) => [x0 + r + t, y0, 0, -1],
        (t) => arc(x1 - r, y0 + r, -Math.PI / 2 + t / r),
        (t) => [x1, y0 + r + t, 1, 0],
        (t) => arc(x1 - r, y1 - r, t / r),
        (t) => [x1 - r - t, y1, 0, 1],
        (t) => arc(x0 + r, y1 - r, Math.PI / 2 + t / r),
        (t) => [x0, y1 - r - t, -1, 0],
        (t) => arc(x0 + r, y0 + r, Math.PI + t / r),
    ];
    const at = (d) => {
        d = ((d % total) + total) % total;
        for (let i = 0; i < 8; i++) {
            if (d <= sides[i])
                return seg[i](d);
            d -= sides[i];
        }
        return seg[7](sides[7]);
    };
    const rand = (k) => {
        const x = Math.sin(seed * 97.13 + k * 13.7) * 43758.5453;
        return x - Math.floor(x);
    };
    const waves = [0, 1, 2].map((k) => ({ f: (2 + k * 3 + rand(k) * 2) / total, p: rand(k + 5) * Math.PI * 2, a: [1.1, 0.6, 0.35][k] * wobble }));
    const start = rand(9) * total;
    const steps = Math.ceil(total / 6);
    const pts = [];
    for (let i = 0; i <= steps * (1 + 0.03 * wobble); i++) {
        const d = start + (i / steps) * total;
        const off = waves.reduce((o, v) => o + v.a * Math.sin(2 * Math.PI * v.f * d + v.p), 0) + (i / steps) * 1.4 * wobble;
        const [x, y, nx, ny] = at(d);
        pts.push(`${(x + nx * off).toFixed(1)},${(y + ny * off).toFixed(1)}`);
    }
    return `M${pts.join(" L")}`;
}
function DrawnTip({ seed, children }) {
    const box = useRef(null);
    const [size, setSize] = useState();
    useLayoutEffect(() => {
        const el = box.current;
        if (!el)
            return;
        const ro = new ResizeObserver(() => setSize([el.clientWidth, el.clientHeight]));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    return (_jsxs("li", { ref: box, className: "tg-tips__tip", children: [_jsx("svg", { "aria-hidden": true, width: size?.[0] ?? 0, height: size?.[1] ?? 0, children: size && _jsx("path", { d: drawnOutline(size[0], size[1], seed), fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" }) }), children] }));
}
/** A few tips before a first try ("Before you start"): each a picture over one or two short lines (break them by hand)
 *  in a lightly hand-drawn box, then "Don't show this again" and Got it. A dialog over a warm scrim; `inline` draws
 *  just the card in place (for a design page). */
export function Walkthrough({ title = "Before you start", tips, hide, onHide, onDone, doneLabel = "Got it", hideLabel = "Don't show this again", inline = false, }) {
    const got = useRef(null);
    // Fades out like ConfirmDialog (Got it, Esc and the scrim), then calls onDone.
    const [closing, setClosing] = useState(false);
    const done = () => {
        if (inline)
            return onDone();
        if (closing)
            return;
        setClosing(true);
        window.setTimeout(onDone, 150);
    };
    const doneRef = useRef(done);
    doneRef.current = done;
    useEffect(() => {
        if (inline)
            return;
        got.current?.focus();
        const esc = (e) => e.key === "Escape" && doneRef.current();
        addEventListener("keydown", esc);
        return () => removeEventListener("keydown", esc);
    }, [inline]);
    const card = (_jsxs("div", { role: "dialog", "aria-modal": inline ? undefined : true, "aria-label": typeof title === "string" ? title : undefined, className: "tg-confirm__card tg-tips", style: inline ? { animation: "none", boxShadow: "none" } : undefined, children: [_jsx("h2", { className: "tg-confirm__title", children: title }), _jsx("ul", { className: "tg-tips__grid", children: tips.map((t, i) => (_jsxs(DrawnTip, { seed: i + 1, children: [_jsx("span", { className: "tg-tips__art", "aria-hidden": true, children: t.art }), _jsx("span", { className: "tg-tips__words", children: t.lines.map((l) => (_jsx("span", { children: l }, l))) })] }, t.lines.join(" ")))) }), _jsxs("div", { className: "tg-tips__end", children: [onHide && _jsx(OptionCheck, { checked: !!hide, onChange: onHide, title: hideLabel, style: { width: "fit-content" } }), _jsx(Button, { ref: got, variant: "primary", onClick: done, children: doneLabel })] })] }));
    if (inline)
        return card;
    return createPortal(_jsxs("div", { className: "tg-confirm", "data-closing": closing || undefined, children: [_jsx("div", { className: "tg-confirm__scrim", onClick: done }), card] }), document.body);
}

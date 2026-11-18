import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// Pieces brought in from Tangi Voice: tiles, rails, pills, menus, the script box, recording bars.
import { forwardRef, useEffect, useLayoutEffect, useMemo, useRef, useState, } from "react";
import { createPortal } from "react-dom";
import { HourglassIcon } from "@hugeicons/core-free-icons";
import { cx, Button } from "./components.js";
import { OptionCheck, Picked, SearchField } from "./controls.js";
import { CaretRight, Check, Stop, icon } from "./icons.js";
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
    return (_jsxs("nav", { "aria-label": label, "data-look": look, className: cx("tg-rail", className), style: style, children: [logo && _jsx("div", { className: "tg-rail__logo", children: logo }), items.map(({ id, label: name, icon: I, activeIcon }) => {
                const on = id === value;
                const Shown = on && activeIcon ? activeIcon : I;
                return (_jsxs("button", { type: "button", className: "tg-rail__item", "aria-current": on ? "page" : undefined, onClick: () => onChange(id), children: [_jsx("span", { className: "tg-rail__pill", children: _jsx(Shown, { size: 22 }) }), name] }, id));
            }), footer && (_jsxs(_Fragment, { children: [_jsx("div", { className: "tg-rail__spacer" }), footer] }))] }));
}
/** An icon-only place in a `Rail` (Settings at the bottom): a 40 px square marked like the rail's items. */
export const RailButton = forwardRef(function RailButton({ label, current, className, type = "button", ...rest }, ref) {
    return _jsx("button", { ref: ref, type: type, "aria-label": label, title: label, "aria-current": current ? "page" : undefined, className: cx("tg-rail__button", className), ...rest });
});
// ---------- Start pill ----------
/** A first step with a few ways in (Record / System audio / Upload): a white pill with a tinted round icon well and a
 *  short label. No subtitle. Put them in `StartPills`. */
export const StartPill = forwardRef(function StartPill({ icon: I, label, className, type = "button", ...rest }, ref) {
    return (_jsxs("button", { ref: ref, type: type, className: cx("tg-start-pill", className), ...rest, children: [_jsx("span", { className: "tg-start-pill__well", children: _jsx(I, { size: 20 }) }), label] }));
});
export function StartPills({ className, ...rest }) {
    return _jsx("div", { className: cx("tg-start-pills", className), ...rest });
}
// ---------- Story card ----------
/** A script someone reads aloud: centred 18 px lines on a soft sunken card. New lines in the text are kept (a blank
 *  line starts a new paragraph). `art` sits on the top edge (the tangerines); `action` in the top-right corner (the
 *  script's language). `dim` fades it while the mic wakes up. */
export function StoryCard({ art, action, dim, className, children, ...rest }) {
    return (_jsxs("div", { className: cx("tg-story", className), ...rest, children: [art && _jsx("div", { className: "tg-story__art", children: art }), action && _jsx("div", { className: "tg-story__action", children: action }), _jsx("div", { className: "tg-story__text", "data-dim": dim || undefined, children: children })] }));
}
// ---------- Recording bars ----------
const BAR_SHAPE = [0.55, 0.72, 0.86, 1, 0.86, 0.72, 0.55];
const BAR_MIN = 20;
const barMax = (i) => (i === 3 ? 76 : 46);
/** Seven tangerine bars that move while the mic listens, with Cancel and Stop recording (the primary button) under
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
 *  your own editor (give it `tg-script-box__text`) instead of the plain textarea. */
export const ScriptBox = forwardRef(function ScriptBox({ footer, actions, children, boxClassName, boxStyle, className, rows = 4, ...rest }, ref) {
    return (_jsxs("div", { className: cx("tg-script-box tg-on-box", boxClassName), style: boxStyle, children: [children ?? _jsx("textarea", { ref: ref, rows: rows, className: cx("tg-script-box__text", className), ...rest }), (footer || actions) && (_jsxs("div", { className: "tg-script-box__footer", children: [footer, actions && _jsx("div", { className: "tg-script-box__actions", children: actions })] }))] }));
});
const pauseLabel = (s) => `${+s.toFixed(2)} s`;
/** A pause inside the text, shown as its length ("1 s"). A button when it has `onClick` (to change it), plain otherwise. */
export function PausePill({ seconds, open, className, onClick, ...rest }) {
    const props = { className: cx("tg-pause-pill", className), "data-seconds": seconds, "data-open": open || undefined, ...rest };
    return onClick ? (_jsx("button", { type: "button", onClick: onClick, "aria-label": `Pause, ${pauseLabel(seconds)}`, ...props, children: pauseLabel(seconds) })) : (_jsx("span", { ...props, children: pauseLabel(seconds) }));
}
/** A laugh or sigh inside the text: its emoji and word in the pause pill's colours. `emojiOnly` drops the word. */
export function FeelingPill({ emoji, word, emojiOnly, open, className, onClick, ...rest }) {
    const props = { className: cx("tg-feeling-pill", emojiOnly && "tg-feeling-pill--emoji", className), "data-feeling": word, "data-open": open || undefined, title: emojiOnly ? word : undefined, ...rest };
    const inside = (_jsxs(_Fragment, { children: [_jsx("span", { "aria-hidden": true, children: emoji }), emojiOnly ? _jsx("span", { style: { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }, children: word }) : word] }));
    return onClick ? (_jsx("button", { type: "button", onClick: onClick, ...props, children: inside })) : (_jsx("span", { ...props, children: inside }));
}
// ---------- Menus with a title and leading media ----------
/** The small title on top of a menu ("Add a feeling", "Your voices"). */
export function MenuTitle({ children }) {
    return _jsx("div", { className: "tg-menu__title", children: children });
}
/** A menu drawn in place (a popover card with menu rows), with an optional title. For a menu that opens from a
 *  trigger, put the same rows in `Menu` or `Popover`. */
export const MenuPanel = forwardRef(function MenuPanel({ title, width = 224, role = "menu", className, style, children, ...rest }, ref) {
    return (_jsxs("div", { ref: ref, role: role, "aria-label": typeof title === "string" ? title : undefined, className: cx("tg-popover tg-menu", className), style: { width, ...style }, ...rest, children: [title && _jsx(MenuTitle, { children: title }), children] }));
});
/** One row in a `MenuPanel`: leading `media` (an 18 px icon or emoji, or a 28 px avatar with `avatar`), the name, then
 *  optional `meta` and `about` lines. `selected` is the pick (row tint plus Picked); `active` is the keyboard
 *  highlight; `end` holds marks such as `PersonalUse`; `caret` shows that it opens a second level. */
export const MenuRow = forwardRef(function MenuRow({ media, avatar, meta, about, selected, active, end, caret, role = "menuitemradio", disabled, className, children, onClick, ...rest }, ref) {
    const lines = meta != null || about != null;
    return (_jsxs("button", { ref: ref, type: "button", role: role, "aria-checked": role === "menuitemradio" ? !!selected : undefined, "aria-selected": role === "option" ? !!selected : undefined, "aria-disabled": disabled || undefined, "data-active": active || undefined, className: cx("tg-menu__item", lines && "tg-menu__item--lines", className), onClick: disabled ? undefined : onClick, ...rest, children: [media != null && (_jsx("span", { "aria-hidden": true, className: cx("tg-menu__media", avatar && "tg-menu__media--avatar"), children: media })), lines ? (_jsxs("span", { className: "tg-menu__lines", children: [_jsx("span", { className: "tg-menu__name", children: children }), meta != null && _jsx("span", { className: "tg-menu__meta", children: meta }), about != null && _jsx("span", { className: "tg-menu__about", children: about })] })) : (_jsx("span", { className: "tg-menu__label", children: children })), (end || selected || caret) && (_jsxs("span", { className: "tg-menu__end", children: [end, selected && _jsx(Picked, {}), caret && _jsx(CaretRight, {})] }))] }));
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
/** Add or change a feeling: each one with its emoji, the current one picked. */
export function FeelingsMenu({ title = "Add a feeling", feelings = FEELINGS, value, onPick, className }) {
    return (_jsx(MenuPanel, { title: title, className: className, children: feelings.map((f) => (_jsx(MenuRow, { media: f.emoji, selected: f.id === value, onClick: () => onPick(f.id), children: f.name }, f.id))) }));
}
/** Quick inserts while typing: the feelings and pauses matching what follows a colon. `active` is the row Enter adds. */
export function ColonMenu({ items, active = 0, onActive, onPick, className }) {
    const feelings = items.filter((i) => i.kind === "feeling");
    const pauses = items.filter((i) => i.kind === "pause");
    const row = (item, i) => (_jsx(MenuRow, { role: "menuitem", active: i === active, media: item.kind === "feeling" ? item.feeling.emoji : _jsx(Hourglass, { size: 18 }), onPointerEnter: () => onActive?.(i), onClick: () => onPick(item), children: item.kind === "feeling" ? item.feeling.name : item.seconds > 0 ? `Pause ${pauseLabel(item.seconds)}` : "No pause" }, item.kind === "feeling" ? item.feeling.id : `p${item.seconds}`));
    return (_jsxs(MenuPanel, { className: className, "aria-label": "Feelings and pauses", children: [feelings.length > 0 && _jsx(MenuTitle, { children: "Feelings" }), feelings.map((f, i) => row(f, i)), pauses.length > 0 && _jsx(MenuTitle, { children: "Pause" }), pauses.map((p, i) => row(p, feelings.length + i))] }));
}
/** A licence limit on one option ("Personal use"), as a small chip with the full words in its tooltip. */
export function PersonalUse({ children = "Personal use", note = "Free for personal use only. Not for work you sell." }) {
    return (_jsx("span", { className: "tg-personal-use", title: note, "aria-label": note, children: children }));
}
/** Pick an option and, one level in, how it's made: each row opens its models beside it. Models free for personal use
 *  only carry `PersonalUse`. */
export function QualityMenu({ options, value, open, onOpen, onPick, models = [], model, onPickModel, modelsTitle, className, }) {
    const rows = useRef({});
    const [top, setTop] = useState(0);
    const list = useRef(null);
    // The second level lines up with its row: the row's top inside the first menu, less the title's room.
    useLayoutEffect(() => {
        const row = open ? rows.current[open] : null;
        setTop(row && list.current ? Math.max(0, row.getBoundingClientRect().top - list.current.getBoundingClientRect().top - (modelsTitle ? 34 : 6)) : 0);
    }, [open, options, modelsTitle]);
    return (_jsxs("div", { className: cx("tg-menu-pair", className), children: [_jsx(MenuPanel, { ref: list, role: "listbox", "aria-label": "Quality", width: 340, children: options.map((o) => (_jsx(MenuRow, { ref: (el) => void (rows.current[o.id] = el), role: "option", selected: o.id === value, active: o.id === open && o.id !== value, disabled: o.disabled, about: o.hint, caret: !!onOpen, "aria-expanded": onOpen ? o.id === open : undefined, onPointerEnter: () => onOpen?.(o.id), onClick: () => (onOpen ? onOpen(o.id) : onPick?.(o.id)), children: o.title }, o.id))) }), open && models.length > 0 && (_jsx(MenuPanel, { role: "listbox", title: modelsTitle, width: 320, style: { marginTop: top }, children: models.map((m) => (_jsx(MenuRow, { role: "option", selected: m.id === model, meta: [m.by, m.size].filter(Boolean).join(" · ") || undefined, about: m.about, end: m.personal && _jsx(PersonalUse, {}), onClick: () => onPickModel?.(m.id), children: m.name }, m.id))) }))] }));
}
/** A long list people search: a search field on top, each language with its own name under it, the current one picked. */
export function LanguageMenu({ languages, value, onPick, placeholder, maxHeight = 360, width = 320, autoFocus, className, }) {
    const [query, setQuery] = useState("");
    const shown = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q)
            return languages;
        return languages.filter((l) => l.name.toLowerCase().includes(q) || (l.native ?? "").toLowerCase().includes(q) || l.id === q);
    }, [languages, query]);
    return (_jsxs(MenuPanel, { role: "group", "aria-label": "Language", width: width, className: className, children: [_jsx(SearchField, { className: "tg-menu__search", autoFocus: autoFocus, value: query, onChange: (e) => setQuery(e.target.value), placeholder: placeholder ?? `Find a language (${languages.length})`, "aria-label": "Find a language" }), _jsxs("div", { role: "listbox", "aria-label": "Language", className: "tg-menu__scroll", style: { maxHeight }, children: [shown.map((l) => (_jsx(MenuRow, { role: "option", selected: l.id === value, about: l.native, onClick: () => onPick(l.id), children: l.name }, l.id))), query && !shown.length && _jsxs("p", { className: "tg-menu__empty", children: ["No language called \u201C", query, "\u201D."] })] })] }));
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
    useEffect(() => {
        if (inline)
            return;
        got.current?.focus();
        const esc = (e) => e.key === "Escape" && onDone();
        addEventListener("keydown", esc);
        return () => removeEventListener("keydown", esc);
    }, [inline, onDone]);
    const card = (_jsxs("div", { role: "dialog", "aria-modal": inline ? undefined : true, "aria-label": typeof title === "string" ? title : undefined, className: "tg-confirm__card tg-tips", style: inline ? { animation: "none", boxShadow: "none" } : undefined, children: [_jsx("h2", { className: "tg-confirm__title", children: title }), _jsx("ul", { className: "tg-tips__grid", children: tips.map((t, i) => (_jsxs(DrawnTip, { seed: i + 1, children: [_jsx("span", { className: "tg-tips__art", "aria-hidden": true, children: t.art }), _jsx("span", { className: "tg-tips__words", children: t.lines.map((l) => (_jsx("span", { children: l }, l))) })] }, t.lines.join(" ")))) }), _jsxs("div", { className: "tg-tips__end", children: [onHide && _jsx(OptionCheck, { checked: !!hide, onChange: onHide, title: hideLabel, style: { width: "fit-content" } }), _jsx(Button, { ref: got, variant: "primary", onClick: onDone, children: doneLabel })] })] }));
    if (inline)
        return card;
    return createPortal(_jsxs("div", { className: "tg-confirm", children: [_jsx("div", { className: "tg-confirm__scrim", onClick: onDone }), card] }), document.body);
}

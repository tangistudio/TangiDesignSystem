import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useId } from "react";
import { ART, tokens } from "@tangi/design/tokens";
import { cx } from "./components.js";
/** Folder colours in the Tangi theme: six palette steps, all different (ART.folderPalettes.sunset; decided Dec 6). */
export const FOLDER_COLORS = ART.folderPalettes.sunset;
/** Each colour theme's neighbours on the colour wheel (stone, the grey theme, pairs with cocoa). */
const THEME_NEIGHBOURS = {
    blue: ["teal", "purple"],
    teal: ["green", "blue"],
    green: ["teal", "amber"],
    amber: ["orange", "green"],
    red: ["orange", "pink"],
    pink: ["purple", "red"],
    purple: ["blue", "pink"],
    stone: ["cocoa", "amber"],
    cocoa: ["stone", "orange"],
};
/** Folder colours that follow the colour theme (decided Dec 6, from Tangi Voice): the theme's own hue at three depths
 *  with its two neighbours on the colour wheel, all from the palette, ordered so folders side by side differ. Stone
 *  and cocoa get a little peach and honey so they don't look dead. The Tangi theme (or an unknown one) gets
 *  `FOLDER_COLORS`, six palette steps. Pass the result to `folderColor`. */
export function themeFolderColors(theme) {
    const n = theme ? THEME_NEIGHBOURS[theme] : undefined;
    if (!n)
        return FOLDER_COLORS;
    const r = tokens.palette.ramp;
    const c = (h, s) => r[`${h}-${s}`];
    if (theme === "stone")
        return [c("stone", 300), c("cocoa", 300), c("orange", 200), c("stone", 400), c("amber", 200), c("cocoa", 400), c("stone", 200)];
    if (theme === "cocoa")
        return [c("cocoa", 300), c("orange", 200), c("cocoa", 400), c("amber", 200), c("cocoa", 200), c("stone", 300), c("orange", 300)];
    return [c(theme, 300), c(n[0], 300), c(theme, 400), c(n[1], 200), c(theme, 200), c(n[0], 400), c(n[1], 300)];
}
const F = ART.colors.folders;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * k).toString(16).padStart(2, "0")).join("");
/** A project's folder colour: a steady pick from `colors` by its key (an id, or a number for "the nth folder"). The back
 *  and tab are the front mixed 18% toward the shadow. */
export function folderColor(key, colors = FOLDER_COLORS) {
    const k = String(key);
    const n = /^\d+$/.test(k) ? Number(k) : [...k].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0);
    const front = colors[Math.abs(n) % colors.length];
    return { front, back: mix(front, F.shadow, 0.18), paper: F.paper };
}
/** A chubby folder drawing in fixed colours (the same in light and dark). With `lines`, a script peeks out of it; when a
 *  parent with `tg-folder-hover` is pointed at, the script rises, a voice file comes up beside it and the front tips. */
export function FolderArt({ color, lines = true, size = 180, className }) {
    const id = "f" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
    return (_jsxs("svg", { viewBox: "0 0 200 150", width: size, height: (size * 150) / 200, className: cx("tg-folder", className), "aria-hidden": true, children: [_jsxs("defs", { children: [_jsx("filter", { id: `${id}-file`, x: "-20%", y: "-20%", width: "140%", height: "150%", children: _jsx("feDropShadow", { dx: "-2", dy: "2.5", stdDeviation: "2.5", floodColor: F.shadow, floodOpacity: "0.22" }) }), _jsx("filter", { id: `${id}-page`, x: "-20%", y: "-20%", width: "140%", height: "150%", children: _jsx("feDropShadow", { dx: "0", dy: "1.5", stdDeviation: "2", floodColor: F.shadow, floodOpacity: "0.14" }) })] }), _jsx("path", { d: "M14 34 Q14 20 28 20 H72 Q81 20 86 27 L92 35 H172 Q186 35 186 49 V128 Q186 142 172 142 H28 Q14 142 14 128 Z", fill: color.back }), lines && (_jsxs(_Fragment, { children: [_jsx("g", { className: "tg-folder__page", children: _jsxs("g", { transform: "rotate(-4 100 60)", children: [_jsx("rect", { x: "38", y: "38", width: "104", height: "70", rx: "8", fill: color.paper, filter: `url(#${id}-page)` }), _jsx("path", { d: "M52 54 H120 M52 66 H108", stroke: F["script-line"], strokeWidth: "4", strokeLinecap: "round" })] }) }), _jsx("g", { className: "tg-folder__file", children: _jsxs("g", { transform: "rotate(5 136 86)", children: [_jsx("rect", { x: "100", y: "58", width: "74", height: "60", rx: "9", fill: color.paper, filter: `url(#${id}-file)` }), _jsx("circle", { cx: "119", cy: "76", r: "9", fill: F.play }), _jsx("path", { d: "M116.5 71.5 L123.5 76 L116.5 80.5 Z", fill: F.paper, strokeLinejoin: "round", stroke: F.paper, strokeWidth: "1.5" }), [4, 8, 5, 9, 3].map((h, k) => (_jsx("line", { x1: 136 + k * 7, x2: 136 + k * 7, y1: 76 - h, y2: 76 + h, stroke: F.bars, strokeWidth: "3.5", strokeLinecap: "round" }, k)))] }) })] })), _jsx("g", { className: "tg-folder__front", children: _jsx("path", { d: "M14 62 Q14 52 24 52 H176 Q186 52 186 62 V128 Q186 142 172 142 H28 Q14 142 14 128 Z", fill: color.front }) })] }));
}
/** A project shown as a folder (decided Dec 5, from Tangi Voice's Projects): the folder in its colour, its name under it,
 *  then one line with the voices' faces (up to two, then +n) and a short line ("4 lines · 2 h ago"). The whole card opens
 *  the project; put the app's own right-click menu and rename around it. */
export function ProjectFolder({ name, color, faces = [], meta, lines = true, onOpen, className, }) {
    return (_jsxs("button", { type: "button", onClick: onOpen, className: cx("tg-project-folder tg-folder-hover", className), children: [_jsx(FolderArt, { color: color, lines: lines, className: "tg-project-folder__art" }), _jsx("span", { className: "tg-project-folder__name", children: name }), _jsxs("span", { className: "tg-project-folder__line", children: [faces.length > 0 && (_jsxs("span", { className: "tg-project-folder__faces", children: [faces.slice(0, 2).map((f, i) => (_jsx("span", { className: "tg-project-folder__face", children: typeof f === "string" ? _jsx("img", { src: f, alt: "", width: 20, height: 20 }) : f }, i))), faces.length > 2 && _jsxs("span", { className: "tg-project-folder__more", children: ["+", faces.length - 2] })] })), meta != null && _jsx("span", { className: "tg-project-folder__meta", children: meta })] })] }));
}

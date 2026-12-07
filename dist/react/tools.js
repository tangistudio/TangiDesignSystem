import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button, cx } from "./components.js";
import { CaretDown, CaretRight, Check, Copy, X } from "./icons.js";
import { Chip } from "./controls.js";
// ---------- Toolbar ----------
/** A row of compact controls at the top of a panel: small icon buttons (each with a tooltip), a status and the main
 *  action on the right. Arrow keys move between buttons. Put `ToolbarSpacer` before what goes right. */
export function Toolbar({ label, className, children, ...rest }) {
    const move = (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight")
            return;
        if (e.target.matches("input, textarea, select"))
            return;
        const items = [...e.currentTarget.querySelectorAll("button:not(:disabled), [role=switch], a[href]")];
        const i = items.indexOf(document.activeElement);
        if (i < 0)
            return;
        e.preventDefault();
        items[(i + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length]?.focus();
    };
    return (_jsx("div", { role: "toolbar", "aria-label": label, className: cx("tg-toolbar", className), onKeyDown: move, ...rest, children: children }));
}
export const ToolbarSpacer = () => _jsx("span", { className: "tg-toolbar__spacer" });
export const ToolbarSeparator = () => _jsx("span", { role: "separator", "aria-orientation": "vertical", className: "tg-toolbar__separator" });
/** Quiet words about the current state ("saved ✓", "3 changes"). */
export const ToolbarStatus = ({ children }) => (_jsx("span", { role: "status", className: "tg-toolbar__status", children: children }));
/**
 * A file list or outline: folders open and close, one row is selected. Arrow keys move, → opens, ← closes or goes
 * to the parent, Enter picks. `onClose` adds a × on the selected or hovered row (open files).
 */
export function Tree({ nodes, selected, onSelect, expanded: expandedProp, onExpandedChange, onClose, label, className, }) {
    const [own, setOwn] = useState(() => nodes.filter((n) => n.children).map((n) => n.id));
    const expanded = expandedProp ?? own;
    const setExpanded = (ids) => (onExpandedChange ? onExpandedChange(ids) : setOwn(ids));
    const toggle = (id) => setExpanded(expanded.includes(id) ? expanded.filter((x) => x !== id) : [...expanded, id]);
    const [focus, setFocus] = useState(selected ?? nodes[0]?.id);
    const root = useRef(null);
    const flat = [];
    const walk = (list, depth, parent) => list.forEach((n) => {
        flat.push({ node: n, depth, parent });
        if (n.children && expanded.includes(n.id))
            walk(n.children, depth + 1, n.id);
    });
    walk(nodes, 0);
    useEffect(() => {
        if (root.current?.contains(document.activeElement))
            root.current.querySelector(`[data-id="${CSS.escape(focus ?? "")}"]`)?.focus();
    }, [focus]);
    const key = (e) => {
        const i = flat.findIndex((f) => f.node.id === focus);
        const cur = flat[i];
        if (!cur)
            return;
        const go = (j) => flat[j] && setFocus(flat[j].node.id);
        const open = !!cur.node.children && expanded.includes(cur.node.id);
        if (e.key === "ArrowDown")
            go(i + 1);
        else if (e.key === "ArrowUp")
            go(i - 1);
        else if (e.key === "Home")
            go(0);
        else if (e.key === "End")
            go(flat.length - 1);
        else if (e.key === "ArrowRight")
            cur.node.children && (open ? go(i + 1) : toggle(cur.node.id));
        else if (e.key === "ArrowLeft")
            open ? toggle(cur.node.id) : cur.parent && setFocus(cur.parent);
        else if (e.key === "Enter" || e.key === " ")
            cur.node.children ? toggle(cur.node.id) : onSelect?.(cur.node.id);
        else
            return;
        e.preventDefault();
    };
    return (_jsx("div", { ref: root, role: "tree", "aria-label": label, className: cx("tg-tree", className), onKeyDown: key, children: flat.map(({ node: n, depth }) => {
            const folder = !!n.children;
            const open = folder && expanded.includes(n.id);
            const I = n.icon;
            return (_jsxs("div", { "data-id": n.id, role: "treeitem", "aria-level": depth + 1, "aria-expanded": folder ? open : undefined, "aria-selected": !folder && n.id === selected, tabIndex: n.id === focus ? 0 : -1, className: "tg-tree__row", "data-folder": folder || undefined, "data-faint": n.faint || undefined, style: { "--tg-tree-depth": depth }, onClick: () => (setFocus(n.id), folder ? toggle(n.id) : onSelect?.(n.id)), children: [_jsx("span", { className: "tg-tree__caret", children: folder ? open ? _jsx(CaretDown, { size: 14 }) : _jsx(CaretRight, { size: 14 }) : null }), I && _jsx(I, { size: 16 }), _jsx("span", { className: "tg-tree__label", children: n.label }), n.meta && _jsx("span", { className: "tg-tree__meta", children: n.meta }), onClose && !folder && (_jsx("button", { type: "button", tabIndex: -1, "aria-label": "Close", title: "Close", className: "tg-tree__close", onClick: (e) => (e.stopPropagation(), onClose(n.id)), children: _jsx(X, { size: 12 }) }))] }, n.id));
        }) }));
}
// ---------- Split ----------
/**
 * Two panes with a handle between them that you drag (or move with arrow keys) to resize. `size` is the first pane's
 * size in px; nest Splits for three panes (side list | editor over a bottom panel).
 */
export function Split({ direction = "row", size: sizeProp, defaultSize = 260, min = 160, max = 600, onSizeChange, label = "Resize", children, className, style, }) {
    const [own, setOwn] = useState(defaultSize);
    const size = sizeProp ?? own;
    const set = (px) => {
        const v = Math.round(Math.min(Math.max(px, min), max));
        onSizeChange ? onSizeChange(v) : setOwn(v);
    };
    const box = useRef(null);
    const row = direction === "row";
    const drag = (e) => {
        e.preventDefault();
        const start = box.current.getBoundingClientRect();
        const move = (ev) => set(row ? ev.clientX - start.left : ev.clientY - start.top);
        const up = () => (window.removeEventListener("pointermove", move), window.removeEventListener("pointerup", up), document.body.classList.remove("tg-resizing"));
        document.body.classList.add("tg-resizing");
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
    };
    const keys = (e) => {
        const step = e.shiftKey ? 40 : 10;
        const less = row ? "ArrowLeft" : "ArrowUp";
        const more = row ? "ArrowRight" : "ArrowDown";
        if (e.key === less)
            set(size - step);
        else if (e.key === more)
            set(size + step);
        else if (e.key === "Home")
            set(min);
        else if (e.key === "End")
            set(max);
        else
            return;
        e.preventDefault();
    };
    return (_jsxs("div", { ref: box, className: cx("tg-split", className), "data-direction": direction, style: style, children: [_jsx("div", { className: "tg-split__pane", style: { flex: `0 0 ${size}px` }, children: children[0] }), _jsx("div", { role: "separator", "aria-orientation": row ? "vertical" : "horizontal", "aria-label": label, "aria-valuenow": size, "aria-valuemin": min, "aria-valuemax": max, tabIndex: 0, className: "tg-split__handle", onPointerDown: drag, onKeyDown: keys }), _jsx("div", { className: "tg-split__pane", style: { flex: "1 1 0" }, children: children[1] })] }));
}
// ---------- Status bar ----------
/** A thin strip along the bottom of a tool window: counts and states, quiet. Items can be buttons. */
export function StatusBar({ className, children, ...rest }) {
    return (_jsx("footer", { role: "status", className: cx("tg-statusbar", className), ...rest, children: children }));
}
export function StatusItem({ icon: I, tone, children, onClick, title }) {
    const body = (_jsxs(_Fragment, { children: [I && _jsx(I, { size: 14 }), children] }));
    return onClick ? (_jsx("button", { type: "button", className: "tg-statusbar__item", "data-tone": tone, onClick: onClick, title: title, children: body })) : (_jsx("span", { className: "tg-statusbar__item", "data-tone": tone, title: title, children: body }));
}
/** A compact data table: column headers, thin row lines, hover and an optional selected row. Rows can be clicked. */
export function Table({ columns, rows, rowKey, selected, onRowClick, rowActions, empty = "Nothing here yet.", label, className, }) {
    // The last column always ends on the right edge, so every table has the same room on both sides (decided Dec 6).
    const alignOf = (c, i) => (i > 0 && i === columns.length - 1 ? "right" : c.align);
    return (_jsx("div", { className: cx("tg-table-wrap", className), children: _jsxs("table", { className: "tg-table", "aria-label": label, children: [_jsx("thead", { children: _jsx("tr", { children: columns.map((c, i) => (_jsxs(Fragment, { children: [_jsx("th", { style: { width: c.width, textAlign: alignOf(c, i) }, children: c.label }), i === 0 && rowActions && _jsx("th", { "aria-hidden": true, className: "tg-table__actions" })] }, c.key))) }) }), _jsxs("tbody", { children: [rows.length === 0 && (_jsx("tr", { children: _jsx("td", { colSpan: columns.length + (rowActions ? 1 : 0), className: "tg-table__empty", children: empty }) })), rows.map((r) => {
                            const k = rowKey(r);
                            return (_jsx("tr", { "aria-selected": selected === undefined ? undefined : k === selected, "data-clickable": onRowClick ? "" : undefined, tabIndex: onRowClick ? 0 : undefined, onClick: onRowClick && (() => onRowClick(r)), onKeyDown: onRowClick && ((e) => e.key === "Enter" && onRowClick(r)), children: columns.map((c, i) => (_jsxs(Fragment, { children: [_jsx("td", { style: { textAlign: alignOf(c, i), fontVariantNumeric: alignOf(c, i) === "right" ? "tabular-nums" : undefined }, "data-mono": c.mono || undefined, "data-wrap": c.wrap || undefined, children: c.render ? c.render(r) : String(r[c.key] ?? "") }), i === 0 && rowActions && (_jsx("td", { className: "tg-table__actions", onClick: (e) => e.stopPropagation(), children: _jsx("span", { className: "tg-table__actions-row", children: rowActions(r) }) }))] }, c.key))) }, k));
                        })] })] }) }));
}
/** A tiny level tag for logs: Debug (grey), Info (blue), Warn (amber), Error (red). */
/** A log line's level: a Chip in a palette colour, the same pill as every other tag (decided Dec 6). */
const LEVEL_TONE = { debug: "stone", info: "blue", warn: "amber", error: "red" };
export function LevelTag({ level }) {
    return (_jsx(Chip, { tone: LEVEL_TONE[level], className: "tg-level", "data-level": level, children: level === "warn" ? "Warn" : level[0].toUpperCase() + level.slice(1) }));
}
/** Marks every match of `query` in `text` (case-insensitive), for search and filter results. */
export function Highlight({ text, query }) {
    if (!query)
        return _jsx(_Fragment, { children: text });
    const q = query.toLowerCase();
    const out = [];
    let i = 0;
    const lower = text.toLowerCase();
    for (let at = lower.indexOf(q); at >= 0; at = lower.indexOf(q, i)) {
        if (at > i)
            out.push(text.slice(i, at));
        out.push(_jsx("mark", { className: "tg-mark", children: text.slice(at, at + q.length) }, at));
        i = at + q.length;
    }
    out.push(text.slice(i));
    return _jsx(_Fragment, { children: out });
}
/** A log: one line per entry with its time, a level tag and the words, matches highlighted. Newest last. */
export function LogList({ entries, query, label = "Log", className }) {
    return (_jsx("div", { role: "log", "aria-label": label, className: cx("tg-log", className), children: entries.map((e) => (_jsxs("div", { className: "tg-log__row", "data-level": e.level, children: [_jsx("span", { className: "tg-log__time", children: e.time }), _jsx(LevelTag, { level: e.level }), e.source && _jsx("span", { className: "tg-log__source", children: e.source }), _jsx("span", { className: "tg-log__text", children: _jsx(Highlight, { text: e.text, query: query }) })] }, e.id))) }));
}
// ---------- Filter bar ----------
/** One compact row of filters above a list or log: search, a level picker, Clear. Children get the dense sizes. */
export function FilterBar({ className, children, label = "Filters", ...rest }) {
    return (_jsx("div", { role: "search", "aria-label": label, className: cx("tg-filter-bar tg-dense", className), ...rest, children: children }));
}
// ---------- Code ----------
const CODE_RULES = [
    ["comment", /^(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*)/],
    ["string", /^("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)/],
    ["number", /^\b\d[\d_]*(\.\d+)?\b/],
    ["keyword", /^\b(const|let|var|function|return|if|else|for|while|await|async|import|from|export|default|new|class|extends|type|interface|true|false|null|undefined|this|of|in)\b/],
    ["function", /^[A-Za-z_$][\w$]*(?=\s*\()/],
    ["property", /^(?<=\.)[A-Za-z_$][\w$]*/],
    ["punct", /^[{}()[\];,.:=<>+\-*/!?&|]+/],
    ["plain", /^[A-Za-z_$][\w$]*|^\s+|^./],
];
/** Splits code into coloured pieces (a light TypeScript/JSON/YAML pass, good enough for snippets). */
export function tokenize(code) {
    const out = [];
    let rest = code;
    let prev = "";
    while (rest) {
        let hit = null;
        for (const [kind, re] of CODE_RULES) {
            if (kind === "property" && !prev.endsWith("."))
                continue;
            const m = re.exec(rest);
            if (m) {
                hit = [kind, m[0]];
                break;
            }
        }
        const [kind, text] = hit ?? ["plain", rest[0]];
        out.push([kind, text]);
        prev = text;
        rest = rest.slice(text.length);
    }
    return out;
}
/** A read-only code snippet in the Tangi code colours (`code-*` tokens), with optional line numbers. */
export function CodeBlock({ code, lineNumbers, copy, wrap, plain, maxLines, className, }) {
    const lines = code.replace(/\n$/, "").split("\n");
    const pre = useRef(null);
    const [long, setLong] = useState(false);
    const [open, setOpen] = useState(false);
    const [copied, setCopied] = useState(false);
    useLayoutEffect(() => {
        const el = pre.current;
        if (!el || maxLines === undefined)
            return setLong(false);
        // Counted in drawn lines, so wrapped text folds at the same height as short lines.
        const check = () => {
            const cs = getComputedStyle(el);
            const drawn = (el.scrollHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / parseFloat(cs.lineHeight);
            setLong(drawn > maxLines + 2);
        };
        check();
        const ro = new ResizeObserver(check);
        ro.observe(el);
        return () => ro.disconnect();
    }, [code, maxLines]);
    const onCopy = () => {
        void navigator.clipboard?.writeText(code);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1200);
    };
    return (_jsxs("div", { className: cx("tg-code-box", className), "data-copy": copy || undefined, "data-long": long || undefined, children: [_jsx("pre", { ref: pre, className: "tg-code", "data-lines": lineNumbers || undefined, "data-wrap": wrap || undefined, style: long && !open ? { maxHeight: `calc(${maxLines}lh + 14px)`, overflow: "hidden" } : undefined, children: _jsx("code", { children: lines.map((l, i) => (_jsxs("span", { className: "tg-code__line", children: [plain
                                ? l
                                : tokenize(l).map(([k, t], j) => k === "plain" ? (t) : (_jsx("span", { className: `tg-tk-${k}`, children: t }, j))), "\n"] }, i))) }) }), copy && (_jsx(Button, { variant: "ghost", size: "icon-sm", className: "tg-code__copy", "aria-label": copied ? "Copied" : "Copy", title: copied ? "Copied" : "Copy", onClick: onCopy, children: copied ? _jsx(Check, {}) : _jsx(Copy, {}) })), long && (_jsx("div", { className: "tg-code__more", children: _jsxs(Button, { variant: "ghost", size: "sm", "aria-expanded": open, onClick: () => setOpen((o) => !o), children: [open ? "Show less" : "Show more", _jsx(CaretDown, { style: { transform: open ? "rotate(180deg)" : undefined } })] }) }))] }));
}
/**
 * A Monaco editor theme in the Tangi code colours, read from the current CSS tokens (call it again after switching
 * light/dark): `monaco.editor.defineTheme("tangi", monacoTheme()); monaco.editor.setTheme("tangi")`.
 */
export function monacoTheme(root = document.documentElement) {
    const cs = getComputedStyle(root);
    const v = (name) => cs.getPropertyValue(`--tangi-${name}`).trim().replace("#", "");
    const hex = (name) => `#${v(name)}`;
    const dark = root.classList.contains("tangi-dark") || root.dataset?.theme === "dark";
    return {
        base: dark ? "vs-dark" : "vs",
        inherit: true,
        rules: [
            { token: "", foreground: v("code-ink") },
            { token: "comment", foreground: v("code-comment"), fontStyle: "italic" },
            { token: "keyword", foreground: v("code-keyword") },
            { token: "string", foreground: v("code-string") },
            { token: "number", foreground: v("code-number") },
            { token: "type", foreground: v("code-function") },
            { token: "identifier", foreground: v("code-ink") },
            { token: "delimiter", foreground: v("code-punct") },
        ],
        colors: {
            "editor.background": hex("code-bg"),
            "editor.foreground": hex("code-ink"),
            "editorLineNumber.foreground": hex("code-line-number"),
            "editorLineNumber.activeForeground": hex("code-ink"),
            "editor.selectionBackground": hex("code-selection"),
            "editor.lineHighlightBackground": `${hex("code-selection")}66`,
            "editorCursor.foreground": hex("accent"),
            "editorIndentGuide.background1": hex("app-line"),
            "editorWidget.background": hex("app-box"),
            "editorWidget.border": hex("app-line"),
        },
    };
}

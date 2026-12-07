import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { Button, cx, type IconLike } from "./components.js";
import { CaretDown, CaretRight, Check, Copy, X } from "./icons.js";
import { Chip, type Tone } from "./controls.js";

// ---------- Toolbar ----------

/** A row of compact controls at the top of a panel: small icon buttons (each with a tooltip), a status and the main
 *  action on the right. Arrow keys move between buttons. Put `ToolbarSpacer` before what goes right. */
export function Toolbar({ label, className, children, ...rest }: HTMLAttributes<HTMLDivElement> & { label: string }) {
  const move = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    if ((e.target as HTMLElement).matches("input, textarea, select")) return;
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled), [role=switch], a[href]")];
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault();
    items[(i + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length]?.focus();
  };
  return (
    <div role="toolbar" aria-label={label} className={cx("tg-toolbar", className)} onKeyDown={move} {...rest}>
      {children}
    </div>
  );
}
export const ToolbarSpacer = () => <span className="tg-toolbar__spacer" />;
export const ToolbarSeparator = () => <span role="separator" aria-orientation="vertical" className="tg-toolbar__separator" />;
/** Quiet words about the current state ("saved ✓", "3 changes"). */
export const ToolbarStatus = ({ children }: { children: ReactNode }) => (
  <span role="status" className="tg-toolbar__status">
    {children}
  </span>
);

// ---------- Tree ----------

export type TreeNode = { id: string; label: ReactNode; icon?: IconLike; children?: TreeNode[]; meta?: ReactNode; faint?: boolean };

/**
 * A file list or outline: folders open and close, one row is selected. Arrow keys move, → opens, ← closes or goes
 * to the parent, Enter picks. `onClose` adds a × on the selected or hovered row (open files).
 */
export function Tree({
  nodes,
  selected,
  onSelect,
  expanded: expandedProp,
  onExpandedChange,
  onClose,
  label,
  className,
}: {
  nodes: TreeNode[];
  selected?: string;
  onSelect?: (id: string) => void;
  expanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  onClose?: (id: string) => void;
  label: string;
  className?: string;
}) {
  const [own, setOwn] = useState<string[]>(() => nodes.filter((n) => n.children).map((n) => n.id));
  const expanded = expandedProp ?? own;
  const setExpanded = (ids: string[]) => (onExpandedChange ? onExpandedChange(ids) : setOwn(ids));
  const toggle = (id: string) => setExpanded(expanded.includes(id) ? expanded.filter((x) => x !== id) : [...expanded, id]);
  const [focus, setFocus] = useState<string | undefined>(selected ?? nodes[0]?.id);
  const root = useRef<HTMLDivElement>(null);

  type Flat = { node: TreeNode; depth: number; parent?: string };
  const flat: Flat[] = [];
  const walk = (list: TreeNode[], depth: number, parent?: string) =>
    list.forEach((n) => {
      flat.push({ node: n, depth, parent });
      if (n.children && expanded.includes(n.id)) walk(n.children, depth + 1, n.id);
    });
  walk(nodes, 0);

  useEffect(() => {
    if (root.current?.contains(document.activeElement)) root.current.querySelector<HTMLElement>(`[data-id="${CSS.escape(focus ?? "")}"]`)?.focus();
  }, [focus]);

  const key = (e: ReactKeyboardEvent) => {
    const i = flat.findIndex((f) => f.node.id === focus);
    const cur = flat[i];
    if (!cur) return;
    const go = (j: number) => flat[j] && setFocus(flat[j].node.id);
    const open = !!cur.node.children && expanded.includes(cur.node.id);
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(flat.length - 1);
    else if (e.key === "ArrowRight") cur.node.children && (open ? go(i + 1) : toggle(cur.node.id));
    else if (e.key === "ArrowLeft") open ? toggle(cur.node.id) : cur.parent && setFocus(cur.parent);
    else if (e.key === "Enter" || e.key === " ") cur.node.children ? toggle(cur.node.id) : onSelect?.(cur.node.id);
    else return;
    e.preventDefault();
  };

  return (
    <div ref={root} role="tree" aria-label={label} className={cx("tg-tree", className)} onKeyDown={key}>
      {flat.map(({ node: n, depth }) => {
        const folder = !!n.children;
        const open = folder && expanded.includes(n.id);
        const I = n.icon;
        return (
          <div
            key={n.id}
            data-id={n.id}
            role="treeitem"
            aria-level={depth + 1}
            aria-expanded={folder ? open : undefined}
            aria-selected={!folder && n.id === selected}
            tabIndex={n.id === focus ? 0 : -1}
            className="tg-tree__row"
            data-folder={folder || undefined}
            data-faint={n.faint || undefined}
            style={{ "--tg-tree-depth": depth } as CSSProperties}
            onClick={() => (setFocus(n.id), folder ? toggle(n.id) : onSelect?.(n.id))}
          >
            <span className="tg-tree__caret">{folder ? open ? <CaretDown size={14} /> : <CaretRight size={14} /> : null}</span>
            {I && <I size={16} />}
            <span className="tg-tree__label">{n.label}</span>
            {n.meta && <span className="tg-tree__meta">{n.meta}</span>}
            {onClose && !folder && (
              <button
                type="button"
                tabIndex={-1}
                aria-label="Close"
                title="Close"
                className="tg-tree__close"
                onClick={(e) => (e.stopPropagation(), onClose(n.id))}
              >
                <X size={12} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ---------- Split ----------

/**
 * Two panes with a handle between them that you drag (or move with arrow keys) to resize. `size` is the first pane's
 * size in px; nest Splits for three panes (side list | editor over a bottom panel).
 */
export function Split({
  direction = "row",
  size: sizeProp,
  defaultSize = 260,
  min = 160,
  max = 600,
  onSizeChange,
  label = "Resize",
  children,
  className,
  style,
}: {
  direction?: "row" | "column";
  size?: number;
  defaultSize?: number;
  min?: number;
  max?: number;
  onSizeChange?: (px: number) => void;
  label?: string;
  children: [ReactNode, ReactNode];
  className?: string;
  style?: CSSProperties;
}) {
  const [own, setOwn] = useState(defaultSize);
  const size = sizeProp ?? own;
  const set = (px: number) => {
    const v = Math.round(Math.min(Math.max(px, min), max));
    onSizeChange ? onSizeChange(v) : setOwn(v);
  };
  const box = useRef<HTMLDivElement>(null);
  const row = direction === "row";
  const drag = (e: React.PointerEvent) => {
    e.preventDefault();
    const start = box.current!.getBoundingClientRect();
    const move = (ev: PointerEvent) => set(row ? ev.clientX - start.left : ev.clientY - start.top);
    const up = () => (window.removeEventListener("pointermove", move), window.removeEventListener("pointerup", up), document.body.classList.remove("tg-resizing"));
    document.body.classList.add("tg-resizing");
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const keys = (e: ReactKeyboardEvent) => {
    const step = e.shiftKey ? 40 : 10;
    const less = row ? "ArrowLeft" : "ArrowUp";
    const more = row ? "ArrowRight" : "ArrowDown";
    if (e.key === less) set(size - step);
    else if (e.key === more) set(size + step);
    else if (e.key === "Home") set(min);
    else if (e.key === "End") set(max);
    else return;
    e.preventDefault();
  };
  return (
    <div ref={box} className={cx("tg-split", className)} data-direction={direction} style={style}>
      <div className="tg-split__pane" style={{ flex: `0 0 ${size}px` }}>
        {children[0]}
      </div>
      <div
        role="separator"
        aria-orientation={row ? "vertical" : "horizontal"}
        aria-label={label}
        aria-valuenow={size}
        aria-valuemin={min}
        aria-valuemax={max}
        tabIndex={0}
        className="tg-split__handle"
        onPointerDown={drag}
        onKeyDown={keys}
      />
      <div className="tg-split__pane" style={{ flex: "1 1 0" }}>
        {children[1]}
      </div>
    </div>
  );
}

// ---------- Status bar ----------

/** A thin strip along the bottom of a tool window: counts and states, quiet. Items can be buttons. */
export function StatusBar({ className, children, ...rest }: HTMLAttributes<HTMLElement>) {
  return (
    <footer role="status" className={cx("tg-statusbar", className)} {...rest}>
      {children}
    </footer>
  );
}
export function StatusItem({ icon: I, tone, children, onClick, title }: { icon?: IconLike; tone?: "error" | "warning" | "success"; children: ReactNode; onClick?: () => void; title?: string }) {
  const body = (
    <>
      {I && <I size={14} />}
      {children}
    </>
  );
  return onClick ? (
    <button type="button" className="tg-statusbar__item" data-tone={tone} onClick={onClick} title={title}>
      {body}
    </button>
  ) : (
    <span className="tg-statusbar__item" data-tone={tone} title={title}>
      {body}
    </span>
  );
}

// ---------- Table, log levels, highlight ----------

/** `wrap` lets a column's text run onto more lines instead of ending in "…" (notes, sentences). */
/** `align` (decided Dec 6): words left; numbers right; one same-size picture per cell (a flag, an icon) centred. The
 *  last column is always right-aligned, so the table ends on a straight edge 24 px in. */
export type Column<R> = { key: string; label: ReactNode; width?: number | string; align?: "left" | "center" | "right"; mono?: boolean; wrap?: boolean; render?: (row: R) => ReactNode };

/** A compact data table: column headers, thin row lines, hover and an optional selected row. Rows can be clicked. */
export function Table<R>({
  columns,
  rows,
  rowKey,
  selected,
  onRowClick,
  rowActions,
  empty = "Nothing here yet.",
  label,
  className,
}: {
  columns: Column<R>[];
  rows: R[];
  rowKey: (row: R) => string;
  selected?: string;
  onRowClick?: (row: R) => void;
  /** A row's few actions (ghost icon buttons), right after the first column (the name), like Tangi Flags: they show
   *  while the row is pointed at or has keyboard focus, so the table stays calm and its last column stays on the right
   *  edge; on touch screens they always show (decided Dec 5, placed Dec 6). */
  rowActions?: (row: R) => ReactNode;
  empty?: ReactNode;
  label: string;
  className?: string;
}) {
  // The last column always ends on the right edge, so every table has the same room on both sides (decided Dec 6).
  const alignOf = (c: Column<R>, i: number) => (i > 0 && i === columns.length - 1 ? "right" : c.align);
  return (
    <div className={cx("tg-table-wrap", className)}>
      <table className="tg-table" aria-label={label}>
        <thead>
          <tr>
            {columns.map((c, i) => (
              <Fragment key={c.key}>
                <th style={{ width: c.width, textAlign: alignOf(c, i) }}>{c.label}</th>
                {i === 0 && rowActions && <th aria-hidden className="tg-table__actions" />}
              </Fragment>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length + (rowActions ? 1 : 0)} className="tg-table__empty">
                {empty}
              </td>
            </tr>
          )}
          {rows.map((r) => {
            const k = rowKey(r);
            return (
              <tr
                key={k}
                aria-selected={selected === undefined ? undefined : k === selected}
                data-clickable={onRowClick ? "" : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                onClick={onRowClick && (() => onRowClick(r))}
                onKeyDown={onRowClick && ((e) => e.key === "Enter" && onRowClick(r))}
              >
                {columns.map((c, i) => (
                  <Fragment key={c.key}>
                    <td style={{ textAlign: alignOf(c, i), fontVariantNumeric: alignOf(c, i) === "right" ? "tabular-nums" : undefined }} data-mono={c.mono || undefined} data-wrap={c.wrap || undefined}>
                      {c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? "")}
                    </td>
                    {i === 0 && rowActions && (
                      <td className="tg-table__actions" onClick={(e) => e.stopPropagation()}>
                        <span className="tg-table__actions-row">{rowActions(r)}</span>
                      </td>
                    )}
                  </Fragment>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export type Level = "debug" | "info" | "warn" | "error";
/** A tiny level tag for logs: Debug (grey), Info (blue), Warn (amber), Error (red). */
/** A log line's level: a Chip in a palette colour, the same pill as every other tag (decided Dec 6). */
const LEVEL_TONE: Record<Level, Tone> = { debug: "stone", info: "blue", warn: "amber", error: "red" };
export function LevelTag({ level }: { level: Level }) {
  return (
    <Chip tone={LEVEL_TONE[level]} className="tg-level" data-level={level}>
      {level === "warn" ? "Warn" : level[0].toUpperCase() + level.slice(1)}
    </Chip>
  );
}

/** Marks every match of `query` in `text` (case-insensitive), for search and filter results. */
export function Highlight({ text, query }: { text: string; query?: string }) {
  if (!query) return <>{text}</>;
  const q = query.toLowerCase();
  const out: ReactNode[] = [];
  let i = 0;
  const lower = text.toLowerCase();
  for (let at = lower.indexOf(q); at >= 0; at = lower.indexOf(q, i)) {
    if (at > i) out.push(text.slice(i, at));
    out.push(
      <mark key={at} className="tg-mark">
        {text.slice(at, at + q.length)}
      </mark>,
    );
    i = at + q.length;
  }
  out.push(text.slice(i));
  return <>{out}</>;
}

/** A log: one line per entry with its time, a level tag and the words, matches highlighted. Newest last. */
export function LogList({ entries, query, label = "Log", className }: { entries: { id: string; time: string; level: Level; text: string; source?: string }[]; query?: string; label?: string; className?: string }) {
  return (
    <div role="log" aria-label={label} className={cx("tg-log", className)}>
      {entries.map((e) => (
        <div key={e.id} className="tg-log__row" data-level={e.level}>
          <span className="tg-log__time">{e.time}</span>
          <LevelTag level={e.level} />
          {e.source && <span className="tg-log__source">{e.source}</span>}
          <span className="tg-log__text">
            <Highlight text={e.text} query={query} />
          </span>
        </div>
      ))}
    </div>
  );
}

// ---------- Filter bar ----------

/** One compact row of filters above a list or log: search, a level picker, Clear. Children get the dense sizes. */
export function FilterBar({ className, children, label = "Filters", ...rest }: HTMLAttributes<HTMLDivElement> & { label?: string }) {
  return (
    <div role="search" aria-label={label} className={cx("tg-filter-bar tg-dense", className)} {...rest}>
      {children}
    </div>
  );
}

// ---------- Code ----------

const CODE_RULES: [string, RegExp][] = [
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
export function tokenize(code: string): [string, string][] {
  const out: [string, string][] = [];
  let rest = code;
  let prev = "";
  while (rest) {
    let hit: [string, string] | null = null;
    for (const [kind, re] of CODE_RULES) {
      if (kind === "property" && !prev.endsWith(".")) continue;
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
export function CodeBlock({
  code,
  lineNumbers,
  copy,
  wrap,
  plain,
  maxLines,
  className,
}: {
  code: string;
  /** For code people read in a tool and point at by line. Not for code they copy. */
  lineNumbers?: boolean;
  /** A copy button in the corner: for anything people paste somewhere else. It always copies all of it. */
  copy?: boolean;
  /** Long lines wrap instead of scrolling sideways. */
  wrap?: boolean;
  /** No syntax colours, for text that isn't code (an agent's instructions, a list of steps). */
  plain?: boolean;
  /** Past this many lines the block stops, with "Show more" under it. */
  maxLines?: number;
  className?: string;
}) {
  const lines = code.replace(/\n$/, "").split("\n");
  const pre = useRef<HTMLPreElement>(null);
  const [long, setLong] = useState(false);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  useLayoutEffect(() => {
    const el = pre.current;
    if (!el || maxLines === undefined) return setLong(false);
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
  return (
    <div className={cx("tg-code-box", className)} data-copy={copy || undefined} data-long={long || undefined}>
      <pre
        ref={pre}
        className="tg-code"
        data-lines={lineNumbers || undefined}
        data-wrap={wrap || undefined}
        style={long && !open ? { maxHeight: `calc(${maxLines}lh + 14px)`, overflow: "hidden" } : undefined}
      >
        <code>
          {lines.map((l, i) => (
            <span key={i} className="tg-code__line">
              {plain
                ? l
                : tokenize(l).map(([k, t], j) =>
                    k === "plain" ? (
                      t
                    ) : (
                      <span key={j} className={`tg-tk-${k}`}>
                        {t}
                      </span>
                    ),
                  )}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
      {copy && (
        <Button variant="ghost" size="icon-sm" className="tg-code__copy" aria-label={copied ? "Copied" : "Copy"} title={copied ? "Copied" : "Copy"} onClick={onCopy}>
          {copied ? <Check /> : <Copy />}
        </Button>
      )}
      {long && (
        <div className="tg-code__more">
          <Button variant="ghost" size="sm" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? "Show less" : "Show more"}
            <CaretDown style={{ transform: open ? "rotate(180deg)" : undefined }} />
          </Button>
        </div>
      )}
    </div>
  );
}

/**
 * A Monaco editor theme in the Tangi code colours, read from the current CSS tokens (call it again after switching
 * light/dark): `monaco.editor.defineTheme("tangi", monacoTheme()); monaco.editor.setTheme("tangi")`.
 */
export function monacoTheme(root: Element = document.documentElement) {
  const cs = getComputedStyle(root);
  const v = (name: string) => cs.getPropertyValue(`--tangi-${name}`).trim().replace("#", "");
  const hex = (name: string) => `#${v(name)}`;
  const dark = root.classList.contains("tangi-dark") || (root as HTMLElement).dataset?.theme === "dark";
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
  } as const;
}

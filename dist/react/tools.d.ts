import { type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { type IconLike } from "./components.js";
/** A row of compact controls at the top of a panel: small icon buttons (each with a tooltip), a status and the main
 *  action on the right. Arrow keys move between buttons. Put `ToolbarSpacer` before what goes right. */
export declare function Toolbar({ label, className, children, ...rest }: HTMLAttributes<HTMLDivElement> & {
    label: string;
}): import("react").JSX.Element;
export declare const ToolbarSpacer: () => import("react").JSX.Element;
export declare const ToolbarSeparator: () => import("react").JSX.Element;
/** Quiet words about the current state ("saved ✓", "3 changes"). */
export declare const ToolbarStatus: ({ children }: {
    children: ReactNode;
}) => import("react").JSX.Element;
export type TreeNode = {
    id: string;
    label: ReactNode;
    icon?: IconLike;
    children?: TreeNode[];
    meta?: ReactNode;
    faint?: boolean;
};
/**
 * A file list or outline: folders open and close, one row is selected. Arrow keys move, → opens, ← closes or goes
 * to the parent, Enter picks. `onClose` adds a × on the selected or hovered row (open files).
 */
export declare function Tree({ nodes, selected, onSelect, expanded: expandedProp, onExpandedChange, onClose, label, className, }: {
    nodes: TreeNode[];
    selected?: string;
    onSelect?: (id: string) => void;
    expanded?: string[];
    onExpandedChange?: (ids: string[]) => void;
    onClose?: (id: string) => void;
    label: string;
    className?: string;
}): import("react").JSX.Element;
/**
 * Two panes with a handle between them that you drag (or move with arrow keys) to resize. `size` is the first pane's
 * size in px; nest Splits for three panes (side list | editor over a bottom panel).
 */
export declare function Split({ direction, size: sizeProp, defaultSize, min, max, onSizeChange, label, children, className, style, }: {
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
}): import("react").JSX.Element;
/** A thin strip along the bottom of a tool window: counts and states, quiet. Items can be buttons. */
export declare function StatusBar({ className, children, ...rest }: HTMLAttributes<HTMLElement>): import("react").JSX.Element;
export declare function StatusItem({ icon: I, tone, children, onClick, title }: {
    icon?: IconLike;
    tone?: "error" | "warning" | "success";
    children: ReactNode;
    onClick?: () => void;
    title?: string;
}): import("react").JSX.Element;
/** `wrap` lets a column's text run onto more lines instead of ending in "…" (notes, sentences). */
/** `align` (decided Dec 6): words left; numbers right; one same-size picture per cell (a flag, an icon) centred. The
 *  last column is always right-aligned, so the table ends on a straight edge 24 px in. */
export type Column<R> = {
    key: string;
    label: ReactNode;
    width?: number | string;
    align?: "left" | "center" | "right";
    mono?: boolean;
    wrap?: boolean;
    render?: (row: R) => ReactNode;
};
/** A compact data table: column headers, thin row lines, hover and an optional selected row. Rows can be clicked. */
export declare function Table<R>({ columns, rows, rowKey, selected, onRowClick, rowActions, empty, label, className, }: {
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
}): import("react").JSX.Element;
export type Level = "debug" | "info" | "warn" | "error";
/** A tiny level tag for logs: Debug (grey), Info (blue), Warn (amber), Error (red). */
export declare function LevelTag({ level }: {
    level: Level;
}): import("react").JSX.Element;
/** Marks every match of `query` in `text` (case-insensitive), for search and filter results. */
export declare function Highlight({ text, query }: {
    text: string;
    query?: string;
}): import("react").JSX.Element;
/** A log: one line per entry with its time, a level tag and the words, matches highlighted. Newest last. */
export declare function LogList({ entries, query, label, className }: {
    entries: {
        id: string;
        time: string;
        level: Level;
        text: string;
        source?: string;
    }[];
    query?: string;
    label?: string;
    className?: string;
}): import("react").JSX.Element;
/** One compact row of filters above a list or log: search, a level picker, Clear. Children get the dense sizes. */
export declare function FilterBar({ className, children, label, ...rest }: HTMLAttributes<HTMLDivElement> & {
    label?: string;
}): import("react").JSX.Element;
/** Splits code into coloured pieces (a light TypeScript/JSON/YAML pass, good enough for snippets). */
export declare function tokenize(code: string): [string, string][];
/** A read-only code snippet in the Tangi code colours (`code-*` tokens), with optional line numbers. */
export declare function CodeBlock({ code, lineNumbers, copy, wrap, plain, maxLines, className, }: {
    code: string;
    /** For code people read in a tool and point at by line. Not for code they copy. */
    lineNumbers?: boolean;
    /** A copy button in the corner: for anything people paste somewhere else. It always copies all of it. */
    copy?: boolean;
    /** Long lines wrap instead of scrolling sideways. */
    wrap?: boolean;
    /** No syntax colours, for text that isn't code (an agent's instructions, a list of steps). */
    plain?: boolean;
    /** Past this many lines the block stops, with "Show all" under it. */
    maxLines?: number;
    className?: string;
}): import("react").JSX.Element;
/**
 * A Monaco editor theme in the Tangi code colours, read from the current CSS tokens (call it again after switching
 * light/dark): `monaco.editor.defineTheme("tangi", monacoTheme()); monaco.editor.setTheme("tangi")`.
 */
export declare function monacoTheme(root?: Element): {
    readonly base: "vs-dark" | "vs";
    readonly inherit: true;
    readonly rules: readonly [{
        readonly token: "";
        readonly foreground: string;
    }, {
        readonly token: "comment";
        readonly foreground: string;
        readonly fontStyle: "italic";
    }, {
        readonly token: "keyword";
        readonly foreground: string;
    }, {
        readonly token: "string";
        readonly foreground: string;
    }, {
        readonly token: "number";
        readonly foreground: string;
    }, {
        readonly token: "type";
        readonly foreground: string;
    }, {
        readonly token: "identifier";
        readonly foreground: string;
    }, {
        readonly token: "delimiter";
        readonly foreground: string;
    }];
    readonly colors: {
        readonly "editor.background": string;
        readonly "editor.foreground": string;
        readonly "editorLineNumber.foreground": string;
        readonly "editorLineNumber.activeForeground": string;
        readonly "editor.selectionBackground": string;
        readonly "editor.lineHighlightBackground": `${string}66`;
        readonly "editorCursor.foreground": string;
        readonly "editorIndentGuide.background1": string;
        readonly "editorWidget.background": string;
        readonly "editorWidget.border": string;
    };
};

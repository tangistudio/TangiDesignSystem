import { type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { type LayoutKind } from "./pieces.js";
import type { AppPlace } from "./appFrame.js";
import type { ThemeName, ThemePreference } from "./theme.js";
/** The first thing an app shows on its very first launch: the window opens on the splash colour (the accent's bright
 *  tangerine), peels open from the middle with a little juice, and Tangi pops in. A tap (or Enter, Space or Esc) skips
 *  it; `onDone` runs when it ends either way. Fills its parent (position it). Reduced motion: Tangi at rest, no peel. */
export declare function Splash({ onDone, duration, className, ...rest }: Omit<HTMLAttributes<HTMLDivElement>, "onClick"> & {
    onDone: () => void;
    duration?: number;
}): import("react").JSX.Element;
/** A line where text would be, in the app drawing. `width`: a CSS width ("45%", 20). */
export declare function SketchLine({ width, className, style }: {
    width: number | string;
    className?: string;
    style?: CSSProperties;
}): import("react").JSX.Element;
/** A card in the app drawing (the app's box colour, small corners). */
export declare function SketchCard({ className, ...rest }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
/** One page of the app, drawn with shapes: its title and a line under it, then `children` (cards and lines). With no
 *  children it draws a card of text with two outline chips and a small accent button, so the colour shows. */
export declare function SketchPage({ title, children, className, ...rest }: Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
    title: ReactNode;
}): import("react").JSX.Element;
export type AppSketchProps<T extends string = string> = {
    /** The app's main places (its own icons and names). */
    places: AppPlace<T>[];
    /** Drawn at the menu's end, past the places (usually Settings). */
    settings?: AppPlace<T>;
    /** Where the menu sits. */
    layout: LayoutKind;
    /** Draws a place's page with shapes. Default: `SketchPage` with the place's name. */
    page?: (place: AppPlace<T>) => ReactNode;
    /** The place shown first (default: the first). The menu works: click a place to see its page. */
    start?: T;
    /** The app's mark, 16 px (default: a tangerine dot). */
    logo?: ReactNode;
    /** Shows the drawing in this theme and colour theme only (default: what's around it). */
    theme?: ThemeName;
    colour?: string;
    /** Fades the window out (Done), leaving whatever is `behind`. */
    leaving?: boolean;
    /** Drawn behind the window, given its width (Tangi peeking). */
    behind?: (width: number) => ReactNode;
    /** Room above the window for what peeks over it. */
    roomAbove?: boolean;
    className?: string;
    style?: CSSProperties;
};
/** A simple drawing of the app in a Mac window, for the first run: the chosen menu layout with the app's own icons (a
 *  line where each name would be), and a page drawn with shapes, all in the colour tokens, so it takes the theme and
 *  colour as they're picked. Sized to the room left (at most 520 px wide, 16:10). */
export declare function AppSketch<T extends string>({ places, settings, layout, page, start, logo, theme, colour, leaving, behind, roomAbove, className, style, }: AppSketchProps<T>): import("react").JSX.Element;
/** The welcome, right after the first run (or whenever an app starts something new): Tangi, one big title and one
 *  row of ways to start. `actions`: the `StartPill`s (Welcome puts them in a row). */
export declare function Welcome({ title, actions, label, className, ...rest }: Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
    title: ReactNode;
    actions?: ReactNode;
    label?: string;
}): import("react").JSX.Element;
export type FirstRunPicks = {
    theme: ThemePreference;
    colour: string;
    layout: LayoutKind;
};
/** A colour theme to offer: its `data-tangi-theme` id, its name (the pill's tooltip) and, optionally, its dot colour. */
export type FirstRunColour = {
    id: string;
    name: string;
    swatch?: string;
};
/** Every colour theme in the tokens. */
export declare const FIRST_RUN_COLOURS: FirstRunColour[];
export type FirstRunProps<T extends string = string> = Pick<AppSketchProps<T>, "places" | "settings" | "page" | "logo"> & {
    /** Called once, on Done, with what was picked. Save them here; nothing is saved before. */
    onDone: (picks: FirstRunPicks) => void;
    /** Called on every pick, to show it elsewhere too (nothing is saved). */
    onChange?: (picks: FirstRunPicks) => void;
    /** Where the choices start (default: System, Tangi's colours, Side). */
    picks?: Partial<FirstRunPicks>;
    /** The colour themes offered (default: all of them). */
    colours?: FirstRunColour[];
    /** The menu layouts offered (default: Side, Top, Dock, Floatie). */
    layouts?: LayoutKind[];
    /** The place the drawing shows on the colours step (one with colour in it). Default: the first place. */
    colourPlace?: T;
    /** Start with the splash (default true; skipped with reduced motion). */
    splash?: boolean;
    /** Shown after Done, usually a `Welcome`: Tangi glides up from behind the drawing to its place over the title. */
    welcome?: ReactNode;
    className?: string;
    style?: CSSProperties;
};
/** The very first time an app opens: the splash, then three steps (theme, colours, menu), each a title and one row of
 *  choices over a live drawing of the app, with Back, dots and Next (Done on the last). The picks show on this screen
 *  only until Done; then `onDone` gets them, Tangi comes out from behind the drawing and glides up into `welcome`.
 *  ← and → step too. Fills its parent. */
export declare function FirstRun<T extends string>({ places, settings, page, logo, onDone, onChange, picks: initial, colours, layouts, colourPlace, splash, welcome, className, style, }: FirstRunProps<T>): import("react").JSX.Element;

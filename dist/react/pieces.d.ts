import { type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { type IconLike } from "./components.js";
/** A theme's two colours: `strong` (its buttons) and `soft` (its light tint; defaults to strong mixed into the card). */
export type ThemeColors = {
    strong: string;
    soft?: string;
};
/** One colour theme as a tiny window: a top bar, a card with two lines, the soft dot beside the strong button.
 *  Picked, it gets the accent ring and a light tick on the button. Put several in `ThemeTiles`. */
export declare function ThemeTile({ name, colors, selected, className, style, type, ...rest }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "name" | "color"> & {
    name: ReactNode;
    colors: ThemeColors;
    selected?: boolean;
}): import("react").JSX.Element;
/** A row of `ThemeTile`s (a radio group). */
export declare function ThemeTiles({ label, className, ...rest }: HTMLAttributes<HTMLDivElement> & {
    label?: string;
}): import("react").JSX.Element;
export type LayoutKind = "side" | "top" | "dock" | "floatie";
/** Where the menu sits (Side, Top, Dock, Floatie), drawn small in the current theme, the same height as a theme tile.
 *  Every kind draws the same page card. Picked, it gets the accent ring. Put several in `LayoutTiles`. */
export declare function LayoutTile({ kind, name, selected, className, type, ...rest }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "name"> & {
    kind: LayoutKind;
    name?: ReactNode;
    selected?: boolean;
}): import("react").JSX.Element;
/** A row of `LayoutTile`s (a radio group). */
export declare function LayoutTiles({ label, className, ...rest }: HTMLAttributes<HTMLDivElement> & {
    label?: string;
}): import("react").JSX.Element;
/** How the chosen place is marked: a peach pill (default), an ink pill, a soft grey pill, an outline, a short line
 *  beside it, a dot under it, or bold only (the icon turns solid). */
export type RailLook = "peach" | "ink" | "grey" | "outline" | "line" | "dot" | "bold";
export type RailItem<T extends string = string> = {
    id: T;
    label: string;
    icon: IconLike;
    activeIcon?: IconLike;
};
/** The menu down the left for four or five main places: 22 px icons with their names under them. `logo` sits on top,
 *  `footer` (a `RailButton`, usually Settings) at the bottom. */
export declare function Rail<T extends string>({ items, value, onChange, look, logo, footer, label, className, style, }: {
    items: RailItem<T>[];
    value?: T;
    onChange: (id: T) => void;
    look?: RailLook;
    logo?: ReactNode;
    footer?: ReactNode;
    label?: string;
    className?: string;
    style?: CSSProperties;
}): import("react").JSX.Element;
/** An icon-only place in a `Rail` (Settings at the bottom): a 40 px square marked like the rail's items. */
export declare const RailButton: import("react").ForwardRefExoticComponent<ButtonHTMLAttributes<HTMLButtonElement> & {
    label: string;
    current?: boolean;
} & import("react").RefAttributes<HTMLButtonElement>>;
/** A first step with a few ways in (Record / System audio / Upload): a white pill with a tinted round icon well and a
 *  short label. No subtitle. Put them in `StartPills`. */
export declare const StartPill: import("react").ForwardRefExoticComponent<ButtonHTMLAttributes<HTMLButtonElement> & {
    icon: IconLike;
    label: ReactNode;
} & import("react").RefAttributes<HTMLButtonElement>>;
export declare function StartPills({ className, ...rest }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
/** A script someone reads aloud: centred 18 px lines on a soft sunken card. New lines in the text are kept (a blank
 *  line starts a new paragraph). `art` sits on the top edge (the tangerines); `action` in the top-right corner (the
 *  script's language). `dim` fades it while the mic wakes up. */
export declare function StoryCard({ art, action, dim, className, children, ...rest }: HTMLAttributes<HTMLDivElement> & {
    art?: ReactNode;
    action?: ReactNode;
    dim?: boolean;
}): import("react").JSX.Element;
/** Seven tangerine bars that move while the mic listens, with Cancel and Stop recording (the primary button) under
 *  them. Give `level` (0 to 1, the mic's loudness) to move them with the voice; without it they breathe gently.
 *  Still when the system asks for reduced motion. */
export declare function RecordingBars({ level, onStop, onCancel, stopLabel, cancelLabel, className, }: {
    level?: number;
    onStop: () => void;
    onCancel?: () => void;
    stopLabel?: ReactNode;
    cancelLabel?: ReactNode;
    className?: string;
}): import("react").JSX.Element;
/** The one big place people type what to say: a white card with 18 px text and a footer for its controls (`footer`
 *  on the left: voice, quality, language; `actions` on the right: feeling, pause, Make clip). Pass `children` to use
 *  your own editor (give it `tg-script-box__text`) instead of the plain textarea. */
export declare const ScriptBox: import("react").ForwardRefExoticComponent<TextareaHTMLAttributes<HTMLTextAreaElement> & {
    footer?: ReactNode;
    actions?: ReactNode;
    children?: ReactNode;
    boxClassName?: string;
    boxStyle?: CSSProperties;
} & import("react").RefAttributes<HTMLTextAreaElement>>;
type InlinePillProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
    open?: boolean;
};
/** A pause inside the text, shown as its length ("1 s"). A button when it has `onClick` (to change it), plain otherwise. */
export declare function PausePill({ seconds, open, className, onClick, ...rest }: InlinePillProps & {
    seconds: number;
}): import("react").JSX.Element;
/** A laugh or sigh inside the text: its emoji and word in the pause pill's colours. `emojiOnly` drops the word. */
export declare function FeelingPill({ emoji, word, emojiOnly, open, className, onClick, ...rest }: InlinePillProps & {
    emoji: string;
    word: string;
    emojiOnly?: boolean;
}): import("react").JSX.Element;
/** The small title on top of a menu ("Add a feeling", "Your voices"). */
export declare function MenuTitle({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
/** A menu drawn in place (a popover card with menu rows), with an optional title. For a menu that opens from a
 *  trigger, put the same rows in `Menu` or `Popover`. */
export declare const MenuPanel: import("react").ForwardRefExoticComponent<Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
    title?: ReactNode;
    width?: number | string;
} & import("react").RefAttributes<HTMLDivElement>>;
/** One row in a `MenuPanel`: leading `media` (an 18 px icon or emoji, or a 28 px avatar with `avatar`), the name, then
 *  optional `meta` and `about` lines. `selected` is the pick (row tint plus Picked); `active` is the keyboard
 *  highlight; `end` holds marks such as `PersonalUse`; `caret` shows that it opens a second level. */
export declare const MenuRow: import("react").ForwardRefExoticComponent<Omit<ButtonHTMLAttributes<HTMLButtonElement>, "role" | "about"> & {
    media?: ReactNode;
    avatar?: boolean;
    meta?: ReactNode;
    about?: ReactNode;
    selected?: boolean;
    active?: boolean;
    end?: ReactNode;
    caret?: boolean;
    role?: "menuitemradio" | "menuitem" | "option";
} & import("react").RefAttributes<HTMLButtonElement>>;
export type Feeling = {
    id: string;
    name: string;
    emoji: string;
};
/** Tangi Voice's nine feelings. */
export declare const FEELINGS: Feeling[];
/** Add or change a feeling: each one with its emoji, the current one picked. */
export declare function FeelingsMenu({ title, feelings, value, onPick, className }: {
    title?: ReactNode;
    feelings?: Feeling[];
    value?: string;
    onPick: (id: string) => void;
    className?: string;
}): import("react").JSX.Element;
export type ColonItem = {
    kind: "feeling";
    feeling: Feeling;
} | {
    kind: "pause";
    seconds: number;
};
/** Quick inserts while typing: the feelings and pauses matching what follows a colon. `active` is the row Enter adds. */
export declare function ColonMenu({ items, active, onActive, onPick, className }: {
    items: ColonItem[];
    active?: number;
    onActive?: (i: number) => void;
    onPick: (item: ColonItem) => void;
    className?: string;
}): import("react").JSX.Element;
/** A licence limit on one option ("Personal use"), as a small chip with the full words in its tooltip. */
export declare function PersonalUse({ children, note }: {
    children?: ReactNode;
    note?: string;
}): import("react").JSX.Element;
export type QualityOption = {
    id: string;
    title: string;
    hint: ReactNode;
    disabled?: boolean;
};
export type ModelOption = {
    id: string;
    name: string;
    by?: string;
    size?: string;
    about?: ReactNode;
    personal?: boolean;
};
/** Pick an option and, one level in, how it's made: each row opens its models beside it. Models free for personal use
 *  only carry `PersonalUse`. */
export declare function QualityMenu({ options, value, open, onOpen, onPick, models, model, onPickModel, modelsTitle, className, }: {
    options: QualityOption[];
    value?: string;
    open?: string;
    onOpen?: (id: string) => void;
    onPick?: (id: string) => void;
    models?: ModelOption[];
    model?: string;
    onPickModel?: (id: string) => void;
    modelsTitle?: ReactNode;
    className?: string;
}): import("react").JSX.Element;
export type LanguageOption = {
    id: string;
    name: string;
    native?: string;
};
/** A long list people search: a search field on top, each language with its own name under it, the current one picked. */
export declare function LanguageMenu({ languages, value, onPick, placeholder, maxHeight, width, autoFocus, className, }: {
    languages: LanguageOption[];
    value?: string;
    onPick: (id: string) => void;
    placeholder?: string;
    maxHeight?: number;
    width?: number;
    autoFocus?: boolean;
    className?: string;
}): import("react").JSX.Element;
export type WalkthroughTip = {
    art: ReactNode;
    lines: string[];
};
/** A few tips before a first try ("Before you start"): each a picture over one or two short lines (break them by hand)
 *  in a lightly hand-drawn box, then "Don't show this again" and Got it. A dialog over a warm scrim; `inline` draws
 *  just the card in place (for a design page). */
export declare function Walkthrough({ title, tips, hide, onHide, onDone, doneLabel, hideLabel, inline, }: {
    title?: ReactNode;
    tips: WalkthroughTip[];
    hide?: boolean;
    onHide?: (hide: boolean) => void;
    onDone: () => void;
    doneLabel?: ReactNode;
    hideLabel?: ReactNode;
    inline?: boolean;
}): import("react").JSX.Element;
export {};

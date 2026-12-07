import { type ButtonHTMLAttributes, type ComponentType, type CSSProperties, type HTMLAttributes, type ReactNode, type Ref, type TextareaHTMLAttributes } from "react";
import { type IconLike } from "./components.js";
import { type PickerVariant } from "./picker.js";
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
/** The Look tiles' frame with any picture inside (decided Dec 5, from Tangi Flags): a 68 px picture above its name, an
 *  accent ring when picked. For one of a few looks where a small picture shows the difference (flag palettes, card
 *  styles). Colour themes and menu layouts have their own: ThemeTile and LayoutTile. Put them in `PickTiles`. */
export declare function PickTile({ name, selected, className, children, type, ...rest }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "name"> & {
    name: ReactNode;
    selected?: boolean;
}): import("react").JSX.Element;
/** A row of `PickTile`s (a radio group), two to four across. */
export declare function PickTiles({ label, className, ...rest }: HTMLAttributes<HTMLDivElement> & {
    label: string;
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
/** `keys`: the place's shortcut (e.g. "mod+1"), shown as a keys-only tip by `TitleTips`. */
export type RailItem<T extends string = string> = {
    id: T;
    label: string;
    icon: IconLike;
    activeIcon?: IconLike;
    keys?: string;
};
/** The menu down the left for four or five main places: 24 px icons with their names under them. `logo` sits on top,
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
/** The chosen place's pill: it slides from the old place to the new one whenever `dep` changes. Its colour comes from
 *  the nav's `data-look` (--tg-pick). */
export declare function SlidePill({ id, dep, radius, className }: {
    id: string;
    dep: unknown;
    radius: number;
    className?: string;
}): import("react").JSX.Element;
/** The Line or Dot look's mark beside or under the chosen place; it slides between places too. */
export declare function SlideMark({ dep, className }: {
    dep: unknown;
    className?: string;
}): import("react").JSX.Element;
/** An icon-only place in a `Rail` (Settings at the bottom): a 40 px square marked like the rail's items. */
export declare const RailButton: import("react").ForwardRefExoticComponent<ButtonHTMLAttributes<HTMLButtonElement> & {
    label: string;
    current?: boolean;
} & import("react").RefAttributes<HTMLButtonElement>>;
/** A white pill with a tinted round well and a short label. No subtitle. Put them in `StartPills`.
 *  - A way in (Record / System audio / Upload): `icon` and `onClick`.
 *  - One of a few choices (the first run's theme and colour): add `selected` (true or false) and it becomes a radio;
 *    the picked one takes the selected row colour and its icon fills.
 *  - A colour choice: `swatch` (a CSS colour) instead of `icon`; the well is tinted in that colour with a dot of it.
 *  - `hideLabel`: a 56 px circle with no words; the label becomes its name and tooltip. With `swatch` it is one
 *    40 px dot on the plain pill (no tinted well), as big as a named pill's circle. A row of these stays on one line. */
export declare const StartPill: import("react").ForwardRefExoticComponent<ButtonHTMLAttributes<HTMLButtonElement> & {
    icon?: ComponentType<{
        size?: number;
        weight?: "regular" | "bold" | "fill";
    }>;
    swatch?: string;
    label: ReactNode;
    selected?: boolean;
    hideLabel?: boolean;
} & import("react").RefAttributes<HTMLButtonElement>>;
/** A row of `StartPill`s. Give it `label` when the pills are choices, so it reads as one radio group. */
export declare function StartPills({ label, className, ...rest }: HTMLAttributes<HTMLDivElement> & {
    label?: string;
}): import("react").JSX.Element;
/** A card with Tangi (or any art) on its top edge: centred 18 px lines on a plain card, like a script someone reads
 *  aloud. The card tucks 20 px under the art, so Tangi sits in front of its top edge (decided Dec 5; give Tangi
 *  `height={84}`). New lines in the text are kept (a blank
 *  line starts a new paragraph). `art` sits on the top edge (the tangerines); `action` in the top-right corner (the
 *  script's language). `dim` fades it while the mic wakes up. */
export declare function TangiCard({ art, action, dim, className, children, ...rest }: HTMLAttributes<HTMLDivElement> & {
    art?: ReactNode;
    action?: ReactNode;
    dim?: boolean;
}): import("react").JSX.Element;
/** @deprecated Old name of `TangiCard`. */
export declare const StoryCard: typeof TangiCard;
/** @deprecated An old exploration (Dec 5): Tangi Voice records with the mascot's `VoiceBars`. Not shown in the showcase.
 *  Seven tangerine bars that move while the mic listens, with Cancel and Stop recording (the primary button) under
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
 *  your own editor (give it `tg-script-box__text`) instead of the plain textarea. `boxRef` reaches the box itself (to
 *  measure it), with or without your own editor. */
export declare const ScriptBox: import("react").ForwardRefExoticComponent<TextareaHTMLAttributes<HTMLTextAreaElement> & {
    footer?: ReactNode;
    actions?: ReactNode;
    children?: ReactNode;
    boxClassName?: string;
    boxStyle?: CSSProperties;
    boxRef?: Ref<HTMLDivElement>;
} & import("react").RefAttributes<HTMLTextAreaElement>>;
type InlinePillProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
    open?: boolean;
    still?: boolean;
};
/** A pause's label: "No pause", "0.5 s", "1 s". */
export declare const pauseLabel: (s: number) => string;
/** A pause pill as an HTML string, for an editor that builds its HTML itself (a contenteditable box). Looks the same as
 *  `PausePill`. `open` lights it while its menu is open; `still` for text you can't change; `small` on a clip's wave.
 *  `editing` hides it (keeping its room) while a `PauseLengthField` drawn over it takes its place. */
/**
 * One space each side of a pill, like a word. Pass the character just before and after the pill ("" at a line's start
 * or end, null for another pill). Spread the result on the pill: a side gets data-gap-before / -after when no space
 * was typed there. Between two touching pills only the first gets the gap, so it's never two.
 */
export declare const pillGaps: (prev: string | null, next: string | null) => {
    "data-gap-before": string | undefined;
    "data-gap-after": string | undefined;
};
/** pillGaps for pills already in an editable box: sets both attributes from what's beside each pill. Run it after every change. */
export declare function markPillGaps(root: HTMLElement): void;
export declare function pausePillHtml(seconds: number, { open, still, small, editing }?: {
    open?: boolean;
    still?: boolean;
    small?: boolean;
    editing?: boolean;
}): string;
/** A feeling pill as an HTML string, for a contenteditable box: one piece holding only the emoji, the word drawn by CSS
 *  from `data-word` (so the text inside stays one character). `look: "emoji"` drops the word. Looks the same as
 *  `FeelingPill`. */
export declare function feelingPillHtml(id: string, word: string, emoji: string, look?: "pill" | "emoji", { open, still }?: {
    open?: boolean;
    still?: boolean;
}): string;
/** "1.5", "1,5 s", ".6", "2s" as seconds (0 to `max`); anything else is undefined. */
export declare function parsePauseSeconds(text: string, max?: number): number | undefined;
/** A pause pill turned into a small number field, to type a length in seconds: same height and colours, as wide as
 *  what's typed, with "s" after it (not when `small`). Enter or leaving the field keeps a new length (`onCommit`); Esc,
 *  an unchanged length or something that isn't a number calls `onCancel`. Draw it in place of the pill; if it floats
 *  over the pill instead, mark the pill `data-editing` (or `pausePillHtml(s, { editing: true })`) to hide it meanwhile. */
export declare function PauseLengthField({ seconds, small, max, autoFocus, commitOnBlur, onCommit, onCancel, className, style, }: {
    /** With a menu under the field, turn this off so clicking a menu row doesn't end the edit first. */
    commitOnBlur?: boolean;
    seconds: number;
    small?: boolean;
    /** The longest pause it takes; longer lengths are cut to it. */
    max?: number;
    autoFocus?: boolean;
    onCommit: (seconds: number) => void;
    onCancel: () => void;
    className?: string;
    style?: CSSProperties;
}): import("react").JSX.Element;
/** A pause inside the text, shown as its length ("1 s"). A button when it has `onClick` (to change it), plain otherwise.
 *  `still` for text you can't change (no hover); `small` on a clip's wave. `editing` turns it into a `PauseLengthField`
 *  in place, with `onCommit` and `onCancel`. */
export declare function PausePill({ seconds, open, still, small, editing, onCommit, onCancel, className, onClick, ...rest }: InlinePillProps & {
    seconds: number;
    small?: boolean;
    editing?: boolean;
    onCommit?: (seconds: number) => void;
    onCancel?: () => void;
}): import("react").JSX.Element;
/** "Said your way" and other small labels in the pause pill's colours, at 12 px: on a sentence's card, beside its text. */
export declare function SaidPill({ className, ...rest }: HTMLAttributes<HTMLSpanElement>): import("react").JSX.Element;
/** A laugh or sigh inside the text: its emoji and word in the pause pill's colours, drawn the same way as
 *  `feelingPillHtml` (the word comes from CSS). `emojiOnly` drops the word; `id` goes in `data-feeling` (the word if not
 *  given). */
export declare function FeelingPill({ emoji, word, id, emojiOnly, open, still, className, onClick, ...rest }: InlinePillProps & {
    emoji: string;
    word: string;
    id?: string;
    emojiOnly?: boolean;
}): import("react").JSX.Element;
/** The small title on top of a menu ("Add a feeling", "Your voices"). */
export declare function MenuTitle({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
/** A menu drawn in place (a popover card with menu rows), with an optional title. Up, Down, Home and End move between
 *  its rows; Enter or Space picks one. For a menu that opens from a trigger, put the same rows in `Menu` or `Popover`. */
export declare const MenuPanel: import("react").ForwardRefExoticComponent<Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
    title?: ReactNode;
    width?: number | string;
} & import("react").RefAttributes<HTMLDivElement>>;
/** One row in a `MenuPanel`: leading `media` (an 18 px icon or emoji, or a 28 px avatar with `avatar`), the name, then
 *  optional `meta` and `about` lines. `selected` is the pick (row tint plus Picked); `active` is the keyboard
 *  highlight; `end` holds marks such as `PersonalUse`; `caret` shows that it opens a second level. `action` is a button
 *  of its own before the Picked mark (a `MenuRowAction`, e.g. delete): clicking it doesn't pick the row, and the row
 *  becomes a focusable element that isn't a button (a button can't hold one), still picked with Enter or Space. */
export declare const MenuRow: import("react").ForwardRefExoticComponent<Omit<ButtonHTMLAttributes<HTMLButtonElement>, "role" | "about"> & {
    media?: ReactNode;
    avatar?: boolean;
    meta?: ReactNode;
    about?: ReactNode;
    selected?: boolean;
    active?: boolean;
    end?: ReactNode;
    caret?: boolean;
    action?: ReactNode;
    role?: "menuitemradio" | "menuitem" | "option";
} & import("react").RefAttributes<HTMLButtonElement>>;
/** A small round icon button inside a `MenuRow` (its `action`): delete, edit. `label` names it and shows on hover. */
export declare const MenuRowAction: import("react").ForwardRefExoticComponent<Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
    label: string;
    children: ReactNode;
} & import("react").RefAttributes<HTMLButtonElement>>;
export type Feeling = {
    id: string;
    name: string;
    emoji: string;
};
/** Tangi Voice's nine feelings. */
export declare const FEELINGS: Feeling[];
type PanelProps = Omit<HTMLAttributes<HTMLDivElement>, "title" | "onKeyDown">;
/** Add or change a feeling: each one with its emoji, the current one picked. With `onRemove`, the picked row gets a
 *  trash button to take the feeling out. Panel props (ref, role, aria-label, tabIndex, className, style) pass through,
 *  so an app can place it at the caret. */
export declare const FeelingsMenu: import("react").ForwardRefExoticComponent<PanelProps & {
    title?: ReactNode;
    feelings?: Feeling[];
    value?: string;
    onPick: (id: string) => void;
    onRemove?: () => void;
    removeLabel?: string;
} & import("react").RefAttributes<HTMLDivElement>>;
export type ColonItem = {
    kind: "feeling";
    feeling: Feeling;
} | {
    kind: "pause";
    seconds: number;
};
/** Quick inserts while typing: the feelings and pauses matching what follows a colon. `active` is the row Enter adds
 *  (marked `data-active`, so it can be scrolled into view). `rowRole="option"` makes it a listbox, for when the caret
 *  stays in the text. Panel props pass through. */
export declare const ColonMenu: import("react").ForwardRefExoticComponent<PanelProps & {
    items: ColonItem[];
    active?: number;
    onActive?: (i: number) => void;
    onPick: (item: ColonItem) => void;
    rowRole?: "menuitem" | "option";
} & import("react").RefAttributes<HTMLDivElement>>;
/** A licence limit on one option: a quiet info icon, with the words in its tooltip. */
export declare function PersonalUse({ note }: {
    note?: string;
}): import("react").JSX.Element;
export type QualityOption = {
    id: string;
    title: string;
    hint: ReactNode;
    /** A third, fainter line: what it costs the first time ("2.5 GB download the first time"). */
    cost?: ReactNode;
    disabled?: boolean;
    /** Why it can't be picked now, shown in place of the hint (the row is disabled too). */
    disabledReason?: ReactNode;
    /** This row's second level. */
    models?: ModelOption[];
    /** This row's second level in titled groups ("Coming soon"). */
    modelGroups?: ModelGroup[];
    /** The title on top of this row's second level ("Models that support feelings"). */
    modelsTitle?: ReactNode;
};
export type ModelOption = {
    id: string;
    name: string;
    by?: string;
    size?: string;
    about?: ReactNode;
    personal?: boolean;
    disabled?: boolean;
};
/** A titled part of a second level ("Recommended", "Other models"); a `disabled` group's rows are greyed and can't be
 *  picked. `foldable` starts it folded behind its title with a count, like the Picker's AI voices, unless it holds the
 *  pick (decided Dec 5: Other models folds). Keep its state yourself with `open` + `onOpenChange`. */
export type ModelGroup = {
    title?: ReactNode;
    options: ModelOption[];
    disabled?: boolean;
    foldable?: boolean;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
};
/** Pick an option and, one level in, how it's made: pointing at a row (or clicking it) opens its models beside it, at
 *  once for the first row, after 150 ms when moving to another and closing 300 ms after the pointer leaves. Rows
 *  without a second level pick on click. Give each option its own `models` / `modelGroups` / `modelsTitle`, or keep the
 *  open row yourself with `open` + `onOpen` and pass `models` for it. Models free for personal use only carry
 *  `PersonalUse`. The picked row shows the tick and the ›, like every row with a second level. */
export declare const QualityMenu: import("react").ForwardRefExoticComponent<{
    options: QualityOption[];
    value?: string;
    /** The row whose second level is open, if you keep it yourself. */
    open?: string;
    onOpen?: (id: string) => void;
    onPick?: (id: string) => void;
    /** The open row's models, when options don't carry their own. */
    models?: ModelOption[];
    modelGroups?: ModelGroup[];
    model?: string;
    /** A model was picked, in the row `option`. */
    onPickModel?: (id: string, option: string) => void;
    modelsTitle?: ReactNode;
    /** Rows open a second level (on by default when there are models). */
    levels?: boolean;
    width?: number;
    flyoutWidth?: number;
    className?: string;
    style?: CSSProperties;
} & import("react").RefAttributes<HTMLDivElement>>;
/**
 * Quality as a pill that opens a `QualityMenu`: `variant="outline"` in an editor, `variant="field"` for a full-width
 * row in a form (its menu as wide as it), or `size="sm"` with a `prefix` ("Quality") as a small chip. Picking a model in
 * the second level picks its row too. Placed like `Picker`.
 */
export declare function QualityPicker({ options, value, model, onPick, models, modelGroups, modelsTitle, levels, label, placeholder, variant, size, prefix, tooltip, disabled, disabledReason, width, flyoutWidth, align, className, }: {
    options: QualityOption[];
    value?: string;
    model?: string;
    /** A row was picked; `model` when it was picked through its second level. */
    onPick: (id: string, model?: string) => void;
    models?: ModelOption[];
    modelGroups?: ModelGroup[];
    modelsTitle?: ReactNode;
    levels?: boolean;
    label?: string;
    /** Shown on the pill while there's no value yet. */
    placeholder?: ReactNode;
    variant?: PickerVariant;
    size?: "lg" | "sm";
    prefix?: ReactNode;
    tooltip?: ReactNode;
    disabled?: boolean;
    disabledReason?: ReactNode;
    width?: number;
    flyoutWidth?: number;
    align?: "start" | "center" | "end";
    className?: string;
}): import("react").JSX.Element;
export type LanguageOption = {
    id: string;
    name: string;
    /** Its own name ("فارسی"), the second line. */
    native?: string;
    /** The `lang` of the native name ("fa"), so it gets the right font and direction. */
    nativeLang?: string;
    /** More words that find it in a search (its English name, other spellings). */
    aliases?: string[];
    /** A flag emoji or picture, in a 24 px box before the name. */
    media?: ReactNode;
};
/** A long list people search: a search field on top, each language with its own name under it, the current one picked.
 *  `featured` is the short list shown before searching (the current one is added on top if it isn't in it); a search
 *  looks through every language, its own name, `aliases` and id, and shows the first 80. Opens with the pick in the
 *  middle of the list. `footer` (hidden while searching) is usually a `PopoverFooter`. */
export declare const LanguageMenu: import("react").ForwardRefExoticComponent<{
    languages: LanguageOption[];
    value?: string;
    onPick: (id: string) => void;
    featured?: string[];
    placeholder?: string;
    /** The list's height; `null` lets the menu around it decide (a `LanguagePicker`). */
    maxHeight?: number | null;
    width?: number;
    autoFocus?: boolean;
    /** The line when a search finds nothing. */
    empty?: (query: string) => ReactNode;
    footer?: (close: () => void) => ReactNode;
    /** Closes the menu it's in, for the footer. */
    onClose?: () => void;
    className?: string;
    style?: CSSProperties;
} & import("react").RefAttributes<HTMLDivElement>>;
/** A language as an outline pill that opens a `LanguageMenu`, placed like `Picker` (at most 440 px tall, capped to the
 *  room on its side). `tooltip` says why it's set ("Tangi heard this language in your text"). */
export declare function LanguagePicker({ languages, value, onPick, featured, placeholder, empty, footer, label, tooltip, variant, size, prefix, disabled, disabledReason, width, maxHeight, align, className, }: {
    languages: LanguageOption[];
    value?: string;
    onPick: (id: string) => void;
    featured?: string[];
    placeholder?: string;
    empty?: (query: string) => ReactNode;
    /** One action under the list, hidden while searching; gets a function that closes the menu. */
    footer?: (close: () => void) => ReactNode;
    label?: string;
    tooltip?: ReactNode;
    variant?: PickerVariant;
    size?: "lg" | "sm";
    prefix?: ReactNode;
    disabled?: boolean;
    disabledReason?: ReactNode;
    width?: number;
    maxHeight?: number;
    align?: "start" | "center" | "end";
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

import { type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { type IconLike } from "./components.js";
/** A palette hue from tokens.json, e.g. "green", "blue", "purple". */
export type Tone = "red" | "orange" | "amber" | "green" | "teal" | "blue" | "purple" | "pink" | "cocoa" | "stone";
export declare const Checkbox: import("react").ForwardRefExoticComponent<Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & import("react").RefAttributes<HTMLInputElement>>;
/**
 * A choice inside a dialog or panel (replaces a bare checkbox there): a soft card you click anywhere on, with a tick box
 * in the accent colour, a title and an optional quieter line. Checked, it takes the selected tint.
 * Put numbers like sizes in `hint`, not the title, so the title never wraps.
 */
export declare function OptionCheck({ checked, onChange, title, hint, className, ...rest }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "title" | "role"> & {
    checked: boolean;
    onChange: (checked: boolean) => void;
    title: ReactNode;
    hint?: ReactNode;
}): import("react").JSX.Element;
export declare const Switch: import("react").ForwardRefExoticComponent<Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role"> & import("react").RefAttributes<HTMLInputElement>>;
/** Small label for dates, tags and statuses. `variant="accent"` for "Today"-style highlights, `tone` for a palette colour. */
export declare function Chip({ icon: I, tone, variant, className, style, children, ...rest }: HTMLAttributes<HTMLSpanElement> & {
    icon?: IconLike;
    tone?: Tone;
    variant?: "neutral" | "accent" | "outline";
}): import("react").JSX.Element;
/** @deprecated Use `Chip`: the same grey pill. No app uses this one. */
export declare function Count({ className, ...rest }: HTMLAttributes<HTMLSpanElement>): import("react").JSX.Element;
/** A language's flag, then words, on one line: a voice's second line (decided Dec 5). In a menu: the flag, how it sounds,
 *  an accent's city ("🇨🇳 Young and natural · Beijing"). In a list of voices: the flag, the voice type and the city
 *  ("🇨🇳 Male · Beijing"). Pass the 18 px Tangi Flag with its pale outline as `flag`; with no flag, write the language's
 *  name in the words instead. */
export declare function FlagLine({ flag, children, className }: {
    flag?: ReactNode;
    children?: ReactNode;
    className?: string;
}): import("react").JSX.Element;
/** A status dot. `busy`: something is working right now (the voice engine waking up, speaking, learning): a soft halo in
 *  the dot's colour swells and settles behind it (decided Dec 5). */
export declare function Dot({ tone, color, busy, className, style }: {
    tone?: Tone;
    color?: string;
    busy?: boolean;
    className?: string;
    style?: CSSProperties;
}): import("react").JSX.Element;
/** `count`: a small number after the label ("Mine 4"). */
/** `tip`: a hover name, for an icon-only option (give `label` as hidden text for screen readers then). */
export type SegmentedOption<T extends string> = {
    value: T;
    label: ReactNode;
    icon?: IconLike;
    count?: ReactNode;
    tip?: string;
};
/** A few views of the same content (By project / By day / Board). */
/** `showLabel` puts the label beside the control on one line ("Corners  0 4 8 16"), for a row of settings. */
export declare function Segmented<T extends string>({ options, value, onChange, label, showLabel, className }: {
    options: SegmentedOption<T>[];
    value: T;
    onChange: (v: T) => void;
    label: string;
    showLabel?: boolean;
    className?: string;
}): import("react").JSX.Element;
/** The browser's own select, styled. Prefer `Picker` for choosing one of many; keep `Select` for long native lists
 *  inside forms where the system menu helps (countries, time zones). */
/** The browser's own dropdown, which opens the computer's menu over the field. For a choice in a form use
 *  `Picker variant="field"` inside `Field`; keep `Select inline` only where it already is. */
export declare const Select: import("react").ForwardRefExoticComponent<SelectHTMLAttributes<HTMLSelectElement> & {
    inline?: boolean;
} & import("react").RefAttributes<HTMLSelectElement>>;
export declare const Input: import("react").ForwardRefExoticComponent<InputHTMLAttributes<HTMLInputElement> & import("react").RefAttributes<HTMLInputElement>>;
export declare const Textarea: import("react").ForwardRefExoticComponent<TextareaHTMLAttributes<HTMLTextAreaElement> & import("react").RefAttributes<HTMLTextAreaElement>>;
/** Label + control + hint or error. The control gets the label's id automatically when it's the only child. */
export declare function Field({ label, optional, hint, error, children, className }: {
    label: ReactNode;
    optional?: boolean;
    hint?: ReactNode;
    error?: ReactNode;
    children: ReactNode;
    className?: string;
}): import("react").JSX.Element;
/** A search box. While it has text, a × clears it in one click (and Escape does too); the field keeps focus. */
export declare const SearchField: import("react").ForwardRefExoticComponent<Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
    onClear?: () => void;
} & import("react").RefAttributes<HTMLInputElement>>;
/** A bar that fills up, always with one line of words under it (decided Dec 5): the percent by default, or `text`
 *  ("About 2 min left", "Sentence 1 of 2 · About 10 seconds left"), about 12 px from the bar to the letters.
 *  `text={null}` drops the words, only where they're shown somewhere else nearby. Centre the bar and its line together
 *  on what sits beside them (a Play button). `size="lg"` is an 8 px bar (6 px by default). `glide={false}` drops the
 *  fill's easing, for a value that already moves every frame. */
export declare function Progress({ value, max, tone, label, text, status, size, glide, className }: {
    value: number;
    max?: number;
    tone?: Tone;
    label?: string;
    text?: ReactNode; /** @deprecated The same as `text` now: the words always sit under the bar. */
    status?: ReactNode;
    size?: "lg";
    glide?: boolean;
    className?: string;
}): import("react").JSX.Element;
/** A long wait where one thing is being made (a voice): the 8 px bar with a tangerine leaf riding its tip and two small
 *  stars twinkling beside it, then a line with where it's at on the left and the percentage on the right (decided
 *  Dec 5, from Tangi Voice). Still with reduced motion. */
export declare function LeafProgress({ value, max, label, status, className }: {
    value: number;
    max?: number;
    label: string;
    status?: ReactNode;
    className?: string;
}): import("react").JSX.Element;
export type Day = {
    date: Date;
    dots?: number;
    caption?: ReactNode;
};
/** A week (or any run) of days to pick from, e.g. the planner's week strip. */
export declare function DayPicker({ days, value, onChange, today, locale, className, }: {
    days: Day[];
    value?: Date | null;
    onChange?: (d: Date) => void;
    today?: Date;
    locale?: string;
    className?: string;
}): import("react").JSX.Element;
/** @deprecated Not used by any Tangi app (Dec 5): off the showcase until one needs it. */
export declare function List({ className, ...rest }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
/** @deprecated Not used by any Tangi app (Dec 5): off the showcase until one needs it.
 *  A row in a list: optional leading control, the label, and trailing meta (chips, dates, actions). */
export declare function ListRow({ leading, children, meta, done, className, ...rest }: HTMLAttributes<HTMLDivElement> & {
    leading?: ReactNode;
    meta?: ReactNode;
    done?: boolean;
}): import("react").JSX.Element;
export declare function Board({ className, ...rest }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
export declare function BoardColumn({ title, count, children, empty, className }: {
    title: ReactNode;
    count?: ReactNode;
    children?: ReactNode;
    empty?: ReactNode;
    className?: string;
}): import("react").JSX.Element;
export declare function BoardCard({ dragging, className, ...rest }: HTMLAttributes<HTMLDivElement> & {
    dragging?: boolean;
}): import("react").JSX.Element;
/** Modal dialog: backdrop, Escape and backdrop-click to close, focus moves in and returns. `eyebrow` is the small label above the title. */
export declare function Dialog({ open, onClose, eyebrow, title, children, footer, width, }: {
    open: boolean;
    onClose: () => void;
    eyebrow?: ReactNode;
    title: ReactNode;
    children?: ReactNode;
    footer?: ReactNode;
    width?: number;
}): import("react").ReactPortal | null;
/** The picked row's mark: a little orange dot with a white tick. */
/** `empty`: the same circle with no tick, for a row that can be ticked but isn't (pick-several lists). */
export declare function Picked({ className, empty }: {
    className?: string;
    empty?: boolean;
}): import("react").JSX.Element;
/** A row you pick from (voice lists, menus, history). Hover is a light tint, selected a stronger one plus the Picked mark. */
export declare const Option: import("react").ForwardRefExoticComponent<Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
    selected?: boolean;
    leading?: ReactNode;
} & import("react").RefAttributes<HTMLButtonElement>>;

import { type ButtonHTMLAttributes, type ReactNode } from "react";
/** `icon` leads the row in an 18 px box; `avatar` leads it as a 28 px picture: an image URL (cropped to a circle) or your
 *  own drawing (a ReactNode, shown as it is, not clipped). `description` adds a second, quieter line ("Dynamic, with real
 *  rhythm · English"); with it the picture grows to 32 px. A `disabled` row can't be picked; `disabledReason` says why on
 *  hover, and `trailing` goes at the row's end (e.g. a red alert), before the Picked mark when it's the pick. Labels in Farsi read right to left by themselves. */
export type PickerOption<T extends string> = {
    value: T;
    label: string;
    icon?: ReactNode;
    avatar?: string | ReactNode;
    description?: ReactNode;
    disabled?: boolean;
    disabledReason?: string;
    trailing?: ReactNode;
};
/** A titled group of rows in a Picker ("Your voices", "AI voices"). `foldable` starts it folded with a count, unless it holds the pick. */
export type PickerGroup<T extends string> = {
    title: ReactNode;
    options: PickerOption<T>[];
    foldable?: boolean;
    /** A foldable group's state, if you keep it yourself (e.g. remembered across pickers). */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
};
/** `outline` looks the same as `secondary` since "All outline" (Dec 5) and is kept so nothing breaks: leave it out. */
export type PickerVariant = "secondary" | "outline" | "field";
/** A Picker's trigger on its own, for pickers that draw their own menu (LanguagePicker, QualityPicker): the pill (or the
 *  full-width `field`) with an optional quieter `prefix` ("Quality"), the value and a caret that turns over while open.
 *  `caret={false}` drops the caret, for a chip that opens a popover rather than a list ("Speed 1.00×"). */
export declare const PickerTrigger: import("react").ForwardRefExoticComponent<Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "prefix"> & {
    variant?: PickerVariant;
    size?: "lg" | "sm";
    prefix?: ReactNode;
    leading?: ReactNode;
    open?: boolean;
    /** What's picked, shown on the pill. */
    value: ReactNode;
    /** Show the caret (on by default). */
    caret?: boolean;
} & import("react").RefAttributes<HTMLButtonElement>>;
/** "Headings, Labels +2": the first two picks, then how many more; `none` when nothing is picked. */
export declare function pickSummary(labels: string[], none?: string): string;
type PickOne<T extends string> = {
    multiple?: false;
    value: T;
    onChange: (v: T) => void;
};
/** `multiple`: pick several. Rows toggle and the menu stays open; the trigger sums up the picks (`summary` to word it yourself). */
type PickMany<T extends string> = {
    multiple: true;
    value: T[];
    onChange: (v: T[]) => void;
    summary?: ReactNode;
    none?: string;
};
/**
 * Choosing one of many: a gray pill with the current choice and a ⌄ that opens a menu of rows (hover `app-hover`, the
 * pick its <Picked /> mark; decided Dec 7, the tint is only where you point). Use it instead of the browser's own select. Picking closes it; Esc or a click
 * outside closes it too; arrow keys, Home and End move between rows. With `multiple` it picks several: the same menu and
 * rows, but every row leads with a check circle (empty until ticked) and there's no tick on the right; clicking toggles
 * a row and the menu stays open.
 */
export type PickerProps<T extends string> = {
    /** `sm` for a smaller pill (30 px), e.g. inside a list row. */
    size?: "lg" | "sm";
    /** What leads the trigger instead of the picked option's picture: your own drawing, placed as you like. */
    leading?: ReactNode;
    /** A quieter word before the value on the trigger ("Quality"). */
    prefix?: ReactNode;
    /** A hint on the trigger, shown in the package Tooltip (what the choice means, why it's set). */
    tooltip?: ReactNode;
    /** Locks the picker; `disabledReason` says why on hover ("Making your clip…"). */
    disabled?: boolean;
    disabledReason?: string;
    /** The rows. Leave empty when you pass `groups`. */
    options: PickerOption<T>[];
    /** Rows in titled groups instead of one list; a `foldable` group folds open with its title. */
    groups?: PickerGroup<T>[];
    /** What's being picked, for screen readers ("Microphone"). */
    label: string;
    /** Which edge of the trigger the menu lines up with. */
    align?: "start" | "center" | "end";
    /** `secondary` (gray fill) in toolbars and cards; `outline` (no fill, soft ring) when it sits straight on the page;
     *  `field` for a full-width row in a form (44 px, `app-box` fill) whose menu is as wide as it. */
    variant?: PickerVariant;
    className?: string;
    /** Menu width in px (a `field` menu is as wide as the field). */
    menuWidth?: number;
    /** The picked option's avatar sits on the pill's left end, a little tilted and peeking out over the top, so the pill
     *  keeps the height of the buttons beside it (Tangi Voice's voice picker). For an outline or secondary pill. */
    peek?: boolean;
    /** A small title on top of the rows ("Your voices"). */
    title?: ReactNode;
    /** One extra action under the rows, after a divider (e.g. "Show mic names"). Gets a function that closes the menu. */
    footer?: (close: () => void) => ReactNode;
} & (PickOne<T> | PickMany<T>);
export declare function Picker<T extends string>(props: PickerProps<T>): import("react").JSX.Element;
export {};

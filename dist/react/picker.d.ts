import { type ReactNode } from "react";
/** `icon` leads the row in an 18 px box; `avatar` leads it as a 28 px picture: an image URL (cropped to a circle) or your
 *  own drawing (a ReactNode, shown as it is, not clipped). `description` adds a second, quieter line ("Dynamic, with real
 *  rhythm · English"); with it the picture grows to 32 px. A `disabled` row can't be picked; `disabledReason` says why on
 *  hover, and `trailing` replaces the Picked mark (e.g. a red alert). Labels in Farsi read right to left by themselves. */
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
/**
 * Choosing one of many: a gray pill with the current choice and a ⌄ that opens a menu of rows (hover `app-hover`, the
 * pick `app-selected` plus <Picked />). Use it instead of the browser's own select. Picking closes it; Esc or a click
 * outside closes it too; arrow keys, Home and End move between rows.
 */
export declare function Picker<T extends string>({ value, options, onChange, label, align, variant, className, menuWidth, footer, title, groups, size, leading, disabled, disabledReason, }: {
    /** `sm` for a smaller pill (30 px), e.g. inside a list row. */
    size?: "lg" | "sm";
    /** What leads the trigger instead of the picked option's picture: your own drawing, placed as you like. */
    leading?: ReactNode;
    /** Locks the picker; `disabledReason` says why on hover ("Making your clip…"). */
    disabled?: boolean;
    disabledReason?: string;
    value: T;
    /** The rows. Leave empty when you pass `groups`. */
    options: PickerOption<T>[];
    /** Rows in titled groups instead of one list; a `foldable` group folds open with its title. */
    groups?: PickerGroup<T>[];
    onChange: (v: T) => void;
    /** What's being picked, for screen readers ("Microphone"). */
    label: string;
    /** Which edge of the trigger the menu lines up with. */
    align?: "start" | "end";
    /** `secondary` (gray fill) in toolbars and cards; `outline` (no fill, soft ring) when it sits straight on the page. */
    variant?: "secondary" | "outline";
    className?: string;
    /** Menu width in px. */
    menuWidth?: number;
    /** A small title on top of the rows ("Your voices"). */
    title?: ReactNode;
    /** One extra action under the rows, after a divider (e.g. "Show mic names"). Gets a function that closes the menu. */
    footer?: (close: () => void) => ReactNode;
}): import("react").JSX.Element;

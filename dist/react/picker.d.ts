import { type ReactNode } from "react";
/** `icon` leads the row in an 18 px box; `avatar` (an image URL) leads it as a 28 px circle instead.
 *  `description` adds a second, quieter line ("Dynamic, with real rhythm · English"); with it the picture grows to 32 px. */
export type PickerOption<T extends string> = {
    value: T;
    label: string;
    icon?: ReactNode;
    avatar?: string;
    description?: ReactNode;
};
/** A titled group of rows in a Picker ("Your voices", "AI voices"). `foldable` starts it folded with a count, unless it holds the pick. */
export type PickerGroup<T extends string> = {
    title: ReactNode;
    options: PickerOption<T>[];
    foldable?: boolean;
};
/**
 * Choosing one of many: a gray pill with the current choice and a ⌄ that opens a menu of rows (hover `app-hover`, the
 * pick `app-selected` plus <Picked />). Use it instead of the browser's own select. Picking closes it; Esc or a click
 * outside closes it too; arrow keys, Home and End move between rows.
 */
export declare function Picker<T extends string>({ value, options, onChange, label, align, variant, className, menuWidth, footer, title, groups, }: {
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

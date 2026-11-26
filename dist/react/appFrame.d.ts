import { type CSSProperties, type ReactNode } from "react";
import { type IconLike } from "./components.js";
import { type LayoutKind, type RailLook } from "./pieces.js";
/** A main place in the app. `keys`: its shortcut (e.g. "mod+1"), shown in its tip; `badge`: a quiet count beside its
 *  name where there's room (the Floatie menu). */
export type AppPlace<T extends string = string> = {
    id: T;
    label: string;
    icon: IconLike;
    activeIcon?: IconLike;
    keys?: string;
    badge?: ReactNode;
};
/** When the dock tucks away while you read: never, only in small windows (under 900 × 800, Tangi Voice's default), or always. */
export type DockTuck = "never" | "small" | "always";
export type PageWidth = "centred" | "full";
/** Tangi Voice's app frame: the nav in one of four `layout`s (side: the icon rail; top: tabs across the top; dock: a
 *  floating dock at the bottom that tucks to a small tab while you read; floatie: just the tangerine, which opens a
 *  menu of places) and the page (`children`) as a rounded panel in the page colour. The chosen place's pill slides
 *  from the old place to the new one; `look` sets how it's marked. `settings` is the Settings place, set apart
 *  (the gear at the end). `logo` goes first and leads to the first place; in Floatie it's the menu button. `name` is
 *  the app's name beside the logo in Top, on wide windows. The page is a CSS container (titles step down under
 *  34 rem), `pageWidth` centred (up to 1024 px) or full; its padding is 64 px, shrinking on narrow pages. */
export declare function AppFrame<T extends string>({ layout, places, current, onGo, settings, look, logo, name, pageWidth, dockTuck, label, className, style, children, }: {
    layout: LayoutKind;
    places: AppPlace<T>[];
    current: T;
    onGo: (id: T) => void;
    settings?: AppPlace<T>;
    look?: RailLook;
    logo?: ReactNode;
    name?: ReactNode;
    pageWidth?: PageWidth;
    dockTuck?: DockTuck;
    label?: string;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
}): import("react").JSX.Element;

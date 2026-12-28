import { type ReactNode } from "react";
export interface SiteEndLink {
    id: string;
    name: ReactNode;
    line: ReactNode;
    /** Opens in a new tab. Without it the link is a button. */
    href?: string;
    onClick?: () => void;
    /** Shown as "Coming soon" and not clickable. */
    disabled?: boolean;
}
/** Where the words sit in their columns: against the left of each column (the first flush with the page), each block
 *  in the middle of its column (still left-aligned), or the same left space in every column (the space the widest
 *  block gets when it's in the middle). */
export type SiteEndPlace = "edge" | "centred" | "even";
/** The line over the links: to the page's sides, or only across the three columns. */
export type SiteEndLine = "sides" | "columns";
export interface SiteEndProps {
    links: SiteEndLink[];
    /** The picture behind the links, e.g. `@tangi/design/assets/illustrations/tangi-studio/footer/footer-tangerine-15d.webp`. */
    art: string;
    label?: string;
    place?: SiteEndPlace;
    line?: SiteEndLine;
    id?: string;
    /** Extra class for the stage, e.g. the page's width wrapper. */
    stageClassName?: string;
    className?: string;
    children?: ReactNode;
}
export declare function SiteEnd({ links, art, label, place, line, id, stageClassName, className, children }: SiteEndProps): import("react").JSX.Element;

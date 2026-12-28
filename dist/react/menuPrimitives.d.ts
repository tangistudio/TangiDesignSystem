import { type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";
import { type IconLike } from "./components.js";
/** Shared menu box. Opening, positioning and keyboard handling belong to its caller. */
export declare const MenuSurface: import("react").ForwardRefExoticComponent<HTMLAttributes<HTMLDivElement> & import("react").RefAttributes<HTMLDivElement>>;
/** The same focusable row shell for actions and choices. A row with its own button uses a div to avoid nested buttons. */
export declare const MenuRowSurface: import("react").ForwardRefExoticComponent<ButtonHTMLAttributes<HTMLButtonElement> & {
    asDiv?: boolean;
} & import("react").RefAttributes<HTMLButtonElement>>;
/** Shared contents of a row: the two public APIs choose the pieces appropriate to an action or a selection. */
export declare function MenuRowContent(props: {
    children: ReactNode;
} & ({
    kind: "action";
    icon?: IconLike;
    description?: ReactNode;
    keys?: ReactNode;
} | {
    kind: "choice";
    media?: ReactNode;
    avatar?: boolean;
    meta?: ReactNode;
    about?: ReactNode;
    end?: ReactNode;
    action?: ReactNode;
    selected?: boolean;
    caret?: boolean;
})): import("react").JSX.Element;
/** Both public menu-heading names share this rendering, retaining their existing classes and semantics. */
export declare function MenuHeading({ children, kind }: {
    children: ReactNode;
    kind: "title" | "label";
}): import("react").JSX.Element;

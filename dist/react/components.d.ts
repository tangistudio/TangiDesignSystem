import { type ButtonHTMLAttributes, type ComponentType, type HTMLAttributes, type ReactNode } from "react";
/** Anything that renders an icon at a size: the named icons, or `(p) => <Icon icon={SomeIcon} {...p} />`. */
export type IconLike = ComponentType<{
    size?: number;
}>;
import { OS } from "./platform.js";
export declare const cx: (...c: (string | false | null | undefined)[]) => string;
export type ButtonVariant = "primary" | "secondary"
/** @deprecated Looks the same as `secondary` since "All outline" (Dec 5): leave `variant` out. */
 | "outline" | "ghost" | "link" | "danger" | "danger-solid"
/** @deprecated Use `primary`. */
 | "recording"
/** @deprecated Use `secondary`. */
 | "soft";
export type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon" | "icon-lg";
export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Its action is running (deleting, saving): the button is disabled and a thin ring takes the icon's place (an icon
     *  button) or sits before the words. Say what's happening nearby too (" · deleting…"). Decided Dec 5. */
    busy?: boolean;
    /** While `busy`, the action can really be stopped (a download, making a sentence again): the button stays clickable,
     *  a small stop square shows inside the ring on hover and focus, and clicking calls this. Decided Dec 5. */
    onStop?: () => void;
    /** While `busy`, how far along it is (0 to 1): the ring fills up instead of spinning. */
    progress?: number;
};
/** Flat pill button. One `primary` per screen for the next step (Stop recording too); `secondary` for everything else;
 *  `outline` for a quieter bordered one; `ghost` in toolbars; `link` for an action that reads like a link; `danger` to
 *  delete. An icon goes before the words, except an arrow or caret that says "next" or "opens", which goes after. Sizes: lg 38 (default), md 34, sm 30,
 *  xs 24; square icon buttons icon-xs 24, icon-sm 28, icon 32, icon-lg 38. `busy` while its action runs. */
export declare const Button: import("react").ForwardRefExoticComponent<ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Its action is running (deleting, saving): the button is disabled and a thin ring takes the icon's place (an icon
     *  button) or sits before the words. Say what's happening nearby too (" · deleting…"). Decided Dec 5. */
    busy?: boolean;
    /** While `busy`, the action can really be stopped (a download, making a sentence again): the button stays clickable,
     *  a small stop square shows inside the ring on hover and focus, and clicking calls this. Decided Dec 5. */
    onStop?: () => void;
    /** While `busy`, how far along it is (0 to 1): the ring fills up instead of spinning. */
    progress?: number;
} & import("react").RefAttributes<HTMLButtonElement>>;
/** The busy ring (decided Dec 5, from Tangi Voice's sentence card): a thin ring the size of the icon it stands in
 *  for, spinning, or filling up with `progress` (0 to 1). With `stop`, a small filled square shows inside it while its
 *  button is pointed at or focused, saying a click stops it. `Button busy` draws it; use it alone in your own button. */
export declare function BusyRing({ size, progress, stop }: {
    size?: number;
    progress?: number;
    stop?: boolean;
}): import("react").JSX.Element;
/** Buttons joined in a row (Archive | Report | Snooze): only the ends are rounded. */
export declare function ButtonGroup({ className, ...rest }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
/** Big option tile with a tinted icon well, e.g. Record / System audio / Upload on the opening screen. */
/** @deprecated An old exploration (a big choice between ways to start). Use `StartPills` with `selected` (choice pills). */
export declare const Tile: import("react").ForwardRefExoticComponent<ButtonHTMLAttributes<HTMLButtonElement> & {
    icon: IconLike;
    label: ReactNode;
    description?: ReactNode;
    active?: boolean;
} & import("react").RefAttributes<HTMLButtonElement>>;
/** @deprecated The same white box as `Card` (decided Dec 6: one name, Card). Still works. */
export declare function Panel({ className, ...rest }: HTMLAttributes<HTMLElement>): import("react").JSX.Element;
/** The big rounded brown feature card. */
export declare function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
/** One title + subtitle style for every screen. */
export declare function PageHeader({ title, description, actions, className }: {
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    className?: string;
}): import("react").JSX.Element;
/** A screen with nothing in it yet: art on top (the tangerines hanging out, or your own `art`), a title, a line or two,
 *  one action. Centred in the page's height; `inline` sits inside a section or a table instead (80 px above and below, a section-size title).
 *  `mascot={false}` drops the art. */
export declare function EmptyState({ title, children, action, mascot, art, inline }: {
    title: ReactNode;
    children?: ReactNode;
    action?: ReactNode;
    mascot?: boolean;
    art?: ReactNode;
    inline?: boolean;
}): import("react").JSX.Element;
/** Mascot speech bubble, in the thin handwriting font. */
/** @deprecated Dec 5: no app shows it; it lives in Figma (Design System to check). */
export declare function SpeechBubble({ className, ...rest }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
/** "mod+enter" → "⌘↵" on a Mac, "Ctrl+↵" on Windows and Linux. Pass `os` to show another computer's keys. */
export declare function keyLabel(combo: string, os?: OS): string;
/** A shortcut as soft keycaps, one per key, the same in tooltips and shortcut lists (decided Dec 5):
 *  <Keys combo="mod+enter" /> → ⌘ ↵ on a Mac (glyphs for ⌘ ⌥ ↵), Ctrl ↵ elsewhere. */
export declare function Keys({ combo, os, className }: {
    combo: string;
    os?: OS;
    className?: string;
}): import("react").JSX.Element;
/** @deprecated An old exploration (Dec 5): no Tangi app uses it, only Tangi Voice's landing page. Kept so that page
 *  still works; not shown in the showcase. */
export declare function Waveform({ playing, className }: {
    playing?: boolean;
    className?: string;
}): import("react").JSX.Element;
/** Asks "Sure?" on the first click and only acts on the second (no native confirm dialogs). */
export declare function ConfirmButton({ onConfirm, children, sure, className, title }: {
    onConfirm: () => void;
    children: ReactNode;
    sure?: ReactNode;
    className?: string;
    title?: string;
}): import("react").JSX.Element;
type AvatarCommon = {
    size?: number;
    /** Playing: a 2 px accent ring with a 2 px gap around the picture, the same for photos, covers and fruit (no glow).
     *  Pass it (even `false`) on a picture that can play, so the ring fades in and out. */
    playing?: boolean;
    /** Grey and faded: a voice that's broken (made from a silent recording). */
    muted?: boolean;
    /** A small mark on its top-right edge, on an `app-box` ring (a red alert). */
    badge?: ReactNode;
    alt?: string;
    className?: string;
};
export type AvatarProps = AvatarCommon & ({
    kind?: "cover" | "photo" | "fruit";
    src: string;
    hue?: never;
}
/** @deprecated Orbs are gone (Dec 5): a voice with no picture shows Tangi. Use `kind="fruit"` with Tangi's picture. */
 | {
    kind: "orb";
    hue: number;
    src?: string;
});
/** A voice's picture in a circle. `kind`: "cover" (generated AI cover art, no outline), "photo" (an upload, thin 10% ring)
 *  or "fruit" (a fruit friend, not cropped). A voice with no picture shows Tangi (decided Dec 5); the old `kind="orb"`
 *  still works and draws Tangi too. `playing` puts a soft accent circle behind it (decided Dec 6, "Soft ring"); `muted` greys
 *  it out; `badge` sits on its top-right edge. A picture that plays when clicked is an `AvatarPlay`. */
export declare function Avatar(props: AvatarProps): import("react").JSX.Element;
/** A voice's picture that plays it when clicked: a small white button with the accent play glyph shows on hover and
 *  focus, and while it plays a soft accent circle sits behind the picture (decided Dec 6, "Soft ring") and the button
 *  shows Stop. `busy` (the voice is being made) shows the busy ring. Photos, covers and fruit look the same. `corner`:
 *  one small button of its own (Change picture) on the picture's lower right, over the picture and under the play
 *  button (decided Dec 6). */
export declare function AvatarPlay({ playing, busy, label, onClick, corner, className, ...avatar }: AvatarProps & {
    playing?: boolean;
    busy?: boolean;
    label: string;
    onClick: () => void;
    corner?: ReactNode;
}): import("react").JSX.Element;
export {};

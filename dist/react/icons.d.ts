import { type SVGProps } from "react";
import { type IconSvgElement } from "@hugeicons/react";
/** Default icon size, in px, next to text. Inside buttons and menu rows a default-size icon is 18 px, in nav items 20 px
 *  (CSS, tokens `icon-*`); pass `size` to fix it. Use 20 for icons that headline a tile. */
export declare const ICON_SIZE = 16;
export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref" | "fill" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
};
export type Icon = ReturnType<typeof icon>;
export declare function icon(svg: IconSvgElement, name: string): import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const AppleLogo: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const ArrowBendUpLeft: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const ArrowClockwise: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const ArrowCounterClockwise: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const ArrowDown: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const ArrowLeft: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const ArrowRight: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const ArrowUp: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const BookOpen: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const CaretDown: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Check: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const CheckCircle: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const CircleNotch: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const ClockCounterClockwise: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Copy: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const DownloadSimple: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Ear: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Export: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const FileAudio: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const FilmScript: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const FilmSlate: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const GearSix: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const GithubLogo: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const House: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
/** Keycap glyphs for shortcut hints. */
export declare const KeyCommand: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const KeyOption: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const KeyEnter: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const SpeakWave: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const VoiceSpark: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Folder: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const FolderOpen: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const FolderZip: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const FolderPlus: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Clock: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Gear: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const LayoutIcon: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const SendUp: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
/** The "use" icon: "Use again" (reopen the editor with the same voice and text) and "Use this voice". The square fills
 *  on hover, the bars show through. */
export declare const Voice: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
/** "Save audio": the front box fills on hover, the arrow shows through. */
export declare const SaveAudio: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Image: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Keyboard: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Laptop: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Lock: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Microphone: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Moon: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Pause: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const PencilSimple: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Play: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Plus: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Presentation: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Shuffle: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Sparkle: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Stop: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Sun: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Trash: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const UploadSimple: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const UsersThree: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const X: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const ArrowCircleDown: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const CaretRight: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Eye: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const EyeSlash: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Info: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const MagnifyingGlass: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Minus: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const Warning: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const WarningCircle: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;
export declare const XCircle: import("react").ForwardRefExoticComponent<Omit<SVGProps<SVGSVGElement>, "fill" | "ref" | "strokeWidth"> & {
    size?: number;
    /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
    weight?: "regular" | "bold" | "fill";
    /** "filled" draws the solid version (closed shapes filled, details cut out). */
    variant?: "stroke" | "filled";
} & import("react").RefAttributes<SVGSVGElement>>;

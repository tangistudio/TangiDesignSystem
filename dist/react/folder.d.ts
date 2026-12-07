import { type ReactNode } from "react";
/** Folder colours in the Tangi theme: six palette steps, all different (ART.folderPalettes.sunset; decided Dec 6). */
export declare const FOLDER_COLORS: readonly string[];
/** Folder colours that follow the colour theme (decided Dec 6, from Tangi Voice): the theme's own hue at three depths
 *  with its two neighbours on the colour wheel, all from the palette, ordered so folders side by side differ. Stone
 *  and cocoa get a little peach and honey so they don't look dead. The Tangi theme (or an unknown one) gets
 *  `FOLDER_COLORS`, six palette steps. Pass the result to `folderColor`. */
export declare function themeFolderColors(theme?: string): readonly string[];
type Swatch = {
    front: string;
    back: string;
    paper: string;
};
/** A project's folder colour: a steady pick from `colors` by its key (an id, or a number for "the nth folder"). The back
 *  and tab are the front mixed 18% toward the shadow. */
export declare function folderColor(key: string | number, colors?: readonly string[]): Swatch;
/** A chubby folder drawing in fixed colours (the same in light and dark). With `lines`, a script peeks out of it; when a
 *  parent with `tg-folder-hover` is pointed at, the script rises, a voice file comes up beside it and the front tips. */
export declare function FolderArt({ color, lines, size, className }: {
    color: Swatch;
    lines?: boolean;
    size?: number;
    className?: string;
}): import("react").JSX.Element;
/** A project shown as a folder (decided Dec 5, from Tangi Voice's Projects): the folder in its colour, its name under it,
 *  then one line with the voices' faces (up to two, then +n) and a short line ("4 lines · 2 h ago"). The whole card opens
 *  the project; put the app's own right-click menu and rename around it. */
export declare function ProjectFolder({ name, color, faces, meta, lines, onOpen, className, }: {
    name: ReactNode;
    color: Swatch;
    /** The voices' pictures (image URLs or nodes). */
    faces?: (string | ReactNode)[];
    meta?: ReactNode;
    lines?: boolean;
    onOpen?: () => void;
    className?: string;
}): import("react").JSX.Element;
export {};

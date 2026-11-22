import type { CSSProperties } from "react";
type ArtProps = {
    height?: number;
    className?: string;
    style?: CSSProperties;
};
/** Your clips: no clips yet. The empty clip jar. Default 100 px tall. */
export declare function ClipJarArt({ height, className, style }: ArtProps): import("react").JSX.Element;
/** Voices: no voices yet. Two tangerines, one mic. Default 77 px tall. */
export declare function TwoTangerinesMicArt({ height, className, style }: ArtProps): import("react").JSX.Element;
/** Projects: no projects yet. An open folder with a blank script. Default 106 px tall. */
export declare function FolderScriptArt({ height, className, style }: ArtProps): import("react").JSX.Element;
/** A search with no match (Tangi Flags): a Tangi holding a blank flag. Default 94 px tall. */
export declare function BlankFlagArt({ height, className, style }: ArtProps): import("react").JSX.Element;
export {};

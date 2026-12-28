import type { SVGProps } from "react";
/** Tangi's own leaf, for the progress bar and its finish animation. `size` is its width in pixels. */
export declare function TangiLeaf({ size, ...props }: {
    size?: number;
} & Omit<SVGProps<SVGSVGElement>, "children" | "dangerouslySetInnerHTML">): import("react").JSX.Element;

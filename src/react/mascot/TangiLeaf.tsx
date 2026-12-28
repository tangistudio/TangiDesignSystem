import type { SVGProps } from "react";
import { TANGI_SVG } from "./tangiArt.js";

// Keep the leaf in step with Tangi's drawing instead of maintaining a second copy of its paths.
const leaf = TANGI_SVG.match(/<g class="leaf">[\s\S]*?<\/g>/)?.[0];
if (!leaf) throw new Error("Tangi's leaf is missing from TANGI_SVG");

/** Tangi's own leaf, for the progress bar and its finish animation. `size` is its width in pixels. */
export function TangiLeaf({ size = 22, ...props }: { size?: number } & Omit<SVGProps<SVGSVGElement>, "children" | "dangerouslySetInnerHTML">) {
  return <svg {...props} viewBox="32 -0.4 22.4 14" width={size} height={(size * 14) / 22.4} aria-hidden="true" dangerouslySetInnerHTML={{ __html: leaf! }} />;
}

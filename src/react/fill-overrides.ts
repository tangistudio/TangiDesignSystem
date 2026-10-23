// Hand-made rules for filled icons the automatic rules get wrong. Add to this list as we review icons.
//   none:  no filled version; the filled variant shows the normal line icon.
//   fill:  draw these elements (by index in the icon data) as filled shapes, even if their path is open.
//   holes: cut these elements out of the fill.
import { CosIcon, CottageIcon } from "@hugeicons/core-free-icons";
import type { FillOverride, IconData } from "./fill.js";

const OVERRIDES = new Map<unknown, FillOverride>([
  [CosIcon, { none: true }],
  [CottageIcon, { fill: [2], holes: [1, 3] }],
]);

export const overrideFor = (data: IconData) => OVERRIDES.get(data);

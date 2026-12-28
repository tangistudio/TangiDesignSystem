// Every icon in the Tangi set: all of Hugeicons Stroke Rounded (free, MIT), plus the Icon renderer with filled variants.
//   import { Icon, Calendar03Icon } from "@tangi/design/icons";
//   <Icon icon={Calendar03Icon} />  <Icon icon={Calendar03Icon} variant="filled" size={20} />
// Tree-shaken: only the icons you import end up in your app. Browse them in the showcase (Icons).
export * from "@hugeicons/core-free-icons";
export { Icon, type AnyIconProps, type IconVariant } from "./Icon.js";
export { filledParts, fillStats, type IconData } from "./fill.js";
export { playIconMotion, enableIconMotion } from "./iconMotion.js";

import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge needs to know the renamed sc-* colours/radii are colours/radii, or it would drop the wrong class.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: [(v: string) => v.startsWith("sc-")],
      radius: [(v: string) => v.startsWith("sc-")],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

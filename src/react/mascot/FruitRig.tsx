import { forwardRef, useImperativeHandle, useRef } from "react";
import type { Pose, Rig } from "./Tangi.js";

/**
 * A picture-only stand-in for a tangerine (a fruit avatar): it takes the same poses but only moves the whole body
 * (hop, squash and stretch, tilt). `units` is how tall the matching tangerine drawing is, so poses scale the same.
 */
export const FruitRig = forwardRef<Rig, { src: string; height: number; units: number }>(function FruitRig({ src, height, units }, ref) {
  const img = useRef<HTMLImageElement>(null);
  const k = height / units;
  useImperativeHandle(ref, () => ({
    el: null,
    apply: ({ x = 0, y = 0, sx = 1, sy = 1, rot = 0 }: Pose) => {
      if (img.current) img.current.style.transform = `translate(${x * k}px, ${y * k}px) rotate(${rot}deg) scale(${sx}, ${sy})`;
    },
  }));
  return <img ref={img} src={src} alt="" draggable={false} style={{ display: "block", objectFit: "contain", width: height, height, transformOrigin: "50% 100%" }} />;
});

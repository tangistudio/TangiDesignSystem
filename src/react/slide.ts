// The chosen place's pill sliding from the old place to the new one (AppFrame, Rail). Tangi Voice's useSlide: the
// browser's own animation of `transform`, which the compositor plays, so it keeps moving while the new page draws.
import { useLayoutEffect, useRef } from "react";

type Slide = { to: DOMRect; from?: DOMRect; at: number };
/** Per nav (two navs can be on the page at once, e.g. the light and dark copies in the showcase). */
const navSlides = new WeakMap<Element, Map<string, Slide>>();
export const near = (a: DOMRect, b: DOMRect) =>
  Math.abs(a.left - b.left) < 0.5 && Math.abs(a.top - b.top) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5;

export const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A motion token's value in ms, read from the page (`--tangi-motion-slide` → 300). */
export function motionMs(el: Element, name: string, fallback: number) {
  const raw = getComputedStyle(el).getPropertyValue(`--tangi-motion-${name}`).trim();
  const n = parseFloat(raw);
  return Number.isFinite(n) ? (raw.endsWith("ms") ? n : n * 1000) : fallback;
}

/** Slides the element from where the last one with the same `id` (in the same `[data-slide-root]`) settled to where it
 *  is now, whenever `dep` changes. If it's drawn again mid-slide, the slide carries on where it was. Corners stay round
 *  while it stretches. Reduced motion: no slide. */
export function useSlide<E extends HTMLElement>(id: string, dep: unknown, radius: number) {
  const ref = useRef<E>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.getAnimations().forEach((a) => a.cancel());
    const to = el.getBoundingClientRect();
    const root = el.closest("[data-slide-root]") ?? document.body;
    if (!navSlides.has(root)) navSlides.set(root, new Map());
    const slides = navSlides.get(root)!;
    const prev = slides.get(id);
    const now = performance.now();
    const ms = motionMs(el, "slide", 300);
    let from: DOMRect | undefined;
    let elapsed = 0;
    if (prev && !near(prev.to, to)) from = prev.to;
    else if (prev?.from && now - prev.at < ms) ((from = prev.from), (elapsed = now - prev.at));
    slides.set(id, { to, from, at: from && elapsed ? prev!.at : now });
    if (reducedMotion() || !from || !to.width || !to.height || near(from, to)) return;
    const sx = from.width / to.width;
    const sy = from.height / to.height;
    const dx = from.left - to.left + (from.width - to.width) / 2;
    const dy = from.top - to.top + (from.height - to.height) / 2;
    const frames: Keyframe[] = [{ transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }, { transform: "none" }];
    if (Math.abs(sx - 1) > 0.01 || Math.abs(sy - 1) > 0.01) {
      const r = Math.min(radius, to.width / 2, to.height / 2);
      frames[0].borderRadius = `${r / sx}px / ${r / sy}px`;
      frames[1].borderRadius = `${r}px / ${r}px`;
    }
    const ease = getComputedStyle(el).getPropertyValue("--tangi-motion-ease-slide").trim() || "cubic-bezier(0.25, 0.9, 0.3, 1)";
    const a = el.animate(frames, { duration: ms, easing: ease });
    a.currentTime = elapsed;
  }, [dep]); // eslint-disable-line react-hooks/exhaustive-deps
  return ref;
}

export declare const near: (a: DOMRect, b: DOMRect) => boolean;
export declare const reducedMotion: () => boolean;
/** A motion token's value in ms, read from the page (`--tangi-motion-slide` → 300). */
export declare function motionMs(el: Element, name: string, fallback: number): number;
/** Slides the element from where the last one with the same `id` (in the same `[data-slide-root]`) settled to where it
 *  is now, whenever `dep` changes. If it's drawn again mid-slide, the slide carries on where it was. Corners stay round
 *  while it stretches. Reduced motion: no slide. */
export declare function useSlide<E extends HTMLElement>(id: string, dep: unknown, radius: number): import("react").RefObject<E | null>;

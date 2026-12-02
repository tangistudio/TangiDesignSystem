import { ART } from "@tangi/design/tokens";

/** The gradient colours: the nine soft blooms Tangi Voice uses as AI voice pictures (Glow · Light, Nov 18), each three
 *  art colours [a, b, background] from ART.coverPalettes.light. Named by their background. */
export const GRADIENTS: readonly { name: string; colors: readonly [string, string, string] }[] = (ART.coverPalettes.light as unknown as [string, string, string][]).map(
  (colors, i) => ({ name: ["Sunshine", "Lilac", "Mint", "Sky", "Blush", "Leaf", "Periwinkle", "Apricot", "Ice"][i] ?? `Gradient ${i + 1}`, colors }),
);

function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
/** A tiny seeded random generator, so the same seed always draws the same picture. */
function rng(seed: string) {
  let x = hash(seed) || 1;
  return () => ((x = Math.imul(x ^ (x >>> 15), 2246822507) ^ Math.imul(x ^ (x >>> 13), 3266489909)), (x >>>= 0) / 4294967296);
}

/** A gradient picture for an AI voice (an SVG data URI for `Avatar kind="cover"`): gradient number `index`, its blooms
 *  placed from `seed` (the voice's id), so a voice always looks the same. */
export function voiceCover(seed: string, index: number): string {
  const r = rng(seed + "glowLight");
  const [a, b, c] = GRADIENTS[((index % GRADIENTS.length) + GRADIENTS.length) % GRADIENTS.length].colors;
  const n = (lo: number, hi: number) => lo + r() * (hi - lo);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter></defs><rect width="100" height="100" fill="${c}"/><g filter="url(#b)"><circle cx="${n(15, 45)}" cy="${n(15, 45)}" r="${n(30, 42)}" fill="${a}"/><circle cx="${n(55, 85)}" cy="${n(55, 85)}" r="${n(28, 40)}" fill="${b}"/><circle cx="${n(30, 70)}" cy="${n(60, 90)}" r="${n(14, 22)}" fill="${a}" opacity=".8"/></g></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

import { BIG_MIC, type Art } from "./art.js";

/** The microphone (TangiLook `mic`; Nov 24, Sepideh): what the big tangerine records with. Today's handheld mic, or the
 *  landing page's studio mic (a rounded head with dark slots, a U-shaped holder), held by its handle in the same hand
 *  or standing in front of it. Drawn in the mic drawing's units (401 × 435), flat, in the landing mic's greys. */
export const MIC_LOOKS = {
  handheld: { title: "Today", note: "The small brown handheld mic." },
  studioHeld: { title: "Studio, held", note: "The landing page's studio mic, held by its handle in the same hand." },
  studioFront: { title: "Studio, in front", note: "The studio mic on its stand in front of the tangerine, no hands." },
} as const;
export type MicLook = keyof typeof MIC_LOOKS;

// tangi-exception: illustration colours, the landing page's studio mic (Figma 2136:6317), drawn flat.
const SHELL = "#D8D2DF";
const SHADE = "#C3BACE";
const SHINE = "#F1EEF4";
const SLOT = "#3A2B48";
const ARM = "#B9B0C4";

/** The mic, upright, its grip at (0, 0): the head's middle 70 units above it, the handle below it to `handle`. */
function studioMic(handle: number, base = false) {
  const slot = (x: number, y: number) => `<rect x="${x}" y="${y}" width="15" height="6.5" rx="3.25" fill="${SLOT}"/>`;
  return [
    // The holder: a U from the sides of the head round under it, then the handle down from its bottom.
    `<path d="M-31 -78 V-60 A31 31 0 0 0 31 -60 V-78" fill="none" stroke="${ARM}" stroke-width="7" stroke-linecap="round"/>`,
    `<path d="M0 -30 V${handle}" stroke="${ARM}" stroke-width="12" stroke-linecap="round"/>`,
    base ? `<rect x="-36" y="${handle - 4}" width="72" height="14" rx="7" fill="${SHADE}"/>` : "",
    // The head: a capsule, a soft shade down its right side and a shine on its top left.
    `<rect x="-24" y="-104" width="48" height="68" rx="24" fill="${SHELL}"/>`,
    `<path d="M10 -101.5 A24 24 0 0 1 24 -80 V-60 A24 24 0 0 1 10 -38.5 Z" fill="${SHADE}"/>`,
    `<ellipse cx="-11" cy="-88" rx="5" ry="9" fill="${SHINE}"/>`,
    slot(-18, -88), slot(3, -88), slot(-18, -74), slot(3, -74), slot(-18, -60), slot(3, -60),
  ].join("");
}

/** The hand from the mic drawing: its four fingers, drawn over whatever it holds. */
const FINGERS = (BIG_MIC.prop ?? "").slice((BIG_MIC.prop ?? "").indexOf("</g>") + 4).split("<defs>")[0];

/** The mic drawing with the studio mic in place of the handheld one. */
export function studioMicArt(look: Exclude<MicLook, "handheld">): Art {
  if (look === "studioHeld")
    // Held where the handheld one was: the grip under the fingers, leaning toward the mouth.
    return { ...BIG_MIC, prop: `<g transform="translate(344 374) rotate(-36) scale(1.12)">${studioMic(34)}</g>${FINGERS}` };
  // Standing in front, lower right, on its little base; no arms.
  return { ...BIG_MIC, back: "", front: "", prop: `<g transform="translate(300 390) scale(1.25)">${studioMic(32, true)}</g>`, propC: [300, 430], propSway: 0.15 };
}

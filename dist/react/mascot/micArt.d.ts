import { type Art } from "./art.js";
/** The microphone (TangiLook `mic`; Nov 24, Sepideh): what the big tangerine records with. Today's handheld mic, or the
 *  landing page's studio mic (a rounded head with dark slots, a U-shaped holder), held by its handle in the same hand
 *  or standing in front of it. Drawn in the mic drawing's units (401 × 435), flat, in the landing mic's greys. */
export declare const MIC_LOOKS: {
    readonly handheld: {
        readonly title: "Today";
        readonly note: "The small brown handheld mic.";
    };
    readonly studioHeld: {
        readonly title: "Studio, held";
        readonly note: "The landing page's studio mic, held by its handle in the same hand.";
    };
    readonly studioFront: {
        readonly title: "Studio, in front";
        readonly note: "The studio mic on its stand in front of the tangerine, no hands.";
    };
};
export type MicLook = keyof typeof MIC_LOOKS;
/** The mic drawing with the studio mic in place of the handheld one. */
export declare function studioMicArt(look: Exclude<MicLook, "handheld">): Art;

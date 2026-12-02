/** The gradient colours: the nine soft blooms Tangi Voice uses as AI voice pictures (Glow · Light, Nov 18), each three
 *  art colours [a, b, background] from ART.coverPalettes.light. Named by their background. */
export declare const GRADIENTS: readonly {
    name: string;
    colors: readonly [string, string, string];
}[];
/** A gradient picture for an AI voice (an SVG data URI for `Avatar kind="cover"`): gradient number `index`, its blooms
 *  placed from `seed` (the voice's id), so a voice always looks the same. */
export declare function voiceCover(seed: string, index: number): string;

/** The tangerines' faces (TangiLook `face`): the same tangerines with calmer, more grown-up faces to compare.
 *  `scale` shrinks the whole face (eyes, brows, mouth) together around its middle; `bead` drops the whites of the eyes
 *  and makes the pupils small dark beads, like an embroidered plush. */
export declare const FACES: {
    readonly today: {
        readonly title: "Today";
        readonly note: "Big round eyes with white rims.";
        readonly scale: 1;
        readonly bead: false;
    };
    readonly smaller: {
        readonly title: "Smaller";
        readonly note: "The same face at about three quarters of the size.";
        readonly scale: 0.78;
        readonly bead: false;
    };
    readonly bead: {
        readonly title: "Bead eyes";
        readonly note: "Small dark eyes without the white rims, like an embroidered plush.";
        readonly scale: 0.9;
        readonly bead: true;
    };
};
export type Face = keyof typeof FACES;

/** The tangerines' faces (TangiLook `face`): the same tangerines with calmer, more grown-up faces to compare.
 *  `scale` shrinks the whole face (eyes, brows, mouth) together around its middle; `bead` drops the whites of the eyes
 *  and makes the pupils small dark beads, like an embroidered plush. */
export const FACES = {
  today: { title: "Today", note: "Big round eyes with white rims.", scale: 1, bead: false },
  smaller: { title: "Smaller", note: "The same face at about three quarters of the size.", scale: 0.78, bead: false },
  bead: { title: "Bead eyes", note: "Small dark eyes without the white rims, like an embroidered plush.", scale: 0.9, bead: true },
} as const;
export type Face = keyof typeof FACES;

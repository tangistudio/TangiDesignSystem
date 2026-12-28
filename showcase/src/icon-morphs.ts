import {
  AiBrain01Icon, AiChat02Icon, AiVoiceIcon, Alert02Icon, AlertCircleIcon, AppleIcon, BubbleChatEditIcon, Bug01Icon, Cancel02Icon, CancelCircleIcon,
  CommandIcon, ComputerTerminal01Icon, Download03Icon, Download04Icon, Download05Icon, DownloadCircle01Icon,
  FolderDownloadIcon, GiftIcon, Globe02Icon, HandHeartIcon, HelpCircleIcon, Home01Icon, LaptopIcon, Mail01Icon,
  MessageEdit01Icon, SlidersHorizontalIcon, UserMultiple02Icon, type IconData,
} from "@tangi/design/icons";

export type PathMorph = { from: string; to: string; delay?: number; lead?: string };

/** The target keeps the source path's commands, so the browser interpolates the points instead of swapping drawings. */
function path(icon: IconData, index: number, to: string | ((from: string) => string), delay?: number): PathMorph {
  const from = String(icon[index][1].d);
  return { from, to: typeof to === "function" ? to(from) : to, delay };
}

/** Warp these absolute paths without changing commands. Transform shared points together to keep their joins intact. */
function bend(from: string, x: (value: number) => number, y: (value: number) => number) {
  return from.replace(/([MLCHVQST])([^MLCHVQSTZ]+)/g, (_, command: string, args: string) => {
    let coordinate = 0;
    return command + args.replace(/[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/g, (number) => {
      const axis = command === "V" || (command !== "H" && coordinate++ % 2 === 1) ? y : x;
      return ` ${Number(axis(Number(number)).toFixed(4))}`;
    });
  });
}

const still = (n: number) => n;
const stretch = (centre: number, factor: number) => (n: number) => centre + (n - centre) * factor;
const commandLoop = (n: number) => n < 9 ? stretch(9, 1.21)(n) : n > 15 ? stretch(15, 1.21)(n) : n;
const alert = (icon: IconData, top: number) => path(icon, 1, `M12 ${top - 1.75}V${top + 4.5}`);
const downloads = [
  [Download03Icon, "Download 03", 2],
  [Download04Icon, "Download 04", 0],
  [Download05Icon, "Download 05", 2],
  [DownloadCircle01Icon, "Download circle", 1],
] as const;

/** Shape motions for details that can move without the rest of their icon. */
export const MORPH_TRIALS = [
  { icon: AiBrain01Icon, label: "AI brain", note: "A thought ripples through the two lobes; the centre stays still.", morphs: [
    path(AiBrain01Icon, 0, (d) => bend(d, stretch(12, 1.13), still)),
    path(AiBrain01Icon, 1, (d) => bend(d, stretch(12, 1.13), still), 0.12),
  ] },
  { icon: AiChat02Icon, label: "AI chat", note: "The letters perk up inside the still speech bubble.", morphs: [
    path(AiChat02Icon, 1, (d) => bend(d, still, stretch(15, 1.29))),
  ] },
  { icon: AiVoiceIcon, label: "AI voice", note: "The waveform responds inside the still frame.", morphs: [
    path(AiVoiceIcon, 4, "M6 10.7V14.3"), path(AiVoiceIcon, 0, "M9 8.8V16.2", 0.08),
    path(AiVoiceIcon, 2, "M12 10.5V14.5", 0.16), path(AiVoiceIcon, 3, "M15 8.6V16.4", 0.24),
  ] },
  { icon: Bug01Icon, label: "Bug 01", note: "The two antennae twitch. Its body and feet stay put.", morphs: [
    path(Bug01Icon, 0, "M2.2 6C2.35 7.3 4 8.45 6.48923 8.42285"),
    path(Bug01Icon, 1, "M17.5951 8.38081C19.08 8.55 21.55 7.68 21.8 6.1", 0.14),
  ] },
  { icon: Alert02Icon, label: "Alert", note: "The exclamation stretches; the triangle and dot stay still.", morphs: [alert(Alert02Icon, 9)] },
  { icon: AlertCircleIcon, label: "Alert circle", note: "The exclamation stretches inside the still circle.", morphs: [alert(AlertCircleIcon, 8)] },
  { icon: AppleIcon, label: "Apple", note: "The leaf bends at its base without moving the apple.", morphs: [
    path(AppleIcon, 0, "M12 5.75C12.2 3.58 14 2.65 16.25 2.3C15.85 4.25 14.1 5.75 12 5.75Z"),
  ] },
  { icon: BubbleChatEditIcon, label: "Bubble chat edit", note: "The pencil makes a short writing stroke inside the bubble.", morphs: [
    path(BubbleChatEditIcon, 1, (d) => bend(d, stretch(16, 0.84), stretch(8, 1.15))),
  ] },
  { icon: Cancel02Icon, label: "Cancel 02", note: "The solid arms fold toward the centre and extend again.", morphs: [
    path(Cancel02Icon, 0, (d) => bend(d, stretch(12, 0.74), stretch(12, 0.74))),
  ] },
  { icon: CancelCircleIcon, label: "Cancel circle", note: "The cross folds inward while the circle stays still.", morphs: [
    path(CancelCircleIcon, 1, "M13.65 13.65L10.35 10.35M10.35 13.65L13.65 10.35"),
  ] },
  { icon: CommandIcon, label: "Command", note: "The loops flex outward while the square at the centre stays still.", morphs: [1, 2, 3, 4].map((index) => (
    path(CommandIcon, index, (d) => bend(d, commandLoop, commandLoop))
  )) },
  { icon: ComputerTerminal01Icon, label: "Computer terminal", note: "The prompt flexes open and the cursor extends inside the still screen.", morphs: [
    path(ComputerTerminal01Icon, 0, (d) => bend(d, stretch(7.5, 1.25), stretch(9.5, 1.22))),
    path(ComputerTerminal01Icon, 1, "M11.5 12.5H17.5", 0.12),
  ] },
  { icon: FolderDownloadIcon, label: "Folder download", note: "Just the arrowhead dips; its stem and the folder stay put.", morphs: [
    path(FolderDownloadIcon, 1, (d) => {
      const stem = d.indexOf("M", 1);
      return bend(d.slice(0, stem), still, (y) => y + 0.8) + d.slice(stem);
    }),
  ] },
  { icon: HandHeartIcon, label: "Hand heart", note: "The heart lifts a little off the still hand.", morphs: [
    path(HandHeartIcon, 0, (d) => bend(d, still, (y) => y - 1.1)),
  ] },
  { icon: GiftIcon, label: "Gift", note: "Only the bow perks up. The box stays put.", morphs: [
    path(GiftIcon, 2, (d) => bend(d, stretch(12, 1.15), stretch(6, 1.08))),
    path(GiftIcon, 3, (d) => bend(d, stretch(12, 1.15), stretch(6, 1.08)), 0.08),
  ] },
  { icon: Globe02Icon, label: "Globe 02", note: "The meridian swings across the still globe.", morphs: [
    path(Globe02Icon, 1, "M5.5 12C5.5 18 12 22 12 22C12 22 13.5 18 13.5 12C13.5 6 12 2 12 2C12 2 5.5 6 5.5 12Z"),
  ] },
  { icon: LaptopIcon, label: "Laptop", note: "The screen folds toward the keyboard and opens again.", morphs: [
    path(LaptopIcon, 0, (d) => bend(d, still, stretch(16.5, 0.12))),
  ] },
  ...downloads.map(([icon, label, index]) => ({ icon, label, note: "The arrow reaches down while the tray stays still.", morphs: [
    path(icon, index, (d) => bend(d, still, (y) => y + Math.min(1.85, Math.max(0, (y - 7) * 0.18)))),
  ] })),
  { icon: Home01Icon, label: "Home 01", note: "The roof perks up while the walls and base stay planted.", morphs: [
    path(Home01Icon, 0, (d) => bend(d, still, (y) => y < 10 ? stretch(10, 1.21)(y) : y)),
  ] },
  { icon: HelpCircleIcon, label: "Help circle", note: "The question mark curls up inside the still circle.", morphs: [
    path(HelpCircleIcon, 1, (d) => bend(d, stretch(12, 1.18), stretch(13, 1.22))),
  ] },
  { icon: Mail01Icon, label: "Mail 01", motion: "mail", note: "The flap lifts open and closes again. The envelope stays put.", morphs: [
    path(Mail01Icon, 0, "M2 6L8.91302 1.75C11.4616 0.15 12.5384 0.15 15.087 1.75L22 6"),
  ] },
  { icon: MessageEdit01Icon, label: "Message edit", note: "The pencil moves as the text draws into the bubble.", drawPaths: [1], morphs: [
    {
      ...path(MessageEdit01Icon, 2, (d) => bend(d, (x) => x + 0.5, (y) => y + 3.4)),
      lead: bend(String(MessageEdit01Icon[2][1].d), (x) => x - 5.1, (y) => y + 3.4),
    },
  ] },
  { icon: SlidersHorizontalIcon, label: "Sliders", note: "The three handles slide while the ends of their tracks stay anchored.", morphs: [
    { indices: [0, 1, 3], travel: 2.4 },
    { indices: [2, 5, 6], travel: -2.4 },
    { indices: [4, 7, 8], travel: 1.8 },
  ].flatMap(({ indices, travel }, row) => indices.map((index) => (
    path(SlidersHorizontalIcon, index, (d) => bend(d, (x) => x + travel * Math.sin(Math.PI * (x - 4) / 16), still), row * 0.08)
  ))) },
  { icon: UserMultiple02Icon, label: "User multiple 02", note: "The two heads nod in turn while the shoulders stay still.", morphs: [
    path(UserMultiple02Icon, 0, (d) => bend(d, stretch(14.5, 1.13), stretch(11, 0.8))),
    path(UserMultiple02Icon, 1, (d) => bend(d, still, stretch(11, 0.78)), 0.18),
  ] },
] as const;

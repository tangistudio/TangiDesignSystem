// The Tangi icon set: Hugeicons "Stroke Rounded" (free, MIT, ~6,000 icons; browse at https://hugeicons.com/icons).
// Every Tangi project imports icons from "@tangi/design/react" so they share the same size, stroke and roundness.
// Names are kept from the Phosphor set Tangi Voice used before. To add one, find it on hugeicons.com and export it
// below with `icon(...)`; for a one-off in an app, wrap it with the exported `icon()` so it still matches.
import { forwardRef, type SVGProps } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Icon as AnyIcon } from "./Icon.js";
import { pickedFill } from "./fill.js";
import { enableIconMotion } from "./iconMotion.js";

enableIconMotion();
import {
  Add01Icon,
  Alert02Icon,
  AlertCircleIcon,
  CircleArrowDown01Icon,
  ArrowRight01Icon,
  CancelCircleIcon,
  EyeIcon,
  InformationCircleIcon,
  MinusSignIcon,
  Search01Icon,
  ViewOffSlashIcon,
  AppleIcon,
  ArrowDown01Icon,
  ArrowDown02Icon,
  ArrowLeft02Icon,
  ArrowRight02Icon,
  ArrowTurnBackwardIcon,
  ArrowUp02Icon,
  Book02Icon,
  Cancel01Icon,
  CheckIcon,
  CheckmarkCircle02Icon,
  ClapperboardIcon,
  CommandIcon,
  Copy01Icon,
  Delete02Icon,
  Download04Icon,
  EarIcon,
  Film01Icon,
  FileMusicIcon,
  GithubIcon,
  HistoryIcon,
  Home01Icon,
  Image01Icon,
  Loading03Icon,
  LaptopIcon,
  Mic02Icon,
  Moon02Icon,
  PauseIcon,
  PencilEdit02Icon,
  PlayIcon,
  Presentation01Icon,
  Refresh01Icon,
  Settings02Icon,
  ShuffleIcon,
  SparklesIcon,
  SquareLock02Icon,
  StopIcon,
  Sun03Icon,
  Undo02Icon,
  Upload01Icon,
  UserGroupIcon,
  AiVoiceIcon,
  AudioWave01Icon,
  Clock01Icon,
  CornerDownLeftIcon,
  FileExportIcon,
  Folder01Icon,
  FolderAddIcon,
  FolderOpenIcon,
  FolderZipIcon,
  LayoutLeftIcon,
  OptionIcon,
  VoiceIcon,
  Download03Icon,
} from "@hugeicons/core-free-icons";

/** Default icon size, in px, next to text. Inside buttons and menu rows a default-size icon is 18 px, in nav items 20 px
 *  (CSS, tokens `icon-*`); pass `size` to fix it. Use 20 for icons that headline a tile. */
export const ICON_SIZE = 18;

export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref" | "fill" | "strokeWidth"> & {
  size?: number;
  /** "bold" (and "fill" on icons without a hand-picked fill) is a thicker line. Icons with one fill on hover instead. */
  weight?: "regular" | "bold" | "fill";
  /** "filled" draws the solid version (closed shapes filled, details cut out). */
  variant?: "stroke" | "filled";
};
export type Icon = ReturnType<typeof icon>;

// Icons with a hand-picked fill (fill-overrides.ts) turn solid when their button, link, menu item or tile is hovered,
// focused or highlighted (CSS: .tg-icon-fill / .tg-icon-knock). Icons without one stay lines (arrows, X, keys, …).
export function icon(svg: IconSvgElement, name: string) {
  const picked = !!pickedFill(svg as never) && !pickedFill(svg as never)?.none;
  const C = forwardRef<SVGSVGElement, IconProps>(function I({ size: sizeProp, weight = "regular", variant = "stroke", className: cls, style, ...rest }, ref) {
    // Left at the default size, an icon follows where it sits: 18 px in buttons and menu rows, 20 px in nav items (CSS).
    const size = sizeProp ?? ICON_SIZE;
    const className = sizeProp === undefined ? (cls ? `tg-icon-auto ${cls}` : "tg-icon-auto") : cls;
    if (variant === "filled" || (picked && weight !== "bold"))
      return <AnyIcon ref={ref} icon={svg as never} variant={variant === "filled" ? "filled" : "hover"} size={sizeProp} className={cls} style={style} {...rest} />;
    return (
      <HugeiconsIcon
        ref={ref}
        icon={svg}
        size={size}
        strokeWidth={weight === "bold" || weight === "fill" ? 2.2 : 1.8}
        className={className}
        aria-hidden={rest["aria-label"] ? undefined : true}
        data-tg-icon=""
        {...rest}
        style={{ flexShrink: 0, ...style }}
      />
    );
  });
  C.displayName = name;
  return C;
}

export const AppleLogo = icon(AppleIcon, "AppleLogo");
export const ArrowBendUpLeft = icon(ArrowTurnBackwardIcon, "ArrowBendUpLeft");
export const ArrowClockwise = icon(Refresh01Icon, "ArrowClockwise");
export const ArrowCounterClockwise = icon(Undo02Icon, "ArrowCounterClockwise");
export const ArrowDown = icon(ArrowDown02Icon, "ArrowDown");
export const ArrowLeft = icon(ArrowLeft02Icon, "ArrowLeft");
export const ArrowRight = icon(ArrowRight02Icon, "ArrowRight");
export const ArrowUp = icon(ArrowUp02Icon, "ArrowUp");
export const BookOpen = icon(Book02Icon, "BookOpen");
export const CaretDown = icon(ArrowDown01Icon, "CaretDown");
export const Check = icon(CheckIcon, "Check");
export const CheckCircle = icon(CheckmarkCircle02Icon, "CheckCircle");
export const CircleNotch = icon(Loading03Icon, "CircleNotch");
export const ClockCounterClockwise = icon(HistoryIcon, "ClockCounterClockwise");
export const Copy = icon(Copy01Icon, "Copy");
export const DownloadSimple = icon(Download04Icon, "DownloadSimple");
export const Ear = icon(EarIcon, "Ear");
export const Export = icon(FileExportIcon, "Export");
export const FileAudio = icon(FileMusicIcon, "FileAudio");
export const FilmScript = icon(Film01Icon, "FilmScript");
export const FilmSlate = icon(ClapperboardIcon, "FilmSlate");
export const GearSix = icon(Settings02Icon, "GearSix");
export const GithubLogo = icon(GithubIcon, "GithubLogo");
export const House = icon(Home01Icon, "House");
/** Keycap glyphs for shortcut hints. */
export const KeyCommand = icon(CommandIcon, "KeyCommand");
export const KeyOption = icon(OptionIcon, "KeyOption");
export const KeyEnter = icon(CornerDownLeftIcon, "KeyEnter");
// Tangi Voice navigation and projects.
export const SpeakWave = icon(AudioWave01Icon, "SpeakWave");
export const VoiceSpark = icon(AiVoiceIcon, "VoiceSpark");
export const Folder = icon(Folder01Icon, "Folder");
export const FolderOpen = icon(FolderOpenIcon, "FolderOpen");
export const FolderZip = icon(FolderZipIcon, "FolderZip");
export const FolderPlus = icon(FolderAddIcon, "FolderPlus");
export const Clock = icon(Clock01Icon, "Clock");
export const Gear = icon(Settings02Icon, "Gear");
export const LayoutIcon = icon(LayoutLeftIcon, "LayoutIcon");
export const SendUp = icon(ArrowUp02Icon, "SendUp");
/** The "use" icon: "Use again" (reopen the editor with the same voice and text) and "Use this voice". The square fills
 *  on hover, the bars show through. */
export const Voice = icon(VoiceIcon, "Voice");
/** "Save audio": the front box fills on hover, the arrow shows through. */
export const SaveAudio = icon(Download03Icon, "SaveAudio");
export const Image = icon(Image01Icon, "Image");
export const Keyboard = icon(CommandIcon, "Keyboard");
export const Laptop = icon(LaptopIcon, "Laptop");
export const Lock = icon(SquareLock02Icon, "Lock");
export const Microphone = icon(Mic02Icon, "Microphone");
export const Moon = icon(Moon02Icon, "Moon");
export const Pause = icon(PauseIcon, "Pause");
export const PencilSimple = icon(PencilEdit02Icon, "PencilSimple");
export const Play = icon(PlayIcon, "Play");
export const Plus = icon(Add01Icon, "Plus");
export const Presentation = icon(Presentation01Icon, "Presentation");
export const Shuffle = icon(ShuffleIcon, "Shuffle");
export const Sparkle = icon(SparklesIcon, "Sparkle");
export const Stop = icon(StopIcon, "Stop");
export const Sun = icon(Sun03Icon, "Sun");
export const Trash = icon(Delete02Icon, "Trash");
export const UploadSimple = icon(Upload01Icon, "UploadSimple");
export const UsersThree = icon(UserGroupIcon, "UsersThree");
export const X = icon(Cancel01Icon, "X");

// Also used by Spacedrive primitives (Select, Checkbox, toasts, …) in Tangi Voice.
export const ArrowCircleDown = icon(CircleArrowDown01Icon, "ArrowCircleDown");
export const CaretRight = icon(ArrowRight01Icon, "CaretRight");
export const Eye = icon(EyeIcon, "Eye");
export const EyeSlash = icon(ViewOffSlashIcon, "EyeSlash");
export const Info = icon(InformationCircleIcon, "Info");
export const MagnifyingGlass = icon(Search01Icon, "MagnifyingGlass");
export const Minus = icon(MinusSignIcon, "Minus");
export const Warning = icon(Alert02Icon, "Warning");
export const WarningCircle = icon(AlertCircleIcon, "WarningCircle");
export const XCircle = icon(CancelCircleIcon, "XCircle");

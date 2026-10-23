// The Tangi icon set: Hugeicons "Stroke Rounded" (free, MIT, ~6,000 icons; browse at https://hugeicons.com/icons).
// Every Tangi project imports icons from "@tangi/design/react" so they share the same size, stroke and roundness.
// Names are kept from the Phosphor set Tangi Voice used before. To add one, find it on hugeicons.com and export it
// below with `icon(...)`; for a one-off in an app, wrap it with the exported `icon()` so it still matches.
import { forwardRef, type SVGProps } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Icon as AnyIcon } from "./Icon.js";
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
  Share08Icon,
  ShuffleIcon,
  SparklesIcon,
  SquareLock02Icon,
  StopIcon,
  Sun03Icon,
  Tick02Icon,
  Undo02Icon,
  Upload01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";

/** Default icon size, in px. Use 20 for icons that headline a tile or a big button. */
export const ICON_SIZE = 16;

export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref" | "fill" | "strokeWidth"> & {
  size?: number;
  /** "bold" (and "fill" on non-fillable icons) is a thicker line. Fillable icons always fill on hover instead. */
  weight?: "regular" | "bold" | "fill";
  /** "filled" draws the solid version (closed shapes filled, details cut out). */
  variant?: "stroke" | "filled";
};
export type Icon = ReturnType<typeof icon>;

// Fillable icons (play, pause, stop, mic, sparkle) are outlines that turn solid when their button or link is
// hovered. Only closed shapes fill; open strokes like a mic stand stay lines. CSS: components.css (.tg-icon-fill).
function hoverFill(svg: IconSvgElement): IconSvgElement {
  return svg.map(([tag, attrs]) => {
    const closed = tag !== "path" || /z\s*$/i.test(String(attrs.d ?? ""));
    return [tag, closed ? { ...attrs, className: "tg-icon-fill" } : attrs];
  }) as unknown as IconSvgElement;
}

export function icon(svg: IconSvgElement, name: string, fillable = false) {
  const data = fillable ? hoverFill(svg) : svg;
  const C = forwardRef<SVGSVGElement, IconProps>(function I({ size = ICON_SIZE, weight = "regular", variant = "stroke", className, style, ...rest }, ref) {
    if (variant === "filled") return <AnyIcon ref={ref} icon={svg as never} variant="filled" size={size} className={className} style={style} {...rest} />;
    return (
      <HugeiconsIcon
        ref={ref}
        icon={data}
        size={size}
        strokeWidth={weight === "bold" || (weight === "fill" && !fillable) ? 2.2 : 1.8}
        className={className}
        aria-hidden={rest["aria-label"] ? undefined : true}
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
export const Check = icon(Tick02Icon, "Check");
export const CheckCircle = icon(CheckmarkCircle02Icon, "CheckCircle");
export const CircleNotch = icon(Loading03Icon, "CircleNotch");
export const ClockCounterClockwise = icon(HistoryIcon, "ClockCounterClockwise");
export const Copy = icon(Copy01Icon, "Copy");
export const DownloadSimple = icon(Download04Icon, "DownloadSimple");
export const Ear = icon(EarIcon, "Ear");
export const Export = icon(Share08Icon, "Export");
export const FileAudio = icon(FileMusicIcon, "FileAudio");
export const FilmScript = icon(Film01Icon, "FilmScript");
export const FilmSlate = icon(ClapperboardIcon, "FilmSlate");
export const GearSix = icon(Settings02Icon, "GearSix");
export const GithubLogo = icon(GithubIcon, "GithubLogo");
export const House = icon(Home01Icon, "House");
export const Image = icon(Image01Icon, "Image");
export const Keyboard = icon(CommandIcon, "Keyboard");
// Only the laptop's screen fills on hover (like the mic); the base stays a line. The screen is an open line in the icon,
// so it gets its own closed shape underneath.
const LaptopFillable = [
  ["path", { d: "M8.5 3.5H15.5C17.857 3.5 19.035 3.5 19.768 4.232C20.5 4.964 20.5 6.143 20.5 8.5V16.5H3.5V8.5C3.5 6.143 3.5 4.964 4.232 4.232C4.964 3.5 6.143 3.5 8.5 3.5Z", stroke: "none", className: "tg-icon-fill", key: "screen" }],
  ...LaptopIcon,
] as unknown as IconSvgElement;
export const Laptop = icon(LaptopFillable, "Laptop");
export const Lock = icon(SquareLock02Icon, "Lock");
export const Microphone = icon(Mic02Icon, "Microphone", true);
export const Moon = icon(Moon02Icon, "Moon");
export const Pause = icon(PauseIcon, "Pause", true);
export const PencilSimple = icon(PencilEdit02Icon, "PencilSimple");
export const Play = icon(PlayIcon, "Play", true);
export const Plus = icon(Add01Icon, "Plus");
export const Presentation = icon(Presentation01Icon, "Presentation");
export const Shuffle = icon(ShuffleIcon, "Shuffle");
export const Sparkle = icon(SparklesIcon, "Sparkle", true);
export const Stop = icon(StopIcon, "Stop", true);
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

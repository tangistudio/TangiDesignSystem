// Hand-picked filled versions. Rule: only the body fills, never small parts on top (the trash can fills its bin, not
// its lid). An icon only gets a filled version if it reads cleanly at 18–20 px; if the fill would look broken (busy
// inner detail, open strokes), it has none and stays a line, even on hover.
//   none:  no filled version.
//   fill:  shapes (by index in the icon data) that fill in.
//   knock: inner details (clock hands, trash lines) that become see-through gaps in the fill.
//   hole:  inner shapes cut out whole, stroke included (a gear's middle, an eye's pupil).
//   add:   extra shapes appended to the icon only to be filled (stroke "none"), e.g. a pencil's body.
// Icons listed here also fill on hover (named icons in @tangi/design/react). Everything else uses the automatic version.
// Same table as Tangi Voice's src/icons.tsx; keep them in step.
import {
  AiVoiceIcon,
  Alert02Icon,
  AlertCircleIcon,
  Book02Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  CircleArrowDown01Icon,
  ClapperboardIcon,
  Clock01Icon,
  CommandIcon,
  Copy01Icon,
  CosIcon,
  CottageIcon,
  Delete02Icon,
  Download04Icon,
  EyeIcon,
  FileExportIcon,
  FileMusicIcon,
  Film01Icon,
  Folder01Icon,
  FolderAddIcon,
  FolderOpenIcon,
  FolderZipIcon,
  GiftIcon,
  Globe02Icon,
  HistoryIcon,
  Home01Icon,
  Image01Icon,
  InformationCircleIcon,
  LaptopIcon,
  LayoutLeftIcon,
  Mic02Icon,
  Moon02Icon,
  PauseIcon,
  PencilEdit02Icon,
  PlayIcon,
  Presentation01Icon,
  Search01Icon,
  Settings01Icon,
  Settings02Icon,
  SparklesIcon,
  SquareLock02Icon,
  StopIcon,
  Sun03Icon,
  UserGroupIcon,
  VoiceIcon,
  Download03Icon,
  Camera01Icon,
  UploadSquare02Icon,
  Upload03Icon,
  FavouriteIcon,
  FavouriteCircleIcon,
  FavouriteSquareIcon,
  StarIcon,
  Bookmark02Icon,
  BookmarkCheck02Icon,
  PinIcon,
  MagicWand01Icon,
  PencilEdit01Icon,
} from "@hugeicons/core-free-icons";
import type { FillOverride, IconData } from "./fill.js";

const PENCIL_BODY = [
  "path",
  { d: "M16.4249 4.60509L17.4149 3.6151C18.2351 2.79497 19.5648 2.79497 20.3849 3.6151C21.205 4.43524 21.205 5.76493 20.3849 6.58507L19.3949 7.57506L12.7356 14.2344C12.228 14.7419 11.5922 15.102 10.8959 15.276L8 16L8.72397 13.1041C8.89804 12.4078 9.25807 11.772 9.76558 11.2644Z", stroke: "none" },
] as const;

const OVERRIDES = new Map<unknown, FillOverride>([
  // From Tangi Voice (Nov 26): its own icons, hand-picked.
  [Camera01Icon, { fill: [0], knock: [1, 2] }],
  [UploadSquare02Icon, { fill: [0], knock: [1] }],
  [Upload03Icon, { fill: [0], knock: [2] }],
  [FavouriteIcon, { fill: [0] }],
  [FavouriteCircleIcon, { fill: [0], knock: [1] }],
  [FavouriteSquareIcon, { fill: [0], knock: [1] }],
  [StarIcon, { fill: [0] }],
  [Bookmark02Icon, { fill: [0] }],
  [BookmarkCheck02Icon, { fill: [0], knock: [1] }],
  [PinIcon, { fill: [1] }],
  [MagicWand01Icon, { fill: [0, 1, 2] }],
  [PencilEdit01Icon, { fill: [0] }],
  // No filled version: the fill reads as a broken blob.
  [AiVoiceIcon, { none: true }],
  [FileExportIcon, { none: true }],
  [FileMusicIcon, { none: true }],
  [FolderAddIcon, { none: true }],
  [FolderZipIcon, { none: true }],
  [HistoryIcon, { none: true }],
  [CosIcon, { none: true }],
  [Search01Icon, { none: true }],
  [CommandIcon, { none: true }],
  [Globe02Icon, { none: true }],

  [GiftIcon, { fill: [2, 3] }],

  [Book02Icon, { fill: [1], knock: [0] }],
  [CheckmarkCircle02Icon, { fill: [0], knock: [1] }],
  [Copy01Icon, { fill: [0] }],
  [Download04Icon, { fill: [0] }],
  [Film01Icon, { fill: [0], knock: [1, 2, 3, 4, 5] }],
  [ClapperboardIcon, { fill: [0], knock: [1, 2, 3, 4, 5] }],
  [Settings02Icon, { fill: [1], hole: [0] }],
  [Image01Icon, { fill: [1], hole: [0], knock: [2] }],
  [LaptopIcon, { fill: [0] }],
  [SquareLock02Icon, { fill: [2], knock: [0] }],
  [Mic02Icon, { fill: [1] }],
  [Moon02Icon, { fill: [0] }],
  [PauseIcon, { fill: [0, 1] }],
  [PencilEdit02Icon, { fill: [2], add: [PENCIL_BODY] }],
  [PlayIcon, { fill: [0] }],
  [Presentation01Icon, { fill: [0] }],
  [SparklesIcon, { fill: [0, 1] }],
  [StopIcon, { fill: [0] }],
  [Sun03Icon, { fill: [0] }],
  // Only the bin fills; the lid and handle (path 1) stay a line.
  [Delete02Icon, { fill: [0], knock: [2, 3] }],
  [UserGroupIcon, { fill: [0, 1] }],
  [Home01Icon, { fill: [0] }],
  [Folder01Icon, { fill: [0] }],
  [FolderOpenIcon, { fill: [1] }],
  [Clock01Icon, { fill: [0], knock: [1] }],
  [Settings01Icon, { fill: [0], hole: [1] }],
  [LayoutLeftIcon, { fill: [0], knock: [1] }],
  [CircleArrowDown01Icon, { fill: [0], knock: [1] }],
  [EyeIcon, { fill: [1], knock: [2] }],
  [InformationCircleIcon, { fill: [0], knock: [1, 2] }],
  [Alert02Icon, { fill: [0], knock: [1, 2] }],
  [AlertCircleIcon, { fill: [0], knock: [1, 2] }],
  [CancelCircleIcon, { fill: [0], knock: [1] }],

  // "Use again" / "Use this voice": the square fills, the five bars become see-through gaps.
  [VoiceIcon, { fill: [0], knock: [1, 2, 3, 4, 5] }],
  // "Save audio": the front box fills and the arrow shows through; the back box stays a line.
  [Download03Icon, { fill: [0], knock: [2] }],

  // Design-system picks (not in Tangi Voice).
  [CottageIcon, { fill: [2], hole: [1, 3] }],
]);

export const overrideFor = (data: IconData) => OVERRIDES.get(data);

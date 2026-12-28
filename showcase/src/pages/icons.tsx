import { useDeferredValue, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as All from "@tangi/design/icons";
import { Icon, filledParts, type IconData } from "@tangi/design/icons";
import { Button, DownloadSimple, Segmented, SearchField, Switch, Tooltip, X } from "@tangi/design/react";
import inUse from "../icons-in-use.json";
import { shown } from "../hidden";
import apps from "../../../scripts/apps.json";
import { Page } from "../ui";
import { MORPH_TRIALS, type PathMorph } from "../icon-morphs";
import { animateAutomatic } from "../icon-motion-automatic";
import { animateDots } from "../icon-motion-dots";
import { animateSmoothDraw } from "../icon-motion-draw";
import { NEXT_ICON_MOTIONS } from "../icon-motion-batch";
import { EyeOffMotionGlyph, WindowMotionGlyph } from "../icon-motion-glyphs";
import { EXTRA_ICON_MOTIONS, REVIEWED_ICON_MOTIONS, type PartGesture } from "../icon-motion-review";
import voiceAppIcon from "../../../assets/app-icons/tangi-voice-finder.png";
import tweakAppIcon from "../../../assets/app-icons/tangi-tweak.png";

type Entry = { name: string; data: IconData; apps?: string[] };
const USED = Object.fromEntries(
  Object.entries(inUse as Record<string, string[]>)
    .map(([icon, apps]) => [icon, apps.filter(shown)] as const)
    .filter(([, apps]) => apps.length),
) as Record<string, string[]>;

// The library exports each icon under several names (Kanban, KanbanIcon, KanbanFreeIcons); keep one "…Icon" name per icon.
const LIBRARY: Entry[] = (() => {
  const seen = new Set<unknown>();
  const out: Entry[] = [];
  for (const [name, data] of Object.entries(All)) {
    if (!name.endsWith("Icon") || !Array.isArray(data) || seen.has(data)) continue;
    seen.add(data);
    out.push({ name, data: data as IconData, apps: USED[name] });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
})();

const PAGE = 240;

// Each app's own icon, from scripts/apps.json, so an icon's panel shows which apps use it.
const APP_ICON = Object.fromEntries(apps.map((a) => [a.name, (All as unknown as Record<string, IconData>)[a.icon]]));
const APP_ART: Record<string, string> = { "Tangi Voice": voiceAppIcon, "Tangi Tweak": tweakAppIcon };

const MOTION_TRIALS = [
  { name: "Camera01Icon", icon: All.Camera01Icon, label: "Camera", motion: "shutter", note: "The shutter snaps." },
  { name: "Delete02Icon", icon: All.Delete02Icon, label: "Delete", motion: "lid", note: "The lid flips open and settles shut." },
  { name: "Copy01Icon", icon: All.Copy01Icon, label: "Copy", motion: "sheet", note: "The front sheet lifts away and lands." },
  { name: "DownloadSquare01Icon", icon: All.DownloadSquare01Icon, label: "Download", motion: "arrow", note: "The arrow drops into its tray." },
  { name: "PlayIcon", icon: All.PlayIcon, label: "Play", motion: "play", note: "The triangle stretches forward, then settles." },
  { name: "FileAddIcon", icon: All.FileAddIcon, label: "New tweak", motion: "file-add", note: "The plus draws itself into the blank corner." },
  { name: "Notification03Icon", icon: All.Notification03Icon, label: "Notifications", motion: "bell", note: "The bell swings and its clapper lags a beat." },
  { name: "Mic02Icon", icon: All.Mic02Icon, label: "Record", motion: "mic", note: "The mic head perks up." },
  { name: "PauseIcon", icon: All.PauseIcon, label: "Pause", motion: "brake", note: "The two bars squeeze together and ease to a stop." },
  { name: "LayoutLeftIcon", icon: All.LayoutLeftIcon, label: "Sidebar", motion: "sidebar", note: "The divider slides in, like a sidebar tucking away." },
  { name: "LayoutBottomIcon", icon: All.LayoutBottomIcon, label: "Bottom panel", motion: "bottom-panel", note: "The divider slides down, like a panel tucking away." },
  { name: "DatabaseIcon", icon: All.DatabaseIcon, label: "Database", motion: "database", note: "The two activity marks blink in sequence. The stack stays still." },
  { name: "FolderAudioIcon", icon: All.FolderAudioIcon, label: "Folder audio", motion: "folder-audio", note: "A short sound wave rolls out from the folder’s speaker." },
  { name: "HardDriveIcon", icon: All.HardDriveIcon, label: "Hard drive", motion: "drive", note: "The activity dots flicker while the drive stays still." },
  { name: "HourglassIcon", icon: All.HourglassIcon, label: "Hourglass", motion: "hourglass", note: "It turns upside down, catches a little sand, then turns upright." },
  { name: "LanguageSkillIcon", icon: All.LanguageSkillIcon, label: "Language skill", motion: "language", note: "The speech bubbles orbit briefly around the globe." },
  { name: "MagicWand01Icon", icon: All.MagicWand01Icon, label: "Magic wand", motion: "wand", note: "The wand flicks and the two sparks twinkle in turn." },
  { name: "Settings02Icon", icon: All.Settings02Icon, label: "Settings", motion: "gear", note: "The gear clicks one tooth forward around its still centre." },
  { name: "Search01Icon", icon: All.Search01Icon, label: "Search", motion: "lens", note: "The lens magnifies for a beat while the handle stays put." },
  { name: "StopIcon", icon: All.StopIcon, label: "Stop", motion: "stop", note: "The square presses down like a stop key, then releases." },
  { name: "Refresh01Icon", icon: All.Refresh01Icon, label: "Refresh", motion: "refresh", note: "The circular stroke retraces once, right into its arrowhead." },
  { name: "FolderAddIcon", icon: All.FolderAddIcon, label: "New folder", motion: "file-add", note: "The plus draws itself into the corner of the folder." },
  { name: "VolumeHighIcon", icon: All.VolumeHighIcon, label: "Volume high", motion: "sound", note: "The two sound waves roll out from the speaker." },
  { name: "ViewIcon", icon: All.ViewIcon, label: "View", motion: "blink", note: "The eye blinks once." },
  { name: "LockKeyholeIcon", icon: All.LockKeyholeIcon, label: "Lock", motion: "shackle", note: "The shackle lifts and clicks back." },
  { name: "LockKeyholeOpenIcon", icon: All.LockKeyholeOpenIcon, label: "Open lock", motion: "shackle", note: "The shackle lifts and clicks back." },
  { name: "FolderOpenIcon", icon: All.FolderOpenIcon, label: "Folder open", motion: "flap", note: "The front flap folds down and returns." },
  { name: "AudioWave01Icon", icon: All.AudioWave01Icon, label: "Audio wave", motion: "meter", note: "The bars respond in sequence." },
] as const;

type MotionTrial = { icon: IconData; label: string; motion: string; note: string; morphs?: readonly PathMorph[]; drawPaths?: readonly number[]; reverseDrawPaths?: readonly number[]; staggerDraw?: boolean; parts?: readonly PartGesture[] };
const TRIAL_BY_ICON = new Map<IconData, MotionTrial>(MOTION_TRIALS.map((trial) => [trial.icon, trial]));
for (const trial of MORPH_TRIALS) TRIAL_BY_ICON.set(trial.icon, { motion: "morph", ...trial });

const STROKE_TRIALS: MotionTrial[] = [
  { icon: All.ArrowDownToLineIcon, label: "Arrow down to line", motion: "draw", drawPaths: [0, 2], note: "The arrow draws down toward the still landing line." },
  { icon: All.CloudDownloadIcon, label: "Cloud download", motion: "draw", drawPaths: [1], note: "The arrow draws out of the still cloud." },
  { icon: All.Download01Icon, label: "Download 01", motion: "draw", drawPaths: [1], note: "The arrow draws down into its tray." },
  { icon: All.Download02Icon, label: "Download 02", motion: "draw", drawPaths: [0], note: "The arrow draws down into its tray." },
  { icon: All.Download06Icon, label: "Download 06", motion: "draw", drawPaths: [1, 2], note: "The arrow draws down into its tray." },
  { icon: All.PencilEdit01Icon, label: "Pencil edit 01", motion: "draw", drawPaths: [1], note: "The pencil’s written line draws from left to right and stays there." },
  { icon: All.FileCodeIcon, label: "File code", motion: "draw", drawPaths: [0, 1], note: "The code marks draw in without redrawing the page." },
  { icon: All.File01Icon, label: "File 01", motion: "draw", drawPaths: [0, 1], staggerDraw: true, note: "The two lines write in, one after the other." },
  { icon: All.FileExportIcon, label: "File export", motion: "draw", drawPaths: [1], note: "Only the export arrow draws in." },
  { icon: All.FileMusicIcon, label: "File music", motion: "draw", drawPaths: [1], note: "The music note draws in while the page stays still." },
  { icon: All.FloppyDiskIcon, label: "Floppy disk", motion: "draw", drawPaths: [0, 1], note: "The label and inset draw in on the still disk." },
  { icon: All.Image01Icon, label: "Image 01", motion: "draw", drawPaths: [2], note: "The landscape line draws in without moving the frame or sun." },
  { icon: All.NewsIcon, label: "News", motion: "draw", drawPaths: [1, 2, 3], staggerDraw: true, note: "The story writes itself line by line on the still page." },
  { icon: All.Upload03Icon, label: "Upload 03", motion: "upload-smooth", note: "The shaft draws upward, then the arrowhead finishes; the tiles stay still." },
  { icon: All.UploadSquare02Icon, label: "Upload square 02", motion: "upload-smooth", note: "The shaft draws upward, then the arrowhead finishes; the frame and line stay still." },
  { icon: All.Book02Icon, label: "Book 02", motion: "book-lines", note: "The title writes in line by line while the book stays still." },
  { icon: All.BookDownloadIcon, label: "Book download", motion: "book-arrow", note: "The shaft draws down, then both sides of the arrowhead finish together." },
  { icon: All.BookUploadIcon, label: "Book upload", motion: "book-arrow", note: "The shaft draws up, then both sides of the arrowhead finish together." },
  { icon: All.TextCreationIcon, label: "Text creation", motion: "text-creation", note: "The letter writes in three continuous strokes; the selection frame stays still." },
  { icon: All.TextFontIcon, label: "Text font", motion: "text-font", note: "The two letterforms write in one stroke at a time." },
  ...[All.BubbleChatIcon, All.ChatIcon, All.MoreHorizontalIcon, All.MoreVerticalIcon].map(icon => ({ icon, label: "Dots", motion: "dots", note: "The three dots bob gently in sequence while the surrounding icon stays still." })),
  { icon: All.WindowsNewIcon, label: "Windows new", motion: "window-draw", note: "The four divider strokes draw outward from the window’s centre." },
  { icon: All.ViewOffIcon, label: "View off", motion: "eye-off", note: "The closed eye opens gently and closes again." },
  { icon: All.SmileIcon, label: "Smile", motion: "morph", note: "The smile grows gently from a smaller expression while the face stays still.", morphs: [
    { from: String(All.SmileIcon[1][1].d), to: "M9.5 15C10.1 15.55 11 15.85 12 15.85C13 15.85 13.9 15.55 14.5 15" },
  ] },
];
for (const trial of STROKE_TRIALS) TRIAL_BY_ICON.set(trial.icon, trial);

// Curated gestures take priority; every other library icon gets an automatic preview.
const REVIEWED = new Map(REVIEWED_ICON_MOTIONS.map((motion) => [`${motion.name}Icon`, motion]));
for (const entry of LIBRARY) {
  const motion = REVIEWED.get(entry.name);
  if (motion && !TRIAL_BY_ICON.has(entry.data)) TRIAL_BY_ICON.set(entry.data, { ...motion, icon: entry.data, label: motion.name });
}
for (const motion of [...EXTRA_ICON_MOTIONS, ...NEXT_ICON_MOTIONS]) {
  const icon = (All as unknown as Record<string, IconData>)[`${motion.name}Icon`];
  if (Array.isArray(icon) && !TRIAL_BY_ICON.has(icon)) TRIAL_BY_ICON.set(icon, { ...motion, icon, label: motion.name });
}

/** Copy's original rear path is only the visible corner. Draw the full sheet and mask it behind the moving front. */
function CopyMotionGlyph() {
  const mask = useId();
  const front = All.Copy01Icon[0][1].d as string;
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" aria-hidden="true">
      <defs>
        <mask id={mask} maskUnits="userSpaceOnUse" x={-4} y={-4} width={32} height={32}>
          <rect x={-4} y={-4} width={32} height={32} fill="white" stroke="none" />
          <path className="ds-icon-trial-sheet" d={front} fill="black" stroke="black" />
        </mask>
      </defs>
      <g mask={`url(#${mask})`}>
        <path d={front} transform="translate(-5 -5)" />
      </g>
      <path className="ds-icon-trial-sheet ds-icon-trial-copy-front" d={front} />
    </svg>
  );
}

/** Upload's original arrow is one multi-part path. Split shaft and arrowhead so they draw in order in both hover states. */
function UploadMotionGlyph({ icon }: { icon: IconData }) {
  const mask = useId();
  const square = icon === All.UploadSquare02Icon;
  const body = String(icon[0][1].d);
  const shaft = square ? "M12 14V7" : "M12 17.5V10.5";
  const head = square
    ? "M15.5 10.5C15.5 10.5 12.9223 7.00001 12 7C11.0777 6.99999 8.5 10.5 8.5 10.5"
    : "M15 13.5C15 13.5 12.7905 10.5 11.9999 10.5C11.2094 10.5 8.99995 13.5 8.99995 13.5";
  const marks = (maskLayer: boolean) => (
    <g fill="none" stroke={maskLayer ? "black" : "currentColor"} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d={shaft} pathLength={1} className="ds-upload-shaft" />
      <path d={head} pathLength={1} className="ds-upload-head" />
      {square && <path d="M8.5 17H15.5" />}
    </g>
  );
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <mask id={mask} maskUnits="userSpaceOnUse" x={-4} y={-4} width={32} height={32}>
          <rect x={-4} y={-4} width={32} height={32} fill="black" />
          <path d={body} fill="white" stroke="white" strokeWidth={1.8} strokeLinejoin="round" />
          {marks(true)}
        </mask>
      </defs>
      <rect x={-4} y={-4} width={32} height={32} fill="currentColor" mask={`url(#${mask})`} className="tg-icon-fill" />
      <path d={body} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" />
      {!square && <path d={String(icon[1][1].d)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />}
      <g className="tg-icon-knock">{marks(false)}</g>
    </svg>
  );
}

/** The book marks are separate strokes, so the pen never jumps between disconnected subpaths. */
function BookMotionGlyph({ icon, display }: { icon: IconData; display: "stroke" | "filled" }) {
  const mask = useId();
  const lines = icon === All.Book02Icon;
  const upload = icon === All.BookUploadIcon;
  const strokeWidth = !lines && display === "filled" ? 2.2 : 1.8;
  const body = String(icon[lines ? 1 : 0][1].d);
  const binding = String(icon[lines ? 2 : 1][1].d);
  const marks = (maskLayer: boolean) => (
    <g fill="none" stroke={maskLayer ? "black" : "currentColor"} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {lines ? <>
        <path d="M8.5 7H15.5" pathLength={1} className="ds-book-first" />
        <path d="M8.49902 11H12.499" pathLength={1} className="ds-book-second" />
      </> : <>
        <path d={upload ? "M12 13V7" : "M12 7V13"} pathLength={1} className="ds-book-first" />
        <path d={upload ? "M12 7C11.2095 7 9 10 9 10" : "M12 13C11.2095 13 9 10 9 10"} pathLength={1} className="ds-book-second" />
        <path d={upload ? "M12 7C12.7906 7 15 10 15 10" : "M12 13C12.7906 13 15 10 15 10"} pathLength={1} className="ds-book-second" />
      </>}
    </g>
  );
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {lines && <>
        <defs><mask id={mask} maskUnits="userSpaceOnUse" x={-4} y={-4} width={32} height={32}>
          <rect x={-4} y={-4} width={32} height={32} fill="black" />
          <path d={body} fill="white" stroke="white" strokeWidth={1.8} strokeLinejoin="round" />
          {marks(true)}
        </mask></defs>
        <rect x={-4} y={-4} width={32} height={32} fill="currentColor" mask={`url(#${mask})`} className="tg-icon-fill" />
      </>}
      <path d={body} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <path d={binding} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <g className={lines ? "tg-icon-knock" : undefined}>{marks(false)}</g>
    </svg>
  );
}

/** Reconnect the separate pen strokes in the font symbols instead of dashing a multi-part path. */
function TextMotionGlyph({ icon, display }: { icon: IconData; display: "stroke" | "filled" }) {
  const creation = icon === All.TextCreationIcon;
  const strokeWidth = !creation && display === "filled" ? 2.2 : 1.8;
  const stroke = (d: string, step: number) => <path key={step} d={d} pathLength={1} className={`ds-text-stroke ds-text-${step}`} />;
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {creation ? <>
        <path d={String(icon[0][1].d)} />
        {icon.slice(2).map(([, attrs], index) => <path key={index} d={String(attrs.d)} fill={display === "filled" ? "currentColor" : "none"} />)}
        {stroke("M7.99901 10C7.70512 8.43128 8.73403 8.05948 11.9564 8C14.9534 8.06735 16.1887 8.30534 15.9138 10", 1)}
        {stroke("M11.9564 8V16", 2)}
        {stroke("M10.4724 16H13.4405", 3)}
      </> : <>
        {stroke("M2 19L4.89309 10.7479C6.23652 6.91597 6.90823 5 8 5C9.09177 5 9.76348 6.91597 11.1069 10.7479L14 19", 1)}
        {stroke("M4.5 12H11.5", 2)}
        {stroke("M16.1535 11.4363C17.1015 10.055 18.0385 9.75447 19.206 9.89599C20.4258 10.0439 21.6864 10.7709 21.9194 11.9773C22.0182 12.4891 22.0164 13.1161 21.9692 13.9392", 3)}
        {stroke("M21.9692 13.9392L19.1256 13.9392C18.6887 13.9392 18.2481 13.9603 17.8272 14.0773C15.2545 14.7925 15.4431 18.4003 18.0233 18.845C18.3099 18.8944 18.6025 18.9156 18.8927 18.9026C19.5703 18.8724 20.1955 18.545 20.7321 18.1301C21.3605 17.644 21.9692 16.9655 21.9692 15.9392V13.9392Z", 4)}
        {stroke("M21.9692 13.9392V18.4392", 5)}
      </>}
    </svg>
  );
}

function MotionDetail({ motion }: { motion: string }) {
  if (motion === "folder-audio") return (
    <svg className="ds-icon-trial-folder-waves" width={24} height={24} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M24 14.5Q26 17 24 19.5" pathLength={1} />
      <path d="M27 12.8Q30 17 27 21.2" pathLength={1} />
    </svg>
  );
  if (motion === "hourglass") return (
    <svg className="ds-icon-trial-sand" width={24} height={24} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7.6 4.7H16.4L12 8.8Z" />
      <path d="M11.9 10.1h0.2v4h-0.2z" />
    </svg>
  );
  if (motion === "mail") return (
    <svg className="ds-icon-trial-mail-flap" width={24} height={24} viewBox="0 0 24 24" aria-hidden="true">
      <path d={String(All.Mail01Icon[0][1].d)} />
    </svg>
  );
  return null;
}

const SHAPES = "path, circle, rect, ellipse, line, polyline, polygon";
const GEOMETRY = ["d", "cx", "cy", "r", "rx", "ry", "x", "y", "width", "height", "x1", "y1", "x2", "y2", "points", "transform"];

function animateDetails(element: HTMLElement, data: IconData, parts: readonly PartGesture[], duration: number): Animation[] {
  const targets = parts.map((part) => ({ part, node: data[part.index] }));
  return [...element.querySelectorAll(SHAPES)].flatMap((shape) => {
    const match = targets.find(({ node }) => node?.[0] === shape.localName && GEOMETRY.every((name) => (
      node[1][name] === undefined || String(node[1][name]) === shape.getAttribute(name)
    )));
    if (!match) return [];
    const { peak, origin, delay = 0 } = match.part;
    const placement = { transformBox: origin ? "view-box" : "fill-box", transformOrigin: origin ?? "center" };
    return [shape.animate([
      { ...placement, transform: "none", easing: "ease-out" },
      { ...placement, transform: peak, offset: 0.42, easing: "ease-in-out" },
      { ...placement, transform: "none" },
    ], { duration: duration * (1 - delay), delay: duration * delay })];
  });
}

function ViewMotionGlyph({ display }: { display: "stroke" | "filled" }) {
  const clip = useId();
  const mask = useId();
  const body = String(All.ViewIcon[0][1].d);
  const pupil = String(All.ViewIcon[1][1].d);
  return <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <defs>
      <clipPath id={clip}><path d={body} className="ds-eye-lid" /></clipPath>
      <mask id={mask} maskUnits="userSpaceOnUse" x={0} y={0} width={24} height={24}>
        <path d={body} fill="white" stroke="white" strokeWidth={1.8} className="ds-eye-lid" />
        <g clipPath={`url(#${clip})`}><path d={pupil} fill="black" stroke="black" strokeWidth={1.8} /></g>
      </mask>
    </defs>
    {display === "filled" ? <rect width={24} height={24} fill="currentColor" mask={`url(#${mask})`} /> : <>
      <path d={body} stroke="currentColor" strokeWidth={1.8} className="ds-eye-lid" />
      <g clipPath={`url(#${clip})`}><path d={pupil} stroke="currentColor" strokeWidth={1.8} /></g>
    </>}
  </svg>;
}

function IconMotionGlyph({ trial, play, display }: { trial: MotionTrial; play: number; display: "stroke" | "filled" }) {
  const glyph = useRef<HTMLSpanElement>(null);
  const parts = filledParts(trial.icon);
  const draws = trial.motion === "draw" || !!trial.drawPaths;
  const disconnected = draws && trial.icon.some(([, attrs], index) => (
    (!trial.drawPaths || trial.drawPaths.includes(index)) && (String(attrs.d ?? "").match(/[Mm]/g)?.length ?? 0) > 1
  ));
  const automatic = trial.motion === "automatic" || trial.motion === "dots";
  const usesPaths = automatic || draws || !!trial.morphs || !!trial.parts;

  useLayoutEffect(() => {
    const element = glyph.current;
    if (!element || !play || !usesPaths || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timingToken = draws && !disconnected && !trial.staggerDraw && !trial.morphs ? "--tangi-motion-slide" : "--tangi-motion-enter";
    const timing = getComputedStyle(element).getPropertyValue(timingToken).trim();
    const duration = parseFloat(timing) * (timing.endsWith("ms") ? 1 : 1000);
    if (!Number.isFinite(duration)) return;
    // Prefer the typing gesture in dotted chat variants, while keeping their selected drawing when no trio exists.
    const chatDots = draws && !trial.morphs && /^(BubbleChat|Chat|Message)/.test(trial.label) ? animateDots(element, duration) : undefined;
    const auto = automatic ? animateAutomatic(element, duration) : chatDots;
    const animations = auto?.animations ?? (trial.parts ? animateDetails(element, parts.picked?.nodes ?? trial.icon, trial.parts, duration) : []);
    const cleanups: (() => void)[] = [];
    if (draws && !chatDots) {
      const followsPen = trial.morphs?.some((morph) => morph.lead);
      const selected = trial.drawPaths && new Map(trial.drawPaths.map((i, order) => [String(trial.icon[i][1].d), order]));
      const reversed = new Set(trial.reverseDrawPaths?.map((i) => String(trial.icon[i][1].d)));
      for (const shape of element.querySelectorAll<SVGGeometryElement>(SHAPES)) {
        const data = shape.getAttribute("d") ?? "";
        const order = selected?.get(data);
        if ((selected && order === undefined) || getComputedStyle(shape).stroke === "none") continue;
        const step = trial.staggerDraw ? duration / (trial.drawPaths?.length ?? 1) : duration;
        const delay = followsPen ? duration * 0.2 : trial.staggerDraw ? step * (order ?? 0) : 0;
        const draw = animateSmoothDraw(shape, followsPen ? duration * 0.58 : step, delay, reversed.has(data));
        animations.push(...draw.animations);
        cleanups.push(draw.cleanup);
      }
    }
    const frames = new Map(trial.morphs?.map((morph) => [morph.from, morph]));
    // Morph matching shapes together, including any copy of a path in the solid icon's mask.
    for (const shape of element.querySelectorAll("path[d]")) {
      const morph = frames.get(shape.getAttribute("d") ?? "");
      if (!morph) continue;
      const delay = morph.delay ?? 0;
      const from = `path("${morph.from}")`;
      animations.push(shape.animate([
        { d: from, easing: "ease-out" },
        ...(morph.lead ? [{ d: `path("${morph.lead}")`, offset: 0.2, easing: "ease-in-out" }] : []),
        { d: `path("${morph.to}")`, offset: morph.lead ? 0.78 : 0.42, easing: "ease-in-out" },
        { d: from },
      ], { duration: duration * (1 - delay), delay: duration * delay }));
    }
    return () => {
      animations.forEach((animation) => animation.cancel());
      cleanups.forEach((cleanup) => cleanup());
      auto?.cleanup();
    };
  }, [play, trial, automatic, draws, disconnected, usesPaths, parts.picked]);

  return (
    <span ref={glyph} key={usesPaths ? undefined : play} className="ds-icon-trial-glyph" data-motion={trial.motion} data-playing={play > 0 || undefined} data-icon-display={display}>
      {trial.motion === "window-draw" ? <WindowMotionGlyph display={display} /> : trial.motion === "eye-off" ? <EyeOffMotionGlyph display={display} /> : trial.motion === "blink" ? <ViewMotionGlyph display={display} /> : trial.motion === "sheet" ? <CopyMotionGlyph /> : trial.motion === "upload-smooth" ? <UploadMotionGlyph icon={trial.icon} /> : trial.motion === "book-lines" || trial.motion === "book-arrow" ? <BookMotionGlyph icon={trial.icon} display={display} /> : trial.motion === "text-creation" || trial.motion === "text-font" ? <TextMotionGlyph icon={trial.icon} display={display} /> : (
        <Icon icon={trial.icon} size={24} variant={display} className={display === "filled" ? "ds-icon-trial-solid" : parts.fillable ? "ds-icon-trial-outline" : "ds-icon-trial-line"} />
      )}
      <MotionDetail motion={trial.motion} />
    </span>
  );
}

const hasFill = (e: Entry) => filledParts(e.data).fillable;
const outlineOnly = (e: Entry) => filledParts(e.data).plain === true;

/** Downloads an icon as a 24 px SVG in currentColor. */
function download(e: Entry, filled: boolean) {
  const svg = renderToStaticMarkup(<Icon icon={e.data} size={24} variant={filled ? "filled" : "stroke"} />)
    .replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ')
    .replace(/ style="[^"]*"/, "");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  a.download = `${e.name.replace(/Icon$/, "")}${filled ? "-filled" : ""}.svg`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export default function Icons() {
  const [q, setQ] = useState("");
  const [variant, setVariant] = useState<"stroke" | "filled" | "both">("both");
  const [ours, setOurs] = useState(false);
  const [lineOnly, setLineOnly] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [selection, setSelection] = useState<{ entry: Entry; play: number } | null>(null);
  const picked = selection?.entry;
  const pickedTrial = useMemo(() => picked && (TRIAL_BY_ICON.get(picked.data) ?? {
    icon: picked.data, label: picked.name, motion: "automatic", note: "Automatic preview.",
  }), [picked]);
  const pickedFilled = picked && !outlineOnly(picked);
  const downloadFilled = variant === "filled" && pickedFilled;
  const query = useDeferredValue(q.trim().toLowerCase().replace(/\s+/g, ""));
  const pool = useMemo(() => LIBRARY.filter((e) => (!ours || e.apps) && (!lineOnly || !hasFill(e))), [ours, lineOnly]);
  const searchable = pool;
  const matches = useMemo(() => searchable.filter((e) => e.name.toLowerCase().includes(query)), [searchable, query]);
  const reset = () => setShown(PAGE);

  return (
    <Page title="Icons">
      <section>
        <div className="bg-app/90 sticky top-0 z-10 -mx-2 mb-3 flex flex-wrap items-center gap-3 px-2 py-2 backdrop-blur">
          <SearchField className="w-64" placeholder={`Search ${searchable.length.toLocaleString("en")} icons`} aria-label="Search icons" value={q} onChange={(e) => (setQ(e.target.value), reset())} />
          <div className="ml-auto flex flex-wrap items-center gap-4">
            <label className="text-ink-dull flex items-center gap-2 text-sm">
              <Switch checked={ours} onChange={(e) => (setOurs(e.target.checked), reset())} /> In our apps
            </label>
            <label className="text-ink-dull flex items-center gap-2 text-sm">
              <Switch checked={lineOnly} onChange={(e) => (setLineOnly(e.target.checked), reset())} /> Line only
            </label>
            <Segmented
              label="Variant"
              value={variant}
              onChange={setVariant}
              options={[
                { value: "stroke", label: "Stroke" },
                { value: "filled", label: "Filled" },
                { value: "both", label: "Both" },
              ]}
            />
          </div>
        </div>
        <div className="grid grid-cols-4 gap-1 sm:grid-cols-6 lg:grid-cols-8">
          {matches.slice(0, shown).map((e) => (
            <button
              key={e.name}
              type="button"
              aria-pressed={picked === e}
              data-icon-name={e.name}
              onClick={() => setSelection((current) => ({ entry: e, play: (current?.play ?? 0) + 1 }))}
              className={`ds-icon-trial-button text-ink flex cursor-pointer flex-col items-center gap-1.5 rounded-xl p-2.5 text-tiny ${picked === e ? "bg-app-selected" : "hover:bg-app-hover"}`}
              title={e.name}
            >
              <span className="flex h-6 items-center gap-2.5">
                {(variant !== "filled" || outlineOnly(e)) && <span className={`ds-icon-slot${variant === "stroke" && !outlineOnly(e) ? " ds-icon-hover-preview" : ""}`}>
                  <span className="ds-icon-hover-line">{picked === e && pickedTrial
                    ? <IconMotionGlyph key="stroke" trial={pickedTrial} play={selection?.play ?? 0} display="stroke" />
                    : <Icon icon={e.data} size={24} />}</span>
                  {variant === "stroke" && !outlineOnly(e) && <span className="ds-icon-hover-fill">{picked === e && pickedTrial
                    ? <IconMotionGlyph key="hover-filled" trial={pickedTrial} play={selection?.play ?? 0} display="filled" />
                    : <Icon icon={e.data} size={24} variant="filled" />}</span>}
                </span>}
                {variant !== "stroke" && !outlineOnly(e) && <span className="ds-icon-slot">{picked === e && pickedTrial
                  ? <IconMotionGlyph key="filled" trial={pickedTrial} play={selection?.play ?? 0} display="filled" />
                  : <Icon icon={e.data} size={24} variant="filled" />}</span>}
              </span>
              <span className="text-ink-dull w-full truncate text-center">{e.name.replace(/Icon$/, "")}</span>
            </button>
          ))}
        </div>
        {matches.length > shown && (
          <div className="mt-4 flex justify-center">
            <Button onClick={() => setShown((s) => s + PAGE * 2)}>Show more</Button>
          </div>
        )}
      </section>

      {selection && picked && (
        <aside aria-label="Icon preview" className="bg-app-box border-app-line fixed right-6 bottom-6 z-30 w-80 max-w-[calc(100%-3rem)] rounded-3xl border p-5" style={{ boxShadow: "var(--tangi-shadow-float)" }}>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1 truncate font-semibold" title={picked.name}>{picked.name}</div>
            <div className="flex shrink-0 items-center gap-1">
              {picked.apps?.map((a) => (
                <Tooltip key={a} label={`In ${a}`}>
                  <span tabIndex={0} aria-label={`In ${a}`} className="bg-app text-ink-dull flex size-7 items-center justify-center rounded-lg">
                    {APP_ART[a] ? <img src={APP_ART[a]} width={24} height={24} alt="" /> : APP_ICON[a] && <Icon icon={APP_ICON[a]} />}
                  </span>
                </Tooltip>
              ))}
              <Tooltip label={downloadFilled ? "Download filled SVG" : "Download SVG"}>
                <Button size="icon" variant="ghost" aria-label="Download SVG" onClick={() => download(picked, !!downloadFilled)}>
                  <DownloadSimple />
                </Button>
              </Tooltip>
              <Tooltip label="Close">
                <Button size="icon" variant="ghost" aria-label="Close" onClick={() => setSelection(null)}>
                  <X />
                </Button>
              </Tooltip>
            </div>
          </div>
          <div className="text-ink mt-4 grid grid-cols-4 items-end gap-3">
            {[16, 20, 24, 32].map((size) => (
              <div key={size} className="ds-icon-trial-button flex flex-col items-center gap-2">
                <span className={pickedFilled ? "ds-icon-hover-preview" : undefined}>
                  <span className="ds-icon-hover-line"><Icon icon={picked.data} size={size} /></span>
                  {pickedFilled && <span className="ds-icon-hover-fill"><Icon icon={picked.data} size={size} variant="filled" /></span>}
                </span>
                {pickedFilled && <Icon icon={picked.data} size={size} variant="filled" />}
              </div>
            ))}
          </div>
        </aside>
      )}
    </Page>
  );
}

// The first run, from Tangi Voice (decided Dec 6): a splash, three pick-your-look steps over a live drawing of the app,
// then a welcome with Tangi, one title and a row of ways to start.
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";
import { tokens } from "@tangi/design/tokens";
import { cx, Button } from "./components.js";
import { ArrowRight, Laptop, Moon, Sun } from "./icons.js";
import { LayoutTile, LayoutTiles, StartPill, StartPills, type LayoutKind } from "./pieces.js";
import { Tangi } from "./mascot/Tangi.js";
import { motionMs, reducedMotion } from "./slide.js";
import type { AppPlace } from "./appFrame.js";
import type { ThemeName, ThemePreference } from "./theme.js";

/** Tangi's height on the splash and the welcome. */
const TANGI_H = 93;
/** Tangi's height while it peeks from behind the app drawing. */
const PEEK_H = 60;
/** The app drawing's widest: about the row of menu tiles above it. */
const SKETCH_W = 520;
const SLIDE_EASE = "cubic-bezier(0.25, 0.9, 0.3, 1)";

const easeOf = (el: Element) => getComputedStyle(el).getPropertyValue("--tangi-motion-ease-slide").trim() || SLIDE_EASE;
const darkFor = (theme: ThemePreference): boolean =>
  theme === "dark" || (theme === "system" && typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches);

/** Light or dark for a theme choice; "system" follows the computer live. */
function useResolvedTheme(theme: ThemePreference): ThemeName {
  const [dark, setDark] = useState(() => darkFor(theme));
  useEffect(() => {
    setDark(darkFor(theme));
    if (theme !== "system" || typeof matchMedia !== "function") return;
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const on = () => setDark(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [theme]);
  return dark ? "dark" : "light";
}

/** The class and data attribute that show a theme and colour on one part of the page only. The colour goes on an outer
 *  element and the theme class on one inside it, so a light part inside a dark page (or the other way) takes its own
 *  theme's colours. */
const lookProps = (theme: ThemeName | undefined, colour: string | undefined) => ({
  className: theme ? (theme === "dark" ? "tangi-dark" : "tangi-light") : undefined,
  "data-tangi-theme": colour && colour !== "tangi" ? colour : undefined,
});

// ---------- Splash ----------

/** Juice from the peel: where each drop flies (px from the middle), its size and colour. */
const DROPS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2 + (i % 2 ? 0.2 : -0.1);
  const d = 150 + ((i * 53) % 130);
  return {
    x: Math.round(Math.cos(a) * d),
    y: Math.round(Math.sin(a) * d * 0.8),
    size: 6 + ((i * 7) % 10),
    tone: i % 5 === 0 ? "pith" : i % 3 === 0 ? "juice" : "fill",
    delay: (i % 4) * 20,
  };
});

/** The first thing an app shows on its very first launch: the window opens on the splash colour (the accent's bright
 *  tangerine), peels open from the middle with a little juice, and Tangi pops in. A tap (or Enter, Space or Esc) skips
 *  it; `onDone` runs when it ends either way. Fills its parent (position it). Reduced motion: Tangi at rest, no peel. */
export function Splash({ onDone, duration = 2000, className, ...rest }: Omit<HTMLAttributes<HTMLDivElement>, "onClick"> & { onDone: () => void; duration?: number }) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    let over = false;
    const end = () => !over && ((over = true), done.current());
    const t = window.setTimeout(end, reducedMotion() ? Math.min(duration, 800) : duration);
    const key = (e: KeyboardEvent) => (e.key === "Enter" || e.key === " " || e.key === "Escape") && (e.preventDefault(), end());
    addEventListener("keydown", key);
    return () => (clearTimeout(t), removeEventListener("keydown", key), void (over = true));
  }, [duration]);
  return (
    <div className={cx("tg-splash", className)} onClick={() => done.current()} {...rest}>
      <div className="tg-splash__fill" aria-hidden />
      <div className="tg-splash__pith" aria-hidden />
      <div className="tg-splash__page" aria-hidden />
      <div className="tg-splash__juice" aria-hidden>
        {DROPS.map((d, i) => (
          <span
            key={i}
            style={
              {
                "--tg-x": `${d.x}px`,
                "--tg-y": `${d.y}px`,
                "--tg-d": `${d.delay}ms`,
                width: d.size,
                height: d.size,
                margin: `${-d.size / 2}px 0 0 ${-d.size / 2}px`,
                background: d.tone === "fill" ? "var(--tangi-splash)" : `var(--tangi-splash-${d.tone})`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="tg-splash__tangi">
        <Tangi height={TANGI_H} />
      </div>
    </div>
  );
}

// ---------- The app, drawn ----------

/** A line where text would be, in the app drawing. `width`: a CSS width ("45%", 20). */
export function SketchLine({ width, className, style }: { width: number | string; className?: string; style?: CSSProperties }) {
  return <span aria-hidden className={cx("tg-sketch-line", className)} style={{ width, ...style }} />;
}

/** A card in the app drawing (the app's box colour, small corners). */
export function SketchCard({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("tg-sketch-card", className)} {...rest} />;
}

/** One page of the app, drawn with shapes: its title and a line under it, then `children` (cards and lines). With no
 *  children it draws a card of text with two outline chips and a small accent button, so the colour shows. */
export function SketchPage({ title, children, className, ...rest }: Omit<HTMLAttributes<HTMLDivElement>, "title"> & { title: ReactNode }) {
  return (
    <div className={cx("tg-sketch-page", className)} {...rest}>
      <div>
        <div className="tg-sketch-page__title">{title}</div>
        <SketchLine width="45%" style={{ marginTop: 6 }} />
      </div>
      {children ?? (
        <SketchCard>
          <SketchLine width="85%" />
          <SketchLine width="70%" style={{ marginTop: 6 }} />
          <SketchLine width="55%" style={{ marginTop: 6 }} />
          <div className="tg-sketch-page__row">
            <span className="tg-sketch-chip" />
            <span className="tg-sketch-chip" style={{ width: 36 }} />
            <span className="tg-sketch-button" />
          </div>
        </SketchCard>
      )}
    </div>
  );
}

type ItemKind = "side" | "pill" | "dock" | "row" | "icon";

export type AppSketchProps<T extends string = string> = {
  /** The app's main places (its own icons and names). */
  places: AppPlace<T>[];
  /** Drawn at the menu's end, past the places (usually Settings). */
  settings?: AppPlace<T>;
  /** Where the menu sits. */
  layout: LayoutKind;
  /** Draws a place's page with shapes. Default: `SketchPage` with the place's name. */
  page?: (place: AppPlace<T>) => ReactNode;
  /** The place shown first (default: the first). The menu works: click a place to see its page. */
  start?: T;
  /** The app's mark, 16 px (default: a tangerine dot). */
  logo?: ReactNode;
  /** Shows the drawing in this theme and colour theme only (default: what's around it). */
  theme?: ThemeName;
  colour?: string;
  /** Fades the window out (Done), leaving whatever is `behind`. */
  leaving?: boolean;
  /** Drawn behind the window, given its width (Tangi peeking). */
  behind?: (width: number) => ReactNode;
  /** Room above the window for what peeks over it. */
  roomAbove?: boolean;
  className?: string;
  style?: CSSProperties;
};

/** A simple drawing of the app in a Mac window, for the first run: the chosen menu layout with the app's own icons (a
 *  line where each name would be), and a page drawn with shapes, all in the colour tokens, so it takes the theme and
 *  colour as they're picked. Sized to the room left (at most 520 px wide, 16:10). */
export function AppSketch<T extends string>({
  places,
  settings,
  layout,
  page = (p) => <SketchPage title={p.label} />,
  start,
  logo,
  theme,
  colour,
  leaving = false,
  behind,
  roomAbove = false,
  className,
  style,
}: AppSketchProps<T>) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [current, setCurrent] = useState<T | undefined>(start ?? places[0]?.id);
  const [floatOpen, setFloatOpen] = useState(false);
  useLayoutEffect(() => {
    const el = box.current!;
    const fit = () => setW(Math.floor(Math.min(SKETCH_W, el.clientWidth, el.clientHeight > 0 ? el.clientHeight * 1.6 : Infinity)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const go = (id: T) => (setCurrent(id), setFloatOpen(false));
  const shown = [...places, ...(settings ? [settings] : [])].find((p) => p.id === current) ?? places[0];
  const mark = logo ?? <span className="tg-sketch__logo" />;

  const item = (p: AppPlace<T>, kind: ItemKind) => {
    const on = p.id === current;
    const I = on && p.activeIcon ? p.activeIcon : p.icon;
    const line = Math.round((6 + p.label.length * 1.8) * (kind === "row" ? 1.5 : kind === "side" ? 0.9 : 1));
    const label = kind !== "icon" && (kind !== "dock" || on) && <span className="tg-sketch__label" style={{ width: line }} />;
    return (
      <button key={p.id} type="button" aria-label={p.label} aria-current={on ? "page" : undefined} onClick={() => go(p.id)} className={`tg-sketch__item tg-sketch__item--${kind}`}>
        {kind === "side" ? (
          <span className="tg-sketch__well">
            <I size={15} />
          </span>
        ) : (
          <I size={15} />
        )}
        {label}
      </button>
    );
  };
  const look = lookProps(theme, colour);

  return (
    <div ref={box} className={cx("tg-sketch", roomAbove && "tg-sketch--room", className)} data-leaving={leaving || undefined} style={style}>
      {w > 0 && (
        <div className="tg-sketch__box" data-tangi-theme={look["data-tangi-theme"]} style={{ width: w, height: w / 1.6 }}>
          {behind?.(w)}
          <div className={cx("tg-sketch__window", look.className)} inert={leaving || undefined}>
            <div className="tg-sketch__bar" aria-hidden>
              <span />
              <span />
              <span />
            </div>
            <div className="tg-sketch__body" data-layout={layout}>
              {layout === "side" && (
                <nav aria-label="Menu" className="tg-sketch__rail">
                  {mark}
                  <div className="tg-sketch__rail-places">{places.map((p) => item(p, "side"))}</div>
                  {settings && <div className="tg-sketch__end">{item(settings, "icon")}</div>}
                </nav>
              )}
              {layout === "top" && (
                <nav aria-label="Menu" className="tg-sketch__topbar">
                  {mark}
                  <div className="tg-sketch__top-places">{places.map((p) => item(p, "pill"))}</div>
                  {settings && item(settings, "icon")}
                </nav>
              )}
              <div className="tg-sketch__page">
                <div key={String(shown?.id)} className="tg-sketch__fade">
                  {shown && page(shown)}
                </div>
              </div>
              {layout === "dock" && (
                <nav aria-label="Menu" className="tg-sketch__dock">
                  {places.map((p) => item(p, "dock"))}
                  {settings && (
                    <>
                      <span className="tg-sketch__divider" aria-hidden />
                      {item(settings, "icon")}
                    </>
                  )}
                </nav>
              )}
              {layout === "floatie" && (
                <nav aria-label="Menu" className="tg-sketch__floatie" onMouseEnter={() => setFloatOpen(true)} onMouseLeave={() => setFloatOpen(false)}>
                  <button type="button" aria-label="Menu" aria-expanded={floatOpen} className="tg-sketch__mark" onClick={() => setFloatOpen((o) => !o)}>
                    {mark}
                  </button>
                  {floatOpen && (
                    <div className="tg-sketch__menu">
                      {places.map((p) => item(p, "row"))}
                      {settings && item(settings, "row")}
                    </div>
                  )}
                </nav>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- Tangi peeking ----------

/** Tangi hidden behind the app drawing, rising over its top edge now and then to peek in. On `leaving` it rises out and
 *  stands centred over the window. Reduced motion: it rests peeking and fades on Done. */
function Peek({ w, leaving, spot }: { w: number; leaving: boolean; spot: RefObject<HTMLDivElement | null> }) {
  const hid = `translate(${w * 0.14}px, 6px) rotate(0deg)`;
  // High enough that Tangi's eyes show over the window's edge (decided Dec 6).
  const peek = `translate(${w * 0.14}px, ${-PEEK_H * 0.78}px) rotate(-4deg)`;
  const join = `translate(${(w - PEEK_H) / 2}px, ${-PEEK_H - 14}px) rotate(0deg)`;
  useLayoutEffect(() => {
    const el = spot.current;
    if (!el) return;
    const from = getComputedStyle(el).transform;
    el.getAnimations().forEach((a) => a.cancel());
    const still = reducedMotion();
    if (leaving) {
      if (still) el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
      else el.animate([{ transform: from === "none" ? hid : from }, { transform: join }], { duration: 550, easing: easeOf(el), fill: "forwards" });
      return;
    }
    el.style.transform = still ? peek : hid;
    if (still) return;
    // Hidden, up (easing out), a look around, back down (easing in), hidden again: every 7 s.
    el.animate(
      [
        { transform: hid, offset: 0 },
        { transform: hid, offset: 0.28, easing: "cubic-bezier(0.2, 0.9, 0.3, 1)" },
        { transform: peek, offset: 0.4 },
        { transform: peek, offset: 0.76, easing: "cubic-bezier(0.6, 0, 0.8, 0.4)" },
        { transform: hid, offset: 0.88 },
        { transform: hid, offset: 1 },
      ],
      { duration: 7000, delay: 500, iterations: Infinity },
    );
  }, [w, leaving]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={spot} className="tg-first-run__peek" aria-hidden>
      <Tangi height={PEEK_H} />
    </div>
  );
}

// ---------- Welcome ----------

/** The welcome, right after the first run (or whenever an app starts something new): Tangi, one big title and one
 *  row of ways to start. `actions`: the `StartPill`s (Welcome puts them in a row). */
export function Welcome({
  title,
  actions,
  label,
  className,
  ...rest
}: Omit<HTMLAttributes<HTMLDivElement>, "title"> & { title: ReactNode; actions?: ReactNode; label?: string }) {
  return (
    <div className={cx("tg-welcome", className)} {...rest}>
      <div className="tg-welcome__tangi" data-tg-welcome-tangi="">
        <Tangi height={TANGI_H} />
      </div>
      <h1 className="tg-page-title tg-welcome__title">{title}</h1>
      {actions && (
        <StartPills label={label} className="tg-welcome__actions">
          {actions}
        </StartPills>
      )}
    </div>
  );
}

// ---------- First run ----------

export type FirstRunPicks = { theme: ThemePreference; colour: string; layout: LayoutKind };
/** A colour theme to offer: its `data-tangi-theme` id, its name (the pill's tooltip) and, optionally, its dot colour. */
export type FirstRunColour = { id: string; name: string; swatch?: string };

const ACCENTS = tokens.themes.accent as Record<string, { light: string; dark: string }>;
/** Every colour theme in the tokens. */
export const FIRST_RUN_COLOURS: FirstRunColour[] = tokens.themes.list.map((id) => ({ id, name: id[0].toUpperCase() + id.slice(1) }));
const ALL_LAYOUTS: LayoutKind[] = ["side", "top", "dock", "floatie"];
const THEMES = [
  { id: "system", name: "System", icon: Laptop },
  { id: "light", name: "Light", icon: Sun },
  { id: "dark", name: "Dark", icon: Moon },
] as const;
const STEPS = ["Pick your theme.", "Pick your colours.", "Pick your menu."] as const;

export type FirstRunProps<T extends string = string> = Pick<AppSketchProps<T>, "places" | "settings" | "page" | "logo"> & {
  /** Called once, on Done, with what was picked. Save them here; nothing is saved before. */
  onDone: (picks: FirstRunPicks) => void;
  /** Called on every pick, to show it elsewhere too (nothing is saved). */
  onChange?: (picks: FirstRunPicks) => void;
  /** Where the choices start (default: System, Tangi's colours, Side). */
  picks?: Partial<FirstRunPicks>;
  /** The colour themes offered (default: all of them). */
  colours?: FirstRunColour[];
  /** The menu layouts offered (default: Side, Top, Dock, Floatie). */
  layouts?: LayoutKind[];
  /** The place the drawing shows on the colours step (one with colour in it). Default: the first place. */
  colourPlace?: T;
  /** Start with the splash (default true; skipped with reduced motion). */
  splash?: boolean;
  /** Shown after Done, usually a `Welcome`: Tangi glides up from behind the drawing to its place over the title. */
  welcome?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

/** The very first time an app opens: the splash, then three steps (theme, colours, menu), each a title and one row of
 *  choices over a live drawing of the app, with Back, dots and Next (Done on the last). The picks show on this screen
 *  only until Done; then `onDone` gets them, Tangi comes out from behind the drawing and glides up into `welcome`.
 *  ← and → step too. Fills its parent. */
export function FirstRun<T extends string>({
  places,
  settings,
  page,
  logo,
  onDone,
  onChange,
  picks: initial,
  colours = FIRST_RUN_COLOURS,
  layouts = ALL_LAYOUTS,
  colourPlace,
  splash = true,
  welcome,
  className,
  style,
}: FirstRunProps<T>) {
  const [stage, setStage] = useState<"splash" | 0 | 1 | 2 | "welcome">(() => (splash && !reducedMotion() ? "splash" : 0));
  const [picks, setPicks] = useState<FirstRunPicks>({ theme: "system", colour: colours[0]?.id ?? "tangi", layout: layouts[0] ?? "side", ...initial });
  const [leaving, setLeaving] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const from = useRef<DOMRect | null>(null);
  const resolved = useResolvedTheme(picks.theme);
  const set = (p: Partial<FirstRunPicks>) => {
    const next = { ...picks, ...p };
    setPicks(next);
    onChange?.(next);
  };
  const step = typeof stage === "number" ? stage : null;
  const last = step === STEPS.length - 1;
  const move = (s: number) => !leaving && s >= 0 && s < STEPS.length && setStage(s as 0 | 1 | 2);

  const finish = useRef<() => void>(() => {});
  finish.current = () => {
    if (leaving) return;
    setLeaving(true);
    // Tangi rises out over the fading window, then glides up into the welcome.
    window.setTimeout(() => {
      from.current = spot.current?.getBoundingClientRect() ?? null;
      onDone(picks);
      if (welcome) setStage("welcome");
    }, 540);
  };

  // ← and → go back and forth (not while typing, and only when nothing outside has focus).
  useEffect(() => {
    if (step === null) return;
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.altKey || e.ctrlKey || t.closest?.("input, textarea, select, [contenteditable]")) return;
      if (t !== document.body && !root.current?.contains(t)) return;
      if (e.key === "ArrowRight") move(step + 1);
      else if (e.key === "ArrowLeft") move(step - 1);
      else return;
      e.preventDefault();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  // The glide: from where Tangi stood over the window to its place in the welcome, growing to its size.
  useLayoutEffect(() => {
    if (stage !== "welcome") return;
    const f = from.current;
    const to = root.current?.querySelector<HTMLElement>("[data-tg-welcome-tangi]");
    if (!f || !to || reducedMotion()) return;
    const r = to.getBoundingClientRect();
    if (!r.width) return;
    to.animate(
      [
        { transform: `translate(${f.left - r.left}px, ${f.top - r.top}px) scale(${f.width / r.width})`, transformOrigin: "0 0" },
        { transform: "none", transformOrigin: "0 0" },
      ],
      { duration: motionMs(to, "slide", 300) * 2, easing: easeOf(to) },
    );
  }, [stage]);

  const look = lookProps(resolved, picks.colour);
  const kind = step === null ? null : (["theme", "colour", "layout"] as const)[step];

  return (
    <div
      ref={root}
      className={cx("tg-first-run", className)}
      data-tangi-theme={look["data-tangi-theme"]}
      data-leaving={leaving || undefined}
      style={style}
    >
      <div className={cx("tg-first-run__look", look.className)}>
        {stage === "splash" && <Splash onDone={() => setStage(0)} />}
        {stage === "welcome" && welcome}
        {step !== null && (
          <div className="tg-first-run__steps">
            <div className="tg-first-run__fade">
              <div key={step} className="tg-first-run__head">
                <h1 className="tg-page-title">{STEPS[step]}</h1>
                {kind === "theme" && (
                  <StartPills label={STEPS[step]} className="tg-first-run__choices">
                    {THEMES.map((t) => (
                      <StartPill key={t.id} icon={t.icon} label={t.name} selected={picks.theme === t.id} onClick={() => set({ theme: t.id })} />
                    ))}
                  </StartPills>
                )}
                {kind === "colour" && (
                  <StartPills label={STEPS[step]} className="tg-first-run__choices">
                    {colours.map((c) => (
                      <StartPill
                        key={c.id}
                        swatch={c.swatch ?? ACCENTS[c.id]?.[resolved] ?? "var(--tangi-accent)"}
                        label={c.name}
                        hideLabel
                        selected={picks.colour === c.id}
                        onClick={() => set({ colour: c.id })}
                      />
                    ))}
                  </StartPills>
                )}
                {kind === "layout" && (
                  <LayoutTiles label={STEPS[step]} className="tg-first-run__choices tg-first-run__tiles">
                    {layouts.map((l) => (
                      <LayoutTile key={l} kind={l} selected={picks.layout === l} onClick={() => set({ layout: l })} />
                    ))}
                  </LayoutTiles>
                )}
              </div>
            </div>
            <AppSketch
              key={kind === "colour" ? "colour" : "app"}
              places={places}
              settings={settings}
              page={page}
              logo={logo}
              layout={picks.layout}
              start={kind === "colour" ? colourPlace : undefined}
              leaving={leaving}
              roomAbove
              behind={(w) => <Peek w={w} leaving={leaving} spot={spot} />}
            />
            <div className="tg-first-run__fade tg-first-run__nav" inert={leaving || undefined}>
              <Button variant="secondary" onClick={() => move(step - 1)} style={step === 0 ? { visibility: "hidden" } : undefined}>
                Back
              </Button>
              <span className="tg-first-run__dots" role="img" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
                {STEPS.map((_, i) => (
                  <span key={i} data-on={i === step || undefined} />
                ))}
              </span>
              <Button variant="primary" onClick={() => (last ? finish.current() : move(step + 1))}>
                {last ? "Done" : "Next"} <ArrowRight />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

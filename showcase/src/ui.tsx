import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AuditBadge, TOKENS, useAudit } from "./audit";
import { UsedInDialog, usedIn } from "./usedIn";
import { tokens } from "@tangi/design/tokens";
import { Button, CaretDown, Check, Copy, Tooltip } from "@tangi/design/react";
import componentsOnly from "../../src/css/components.css?raw";
import piecesCss from "../../src/css/pieces.css?raw";
/** Both stylesheets, so a token used only by a piece (the feeling pill's `tag` corners) counts too. */
const componentsCss = componentsOnly + "\n" + piecesCss;

/** No `title`: a part of a merged page that needs no heading of its own (its search says what it is). */
export function Page({ title, intro, children }: { title?: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-5xl px-10 py-10">
      {title && <h1 className="tg-page-title">{title}</h1>}
      {intro && <p className="tg-page-subtitle mt-2 max-w-3xl">{intro}</p>}
      <div className={`ds-page-body ${title || intro ? "mt-10" : ""}`}>{children}</div>
    </article>
  );
}

export function Section({ title, intro, actions, children }: { title?: string; intro?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  // Like PageHeader: a section's controls sit on the right, in the middle of its title and intro.
  return (
    <section>
      {(title || intro || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="tg-section-title">{title}</h2>}
            {intro && <p className="text-ink-dull mt-1 max-w-3xl text-sm">{intro}</p>}
          </div>
          {actions}
        </div>
      )}
      <div>{children}</div>
    </section>
  );
}

/** Code people copy. A long one stops at 21 lines (as tall as Get started's) with "Show all" under it: people copy
 *  it, they don't read it (decided Dec 6). Copy always takes all of it. */
const CODE_LINES = 21;

export function Code({ children, wrap }: { children: string; wrap?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [long, setLong] = useState(false);
  const [open, setOpen] = useState(false);
  const pre = useRef<HTMLPreElement>(null);
  useLayoutEffect(() => {
    const el = pre.current;
    if (!el) return;
    const check = () => {
      const cs = getComputedStyle(el);
      const lines = (el.scrollHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / parseFloat(cs.lineHeight);
      setLong(lines > CODE_LINES + 2);
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [children]);
  const cut = long && !open;
  return (
    <div className="bg-code-bg group relative rounded-xl">
      <pre
        ref={pre}
        className={`text-code-ink pt-3 pr-12 pl-4 font-mono text-xs leading-relaxed ${long ? "pb-0" : "pb-3"} ${wrap ? "whitespace-pre-wrap" : "overflow-x-auto"}`}
        style={cut ? { maxHeight: `calc(${CODE_LINES}lh + 12px)`, overflow: "hidden" } : undefined}
      >
        {children}
      </pre>
      {long && (
        <div className="px-2 pt-1 pb-2">
          <Button variant="ghost" size="sm" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? "Show less" : "Show all"}
            <CaretDown style={{ transform: open ? "rotate(180deg)" : undefined }} />
          </Button>
        </div>
      )}
      <button
        aria-label={copied ? "Copied" : "Copy"}
        title={copied ? "Copied" : "Copy"}
        className="text-ink-faint hover:text-ink hover:bg-app-hover absolute top-1.5 right-1.5 flex size-8 cursor-pointer items-center justify-center rounded-lg"
        onClick={() => navigator.clipboard?.writeText(children).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1200)))}
      >
        {copied ? <Check /> : <Copy />}
      </button>
    </div>
  );
}

/** A live example, the one card every component page uses: a title, one short line saying what it's for, then the
 *  example. One per row. `use` is that line; `note` is used when there's no `use`. */
export function Example({ title, note, use, children, pad = true }: { title?: string; note?: ReactNode; use?: string; children: ReactNode; pad?: boolean }) {
  const line = use ?? note;
  return (
    <div className="ds-example border-app-line overflow-hidden rounded-3xl border">
      {(title || line) && (
        <div className="border-app-line border-b px-5 py-3">
          {title && <div className="text-sm font-semibold">{title}</div>}
          {line && <div className="text-ink-dull text-xs">{line}</div>}
        </div>
      )}
      <div className={`ds-demo bg-app ${pad ? "p-6" : ""}`}>{children}</div>
    </div>
  );
}

/** Was light and dark side by side. Every page now shows one theme, the one picked in the header (decided Dec 6), so
 *  this just holds its children. */
export function BothThemes({ children, className = "", themeId }: { children: ReactNode; className?: string; stack?: boolean; themeId?: string }) {
  return (
    <div data-tangi-theme={themeId} className={className}>
      {children}
    </div>
  );
}

export function Callout({ children, tone = "accent" }: { children: ReactNode; tone?: "accent" | "blue" }) {
  return (
    <div className={`rounded-2xl px-4 py-3 text-md ${tone === "accent" ? "bg-orange-faint text-orange-ink" : "bg-blue-faint text-blue-ink"}`}>{children}</div>
  );
}

// ---------- tokens helpers ----------
export type ColorName = keyof typeof tokens.color.light;
export const colorNames = Object.keys(tokens.color.light) as ColorName[];
export const meta = (n: string) =>
  (tokens.colorMeta as Record<string, { group: string; kind: string; alias?: string; use: string; hue?: string; step?: string; tint?: { of: string; light: number; dark: number } }>)[n];
export const hex = (n: string, theme: "light" | "dark" = "light") => (tokens.color[theme] as Record<string, string>)[n];

/** Which tg-* components read each --tangi-* variable, from components.css. */
export const usedBy: Record<string, string[]> = (() => {
  const map: Record<string, Set<string>> = {};
  for (const m of componentsCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const comps = [...new Set([...m[1].matchAll(/\.tg-([a-z0-9-]+?)(?:__|--|[^a-z0-9-]|$)/g)].map((x) => `tg-${x[1]}`))];
    for (const v of m[2].matchAll(/--tangi-([a-z0-9-]+)/g)) for (const c of comps) (map[v[1]] ??= new Set()).add(c);
  }
  return Object.fromEntries(Object.entries(map).map(([k, s]) => [k, [...s].sort()]));
})();

/** The classes that read a token, its old names' too. */
export const usersOf = (name: string) =>
  [...new Set([...(usedBy[name] ?? []), ...colorNames.filter((a) => meta(a)?.alias === name).flatMap((a) => usedBy[a] ?? [])])];

/** Every token card works the same way: when a shown component uses the token, clicking it opens "Where … is used". */
export function useWhereUsed(name?: string) {
  const users = name ? usersOf(name) : [];
  const places = usedIn(users).length;
  const [open, setOpen] = useState(false);
  const openProps = places
    ? {
        role: "button" as const,
        tabIndex: 0,
        "aria-label": `Where ${name} is used`,
        onClick: () => setOpen(true),
        onKeyDown: (e: KeyboardEvent) => (e.key === "Enter" || e.key === " ") && e.target === e.currentTarget && (e.preventDefault(), setOpen(true)),
      }
    : {};
  const dialog = open && name ? <UsedInDialog name={name} classes={users} open onClose={() => setOpen(false)} /> : null;
  return { places, openProps, dialog };
}

/** A token as a card: what it looks like on top, its name and value, then its job. Opens where it's used. */
export function TokenCard({ token, name, value, use, stage, stageClass = "p-4" }: { token?: string; name?: ReactNode; value?: string; use?: ReactNode; stage?: ReactNode; stageClass?: string }) {
  const w = useWhereUsed(token);
  return (
    <>
      <div className={`ds-card${w.places ? " ds-card--open" : ""}`} {...w.openProps}>
        {stage && <div className={`ds-card__stage ${stageClass}`}>{stage}</div>}
        <div className="ds-card__body text-sm">
          <div className="flex flex-wrap items-baseline gap-x-2 font-medium">
            <span className="whitespace-nowrap">{name ?? token}</span>
            {value && <span className="text-ink-faint whitespace-nowrap font-mono text-xs">{value}</span>}
          </div>
          {use && <div className="text-ink-dull mt-1 text-xs">{use}</div>}
        </div>
      </div>
      {w.dialog}
    </>
  );
}

function useCopied() {
  const [copied, setCopied] = useState<string>();
  // `key` says which button copied, so two buttons with the same value don't both show the tick.
  const copy = (text: string, key = text) => {
    void navigator.clipboard?.writeText(text);
    setCopied(key);
    window.setTimeout(() => setCopied((c) => (c === key ? undefined : c)), 1200);
  };
  return [copied, copy] as const;
}

/** One real place each colour is used, shown as a tiny example and named under it. */
const EXAMPLE: Record<string, { show: string; where: string }> = {
  accent: { show: "", where: "Ticks, toggles, progress, icons and the ring on a pick." },
  "accent-faint": { show: "", where: "Not used yet: kept for an accent button's hover." },
  "accent-deep": { show: "", where: "Not used yet: kept for an accent button while pressed." },
  ink: { show: "Settings", where: "Titles, labels and anything people read first." },
  "ink-dull": { show: "A short hint", where: "The line under a title, hints, descriptions." },
  "ink-faint": { show: "2 min ago", where: "Times, counts and small labels." },
  app: { show: "", where: "The page behind everything and the menu beside it." },
  "app-box": { show: "", where: "Cards, settings groups, menus and dialogs." },
  scrim: { show: "", where: "Dims the window behind a confirm dialog." },
  "app-hover": { show: "Rename", where: "Hover on anything you can click." },
  "app-selected": { show: "Speak", where: "The current page, the picked row or option." },
  "app-active": { show: "Make clip", where: "Not used yet: a pressed button uses app-selected." },
  "app-line": { show: "", where: "The edge of cards and inputs, lines between rows." },
  "app-line-soft": { show: "", where: "Dividers between rows, the edge of unpicked tiles." },
  "app-divider": { show: "", where: "The edge of an empty checkbox or option tick." },
  "status-success": { show: "Saved", where: "Done: the tick in a success toast." },
  "status-warning": { show: "Getting ready", where: "Careful: a heads-up toast or notice." },
  "status-error": { show: "Couldn't save", where: "A problem and Delete buttons." },
  "status-info": { show: "New version", where: "Information." },
};

/** What a colour looks like in use, drawn once in each theme. */
function Sample({ name, kind }: { name: string; kind?: string }) {
  const c = `var(--tangi-${name})`;
  const show = EXAMPLE[name]?.show;
  if (kind === "Accent")
    return (
      <span className="flex items-center gap-2.5">
        <span className="text-on-pick grid size-5 place-items-center rounded-md" style={{ background: c }}>
          <Check size={12} />
        </span>
        <span className="flex h-5 w-9 items-center justify-end rounded-full p-0.5" style={{ background: c }}>
          <span className="bg-app-box size-4 rounded-full" />
        </span>
      </span>
    );
  if (kind === "Text") return <span style={{ color: c }} className="truncate text-sm font-medium">{show || "Aa"}</span>;
  if (kind === "Lines") return <span className="bg-app-box block h-8 w-full rounded-lg" style={{ boxShadow: `0 0 0 1.5px ${c}` }} />;
  if (kind === "States") return <span className="text-ink w-full truncate rounded-lg px-2 py-1 text-xs" style={{ background: c }}>{show || "Row"}</span>;
  if (kind === "Status") return <span className="flex items-center gap-1.5 truncate text-xs" style={{ color: c }}><span className="size-2.5 shrink-0 rounded-full" style={{ background: c }} />{show || "Saved"}</span>;
  return <span className="border-app-line block h-8 w-full rounded-lg border" style={{ background: c }} />;
}

function SwatchAudit({ name }: { name: string }) {
  const [on] = useAudit();
  const f = TOKENS[name];
  return on && f ? <AuditBadge tag={f.tag} title={f.note} /> : null;
}

export function Swatch({ name, kind }: { name: ColorName | string; kind?: string }) {
  const m = meta(name);
  const light = hex(name, "light");
  const dark = hex(name, "dark");
  const w = useWhereUsed(name);
  const [copied, copy] = useCopied();
  const page = kind === "Surfaces" || kind === "Text" ? "bg-app" : "bg-app-box";
  // A tint follows the theme, so it's named by its recipe ("accent 15%") rather than one hex.
  const shown = (theme: "light" | "dark", v: string) => (m?.tint ? `${m.tint.of} ${m.tint[theme]}%` : v.toUpperCase());
  const halves = [
    ["tangi-light", "Light", shown("light", light)],
    ["tangi-dark", "Dark", shown("dark", dark ?? light)],
  ] as const;
  return (
    <>
      <div className={`ds-card${w.places ? " ds-card--open" : ""}`} {...w.openProps}>
        <div className="ds-card__stage grid-cols-2">
          {halves.map(([t, label, v]) => {
            const value = v;
            const done = copied === t;
            return (
              <Tooltip key={t} label={value} style={{ display: "block" }}>
                <button
                  type="button"
                  aria-label={`Copy ${label.toLowerCase()} ${name} ${value}`}
                  onClick={(e) => (e.stopPropagation(), copy(value, t))}
                  className={`${t} ${page} ds-swatch-half group flex h-20 w-full cursor-pointer flex-col justify-between p-2.5 text-left`}
                >
                  <span className="flex w-full items-center justify-between">
                    <span className="text-ink-faint text-tiny">{label}</span>
                    <span className={`text-ink-dull transition-opacity ${done ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"}`}>
                      {done ? <Check size={14} /> : <Copy size={14} />}
                    </span>
                  </span>
                  <span className="flex w-full items-center">
                    <Sample name={name} kind={kind} />
                  </span>
                </button>
              </Tooltip>
            );
          })}
        </div>
        <div className="ds-card__body text-sm">
          <div className="flex items-center gap-2 font-medium">
            {name}
            <SwatchAudit name={name} />
          </div>
          {(EXAMPLE[name]?.where ?? m?.use) && <div className="text-ink-dull mt-1 text-xs">{EXAMPLE[name]?.where ?? m?.use}</div>}
        </div>
      </div>
      {w.dialog}
    </>
  );
}

/** The tokens a component uses, as small swatches. */
export function Tokens({ items }: { items: [string, string][] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5">
      {items.map(([label, t]) => (
        <span key={label + t} className="inline-flex items-center gap-1.5 text-xs" title={meta(t)?.use}>
          {/^[a-z0-9-]+$/.test(t) && <span className="border-app-line size-3.5 rounded border" style={{ background: `var(--tangi-${t})` }} />}
          <span className="text-ink-faint">{label}</span>
          <code className="text-ink-dull">{t}</code>
        </span>
      ))}
    </div>
  );
}

/** The showcase always shows Tangi's own theme; the Interface page previews the others in place. Clears any theme an
 *  older showcase saved on <html>. */
export function applyShowcaseTheme() {
  const r = document.documentElement;
  delete r.dataset.tangiTheme;
  delete r.dataset.tangiGreys;
  localStorage.removeItem("tangi-showcase:colour-theme");
  localStorage.removeItem("tangi-showcase:greys");
}

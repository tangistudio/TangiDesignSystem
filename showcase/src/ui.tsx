import { useState, type ReactNode } from "react";
import { AuditBadge, TOKENS, useAudit } from "./audit";
import { tokens } from "@tangi/design/tokens";
import { Check, Copy } from "@tangi/design/react";
import componentsCss from "../../src/css/components.css?raw";

export function Page({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-5xl px-10 py-10">
      <h1 className="tg-page-title">{title}</h1>
      {intro && <p className="tg-page-subtitle mt-2 max-w-3xl">{intro}</p>}
      <div className="mt-10 space-y-12">{children}</div>
    </article>
  );
}

export function Section({ title, intro, children }: { title?: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section>
      {title && <h2 className="tg-section-title mb-1">{title}</h2>}
      {intro && <p className="text-ink-dull mb-4 max-w-3xl text-sm">{intro}</p>}
      <div className={title || intro ? "mt-4" : ""}>{children}</div>
    </section>
  );
}

export function Code({ children }: { children: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="bg-code-bg group relative rounded-xl">
      <pre className="text-code-ink overflow-x-auto py-3 pr-12 pl-4 font-mono text-xs leading-relaxed">{children}</pre>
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

/** A live example: the preview on the page background, then the code. */
export function Example({ title, note, use, avoid, code, children, pad = true }: { title?: string; note?: ReactNode; use?: string; avoid?: string; code?: string; children: ReactNode; pad?: boolean }) {
  return (
    <div className="border-app-line overflow-hidden rounded-3xl border">
      {(title || note || use || avoid) && (
        <div className="border-app-line border-b px-5 py-3">
          {title && <div className="text-sm font-semibold">{title}</div>}
          {note && <div className="text-ink-dull text-xs">{note}</div>}
          {(use || avoid) && (
            <dl className="mt-1.5 grid grid-cols-[max-content_1fr] gap-x-3 text-xs">
              {use && (
                <>
                  <dt className="text-ink-faint">Use for</dt>
                  <dd className="text-ink-dull">{use}</dd>
                </>
              )}
              {avoid && (
                <>
                  <dt className="text-ink-faint">Not for</dt>
                  <dd className="text-ink-dull">{avoid}</dd>
                </>
              )}
            </dl>
          )}
        </div>
      )}
      <div className={`bg-app ${pad ? "p-6" : ""}`}>{children}</div>
      {code && (
        <div className="border-app-line border-t p-3">
          <Code>{code}</Code>
        </div>
      )}
    </div>
  );
}

/** Light and dark side by side, using subtree theming. */
export function BothThemes({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`grid gap-3 md:grid-cols-2 ${className}`}>
      {(["tangi-light", "tangi-dark"] as const).map((cls) => (
        <div key={cls} className={`${cls} bg-app text-ink border-app-line rounded-3xl border p-5`}>
          <div className="tg-label mb-3">{cls === "tangi-light" ? "Light" : "Dark"}</div>
          {children}
        </div>
      ))}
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
export const meta = (n: string) => (tokens.colorMeta as Record<string, { group: string; kind: string; alias?: string; use: string; hue?: string; step?: string }>)[n];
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

/** Showcase pages and the tg-* classes they show, in sidebar order. Turns usedBy into readable links. */
const USED_IN: [href: string, label: string, classes: string[]][] = [
  ["#/foundations/type", "Type", ["page-title", "page-subtitle", "section-title", "display"]],
  ["#/buttons/buttons", "Buttons", ["button"]],
  ["#/buttons/tiles", "Big choices", ["tile"]],
  ["#/inputs/inputs", "Text fields", ["input", "field", "search", "copy-field", "slider"]],
  ["#/inputs/pickers", "Choices", ["checkbox", "radio", "switch", "segmented", "select", "picker", "picked", "option", "option-check", "tabs"]],
  ["#/inputs/settings", "Settings", ["settings"]],
  ["#/menus/menus", "Menus", ["menu", "popover"]],
  ["#/messages/toasts", "Toasts", ["toast", "toast-gallery"]],
  ["#/messages/notices", "Notices", ["notice", "bubble"]],
  ["#/messages/dialogs", "Dialogs", ["dialog", "confirm"]],
  ["#/messages/tooltip", "Tooltips", ["tip", "keys"]],
  ["#/navigation/navigation", "Sidebar", ["nav-item", "frame", "page-panel"]],
  ["#/content/cards", "Cards", ["card", "panel", "on-box", "on-page"]],
  ["#/content/lists", "Lists", ["row"]],
  ["#/content/chips", "Chips", ["chip", "count", "dot", "level"]],
  ["#/content/board", "Board", ["board", "day"]],
  ["#/progress/progress", "Progress", ["progress", "progress-row", "waveform"]],
  ["#/progress/loading", "Loading", ["skeleton"]],
  ["#/tools/toolbars", "Toolbars", ["toolbar", "statusbar"]],
  ["#/tools/tree", "Tree", ["tree"]],
  ["#/tools/splits", "Split panes", ["split"]],
  ["#/tools/tables", "Tables", ["table", "log", "messages"]],
  ["#/tools/code", "Code", ["code"]],
  ["#/tools/dense", "Dense", ["dense"]],
  ["#/friends/avatars", "Fruit friends", ["avatar"]],
];

function usedIn(classes: string[]) {
  const set = new Set(classes.map((c) => c.replace(/^tg-/, "").replace(/^tk-.*/, "code")));
  return USED_IN.filter(([, , cs]) => cs.some((c) => set.has(c)));
}

function useCopied() {
  const [copied, setCopied] = useState<string>();
  const copy = (text: string) => {
    void navigator.clipboard?.writeText(text);
    setCopied(text);
    window.setTimeout(() => setCopied((c) => (c === text ? undefined : c)), 1200);
  };
  return [copied, copy] as const;
}

/** One real place each colour is used, shown as a tiny example and named under it. */
const EXAMPLE: Record<string, { show: string; where: string }> = {
  ink: { show: "Settings", where: "Titles, labels and anything people read first." },
  "ink-dull": { show: "A short hint", where: "The line under a title, hints, descriptions." },
  "ink-faint": { show: "2 min ago", where: "Times, counts and small labels." },
  app: { show: "", where: "The page behind everything, and the menu beside it." },
  "app-box": { show: "", where: "Cards, settings groups, menus and dialogs." },
  "app-dark-box": { show: "", where: "Slider tracks, the progress bar's track." },
  scrim: { show: "", where: "Dims the window behind a confirm dialog." },
  "app-hover": { show: "Rename", where: "Hover on a button or a menu row." },
  "app-selected": { show: "Speak", where: "The current page in the menu." },
  "app-active": { show: "Make clip", where: "While a button is pressed." },
  "row-hover": { show: "Serena", where: "Hover on a row you can pick, like a voice." },
  "row-selected": { show: "Pear", where: "The picked row, with a tick." },
  "app-line": { show: "", where: "The edge of cards and inputs, lines between rows." },
  "outline-line": { show: "", where: "The ring around outline buttons." },
  "app-divider": { show: "", where: "Stronger lines: scrollbars, slider handles." },
  "status-success": { show: "Saved", where: "Done: the tick in a success toast." },
  "status-warning": { show: "Getting ready", where: "Careful: a heads-up toast or notice." },
  "status-error": { show: "Couldn't save", where: "A problem, and Delete buttons." },
  "status-info": { show: "New version", where: "Information." },
};

/** What a colour looks like in use, drawn once in each theme. */
function Sample({ name, kind }: { name: string; kind?: string }) {
  const c = `var(--tangi-${name})`;
  const show = EXAMPLE[name]?.show;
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
  const users = [...(usedBy[name] ?? []), ...colorNames.filter((a) => meta(a)?.alias === name).flatMap((a) => usedBy[a] ?? [])];
  const pages = usedIn(users);
  const [allPages, setAllPages] = useState(false);
  const shown = allPages ? pages : pages.slice(0, 2);
  const [copied, copy] = useCopied();
  const page = kind === "Surfaces" || kind === "Text" ? "bg-app" : "bg-app-box";
  const hexButton = (v: string) => (
    <button type="button" className="ds-copy" onClick={() => copy(v.toUpperCase())}>
      {copied === v.toUpperCase() ? "Copied" : v.toUpperCase()}
    </button>
  );
  return (
    <div className="ds-card">
      <div className="ds-card__stage grid-cols-2 cursor-pointer" onClick={() => copy(name)}>
        {(["tangi-light", "tangi-dark"] as const).map((t) => (
          <div key={t} className={`${t} ${page} flex h-20 flex-col justify-between p-2.5`}>
            <span className="text-ink-faint text-tiny">{t === "tangi-light" ? "Light" : "Dark"}</span>
            <div className="flex items-center">
              <Sample name={name} kind={kind} />
            </div>
          </div>
        ))}
      </div>
      <div className="ds-card__body text-sm">
        <div className="flex items-center gap-2 font-medium">
          <button type="button" className="ds-copy ds-copy--name" onClick={() => copy(name)}>
            {copied === name ? "Copied" : name}
          </button>
          <SwatchAudit name={name} />
        </div>
        <div className="text-ink-faint font-mono text-tiny">
          {light && hexButton(light)}
          {dark && dark !== light && <> · {hexButton(dark)}</>}
        </div>
        {(EXAMPLE[name]?.where ?? m?.use) && <div className="text-ink-dull mt-1 text-xs">{EXAMPLE[name]?.where ?? m?.use}</div>}
        {pages.length > 0 && (
          <div className="text-ink-faint mt-1 text-xs">
            Used in{" "}
            {shown.map(([href, label], i) => (
              <span key={href}>
                {i > 0 && ", "}
                <a href={href} className="ds-used-link">{label}</a>
              </span>
            ))}
            {pages.length > shown.length && (
              <>
                {" "}
                <button type="button" className="ds-copy" onClick={() => setAllPages(true)}>+{pages.length - shown.length} more</button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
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

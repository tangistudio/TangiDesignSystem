import { useState, type ReactNode } from "react";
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
    <div className="bg-app-dark-box group relative rounded-xl">
      <pre className="text-ink-dull overflow-x-auto py-3 pr-12 pl-4 font-mono text-xs leading-relaxed">{children}</pre>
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
        <div key={cls} className={`${cls} bg-app text-ink rounded-3xl p-5`}>
          <div className="tg-label mb-3">{cls === "tangi-light" ? "Light · Apricot" : "Dark · Mocha"}</div>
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

/** A colour: name and value. What it's for and which components use it show on hover. */
export function Swatch({ name }: { name: ColorName | string }) {
  const m = meta(name);
  const light = hex(name, "light");
  const dark = hex(name, "dark");
  const users = [...(usedBy[name] ?? []), ...colorNames.filter((a) => meta(a)?.alias === name).flatMap((a) => usedBy[a] ?? [])];
  const tip = [m?.use, users.length ? `Used by ${[...new Set(users)].join(", ")}` : ""].filter(Boolean).join("\n");
  return (
    <div className="border-app-line bg-app-box flex items-center gap-3 rounded-2xl border p-2.5" title={tip}>
      <span className="border-app-line flex size-10 shrink-0 overflow-hidden rounded-xl border">
        <span className="tangi-light flex-1" style={{ background: `var(--tangi-${name})` }} />
        <span className="tangi-dark flex-1" style={{ background: `var(--tangi-${name})` }} />
      </span>
      <div className="min-w-0 text-sm">
        <div className="truncate font-medium">{name}</div>
        <div className="text-ink-faint font-mono text-tiny">
          {light?.toUpperCase()}
          {dark && dark !== light && <> · {dark.toUpperCase()}</>}
        </div>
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

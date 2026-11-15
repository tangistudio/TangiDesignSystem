import { Fragment, type ReactNode } from "react";
import {
  Button,
  ButtonGroup,
  Chip,
  CodeBlock,
  CopyField,
  LevelTag,
  Notice,
  OptionCheck,
  Picker,
  RadioGroup,
  Slider,
  Spinner,
  Switch,
  Toast,
  WaveDots,
} from "@tangi/design/react";
import { tokens } from "@tangi/design/tokens";
import changelog from "../../../CHANGELOG.md?raw";

type Version = { name: string; date?: string; changes: { title: string; text: string; migration: boolean }[] };

/** Reads CHANGELOG.md: one entry per "## version · date", one change per top-level "- " bullet. */
function parse(md: string): Version[] {
  const out: Version[] = [];
  let cur: Version | null = null;
  for (const line of md.split("\n")) {
    const h = /^## (.+?)(?: · (.+))?$/.exec(line);
    if (h) {
      cur = { name: h[1].trim(), date: h[2]?.trim(), changes: [] };
      out.push(cur);
      continue;
    }
    const b = /^- (.+)$/.exec(line);
    if (cur && b) {
      const raw = b[1];
      const m = /^\*\*(.+?)\*\*:?\s*(.*)$/.exec(raw);
      const title = m ? m[1].replace(/[.:]$/, "") : raw.split(/(?<=\.)\s/)[0];
      const rest = m ? m[2] : raw.slice(title.length).trim();
      cur.changes.push({ title, text: rest.split(/(?<=[.!?])\s/)[0] ?? "", migration: /^migration/i.test(title) });
    }
  }
  return out.filter((v) => v.changes.length);
}

// ---------- Live previews, by component name ----------

const menu = (
  <div className="tg-popover tg-menu" style={{ width: 160, position: "static" }}>
    <span className="tg-menu__item">Rename</span>
    <span className="tg-menu__item" data-open="">
      Move to ›
    </span>
    <span className="tg-menu__item" data-danger="">
      Delete
    </span>
  </div>
);
const tabs = (
  <div className="tg-tabs" data-variant="line" style={{ width: 200 }}>
    <div className="tg-tabs__bar">
      <div className="tg-tabs__list">
        <span className="tg-tabs__tab" style={{ color: "var(--tangi-ink)", boxShadow: "inset 0 -2px 0 var(--tangi-accent)" }}>
          Log
        </span>
        <span className="tg-tabs__tab">Network</span>
      </div>
    </div>
  </div>
);
const settingsRow = (
  <div className="bg-app-box flex w-56 items-center gap-3 rounded-2xl px-4 py-3">
    <div className="flex-1 text-sm font-medium">Ready sound</div>
    <Switch defaultChecked readOnly />
  </div>
);
const log = (
  <div className="bg-app-box w-52 overflow-hidden rounded-xl font-mono text-[10px]">
    <div className="text-ink-dull flex items-center gap-2 px-3 py-1.5">
      <LevelTag level="info" /> strategy active
    </div>
    <div className="text-ink-dull flex items-center gap-2 px-3 py-1.5">
      <LevelTag level="error" /> unexpected token
    </div>
  </div>
);
const tree = (
  <div className="bg-sidebar w-44 rounded-xl p-2 text-[12px]">
    <div className="text-ink font-semibold">⌄ Tangi Tweak</div>
    <div className="bg-row-selected mt-1 rounded-md px-3 py-0.5">replace.ts</div>
    <div className="px-3 py-0.5">cors.ts</div>
  </div>
);

type Peek = { to: string; preview: ReactNode };
const P: Record<string, Peek> = {
  Notice: { to: "#/little/little", preview: <Notice>The voice engine is off.</Notice> },
  CopyField: { to: "#/little/little", preview: <div style={{ width: 220 }}><CopyField value="~/Library/Tangi Voice" /></div> },
  Slider: { to: "#/little/little", preview: <div style={{ width: 180 }}><Slider value={40} readOnly /></div> },
  WaveDots: { to: "#/little/little", preview: <span className="text-ink-dull">Making your voice<WaveDots /></span> },
  Menu: { to: "#/overlays/menus", preview: menu },
  ContextMenu: { to: "#/overlays/menus", preview: menu },
  MenuItem: { to: "#/overlays/menus", preview: menu },
  MenuSub: { to: "#/overlays/menus", preview: menu },
  Popover: {
    to: "#/overlays/menus",
    preview: (
      <div className="tg-popover tg-popover--card" style={{ position: "static", width: 180 }}>
        <div className="font-semibold">Speed</div>
        <div className="text-ink-dull text-sm">How fast the voice reads.</div>
      </div>
    ),
  },
  SettingsGroup: { to: "#/forms/settings", preview: settingsRow },
  SettingsRow: { to: "#/forms/settings", preview: settingsRow },
  Tabs: { to: "#/forms/tabs", preview: tabs },
  RadioGroup: {
    to: "#/forms/tabs",
    preview: (
      <RadioGroup
        label="Quality"
        value="best"
        onChange={() => {}}
        options={[
          { value: "faster", label: "Faster" },
          { value: "best", label: "Best" },
        ]}
      />
    ),
  },
  GrowTextarea: { to: "#/forms/tabs", preview: <div className="tg-input" style={{ width: 200, height: 56 }}>Hi! It's me.</div> },
  Spinner: { to: "#/content/loading", preview: <span className="flex items-center gap-2 text-sm"><Spinner /> Saving…</span> },
  Skeleton: { to: "#/content/loading", preview: <span className="flex w-44 flex-col gap-2"><span className="tg-skeleton" style={{ height: 12 }} /><span className="tg-skeleton" style={{ height: 12, width: "70%" }} /></span> },
  ToastGallery: { to: "#/overlays/toasts", preview: <Toast kind="success">Saved</Toast> },
  Toast: { to: "#/overlays/toasts", preview: <Toast kind="success">Freed 4.5 GB</Toast> },
  Toaster: { to: "#/overlays/toasts", preview: <Toast kind="success">Freed 4.5 GB</Toast> },
  Toolbar: {
    to: "#/tools/toolbars",
    preview: (
      <div className="tg-dense bg-app-box flex w-56 items-center gap-2 rounded-xl px-3 py-2 text-[12px]">
        <span className="text-ink-dull">saved ✓</span>
        <span className="flex-1" />
        <Button size="sm" variant="primary">Save</Button>
      </div>
    ),
  },
  StatusBar: { to: "#/tools/toolbars", preview: <div className="tg-statusbar w-52 rounded-lg"><span className="tg-statusbar__item">⚠ 1</span><span className="tg-statusbar__item">TypeScript</span></div> },
  Tree: { to: "#/tools/tree", preview: tree },
  Split: { to: "#/tools/splits", preview: <div className="flex h-16 w-48 overflow-hidden rounded-xl"><div className="bg-sidebar w-16" /><div className="bg-accent w-px" /><div className="bg-app-box flex-1" /></div> },
  Table: { to: "#/tools/tables", preview: log },
  LogList: { to: "#/tools/tables", preview: log },
  LevelTag: { to: "#/tools/tables", preview: <span className="flex gap-1"><LevelTag level="info" /><LevelTag level="warn" /><LevelTag level="error" /></span> },
  FilterBar: { to: "#/tools/tables", preview: log },
  CodeBlock: { to: "#/tools/code", preview: <div style={{ width: 220 }}><CodeBlock code={'const voice = "Pear";'} /></div> },
  Picker: { to: "#/forms/pickers", preview: <Picker label="Mic" value="a" onChange={() => {}} options={[{ value: "a", label: "System default" }]} /> },
  OptionCheck: { to: "#/forms/inputs", preview: <div style={{ width: 240 }}><OptionCheck checked onChange={() => {}} title="Also remove models" /></div> },
  ButtonGroup: { to: "#/actions/buttons", preview: <ButtonGroup><Button variant="outline">Day</Button><Button variant="outline">Week</Button></ButtonGroup> },
  primary: { to: "#/actions/buttons", preview: <Button variant="primary">Make clip</Button> },
  danger: { to: "#/actions/buttons", preview: <Button variant="danger">Delete</Button> },
  "danger-solid": { to: "#/actions/buttons", preview: <Button variant="danger-solid">Delete</Button> },
  outline: { to: "#/actions/buttons", preview: <Button variant="outline">Outline</Button> },
  link: { to: "#/actions/buttons", preview: <Button variant="link">Link</Button> },
  "heads-up": { to: "#/overlays/toasts", preview: <Toast kind="heads-up">Your mic is quiet.</Toast> },
};

const COLORS = (tokens as unknown as { color: { light: Record<string, string> } }).color.light;

/** A component name you can hover for a live preview and click to open. */
function Peekable({ name, peek }: { name: string; peek: Peek }) {
  return (
    <a href={peek.to} className="ds-peek no-underline">
      <code className="ds-code ds-code--link">{name}</code>
      <span className="ds-peek__card" aria-hidden="true" inert>
        {peek.preview}
      </span>
    </a>
  );
}

const Swatch = ({ color }: { color: string }) => <span className="ds-swatch" style={{ background: color }} />;

/** Inline `code`, **bold** and #hex from the changelog, made visual: component names peek, colours show a swatch. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`|\*\*[^*]+\*\*|#[0-9A-Fa-f]{6}\b)/).map((p, i) => {
        if (p.startsWith("`")) {
          const name = p.slice(1, -1);
          if (P[name]) return <Peekable key={i} name={name} peek={P[name]} />;
          const color = COLORS[name];
          return (
            <code key={i} className="ds-code">
              {color && <Swatch color={`var(--tangi-${name})`} />}
              {name}
            </code>
          );
        }
        if (p.startsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
        if (/^#[0-9A-Fa-f]{6}$/.test(p))
          return (
            <span key={i} className="whitespace-nowrap">
              <Swatch color={p} />
              {p}
            </span>
          );
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

/** Components each version added: shown as big live tiles at the top of the version. */
const ADDED: Record<string, string[]> = {
  Unreleased: ["Menu", "Tabs", "SettingsRow", "RadioGroup", "Spinner", "Skeleton", "Popover", "Tree", "Toolbar", "LogList", "CodeBlock", "primary"],
  "0.18.0": ["Notice", "CopyField", "Slider", "WaveDots", "heads-up", "danger"],
  "0.15.0": ["ButtonGroup", "outline", "link"],
  "0.14.0": ["Toast"],
  "0.12.0": ["OptionCheck"],
  "0.11.0": ["Picker"],
};
const LABEL: Record<string, string> = {
  SettingsRow: "Settings row",
  RadioGroup: "Radio group",
  CopyField: "Copy field",
  WaveDots: "Waiting dots",
  LogList: "Log",
  CodeBlock: "Code",
  ButtonGroup: "Button group",
  OptionCheck: "Option check",
  primary: "Ink main button",
  danger: "Soft red",
  outline: "Outline button",
  link: "Link button",
  "heads-up": "Heads-up toast",
};

export function Changes() {
  const versions = parse(changelog);
  return (
    <article className="mx-auto max-w-4xl px-8 py-12">
      <h1 className="tg-page-title">Changes</h1>
      <p className="tg-page-subtitle mt-2">Every version: what it added, what changed. Hover a name to see it.</p>
      <div className="mt-10 space-y-6">
        {versions.map((v) => (
          <section key={v.name} className="bg-app-box rounded-card p-6">
            <header className="flex items-baseline gap-3">
              <h2 className="text-xl font-bold">{v.name === "Unreleased" ? "Coming next" : `v${v.name}`}</h2>
              {v.name === "Unreleased" ? <Chip variant="accent">Not released yet</Chip> : v.date && <span className="text-ink-faint text-[15px]">{v.date}</span>}
            </header>
            {ADDED[v.name] && (
              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {ADDED[v.name].map((n) => (
                  <a key={n} href={P[n].to} className="ds-added no-underline" title={`Open ${LABEL[n] ?? n}`}>
                    <div className="ds-added__stage" aria-hidden="true" inert>
                      <div className="ds-added__scale">{P[n].preview}</div>
                    </div>
                    <div className="ds-added__name">{LABEL[n] ?? n}</div>
                  </a>
                ))}
              </div>
            )}
            <ul className="ds-changes">
              {v.changes.map((c, i) => (
                <li key={i} data-migration={c.migration || undefined}>
                  <span className="ds-changes__title">
                    <Inline text={c.title} />
                  </span>
                  {c.text && (
                    <span className="text-ink-dull">
                      {" "}
                      <Inline text={c.text} />
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}

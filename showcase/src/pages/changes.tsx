import { Fragment, type ReactNode } from "react";
import { Button, ButtonGroup, Chip, CopyField, Notice, OptionCheck, Picker, Slider, Spinner, Toast } from "@tangi/design/react";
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

/** Inline `code` and **bold** from the changelog, without a markdown library. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((p, i) =>
        p.startsWith("`") ? (
          <code key={i} className="ds-code">
            {p.slice(1, -1)}
          </code>
        ) : p.startsWith("**") ? (
          <strong key={i}>{p.slice(2, -2)}</strong>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

type Added = { name: string; to: string; preview: ReactNode };
/** Components each version added, with a small live preview. */
const ADDED: Record<string, Added[]> = {
  Unreleased: [
    {
      name: "Menu",
      to: "#/overlays/menus",
      preview: (
        <div className="tg-popover tg-menu" style={{ width: 160, position: "static" }}>
          <span className="tg-menu__item">Rename</span>
          <span className="tg-menu__item" data-open="">
            Move to ›
          </span>
          <span className="tg-menu__item" data-danger="">
            Delete
          </span>
        </div>
      ),
    },
    {
      name: "Tabs",
      to: "#/forms/tabs",
      preview: (
        <div className="tg-tabs" data-variant="line" style={{ width: 220 }}>
          <div className="tg-tabs__bar">
            <div className="tg-tabs__list">
              <span className="tg-tabs__tab" aria-selected="true" style={{ color: "var(--tangi-ink)", boxShadow: "inset 0 -2px 0 var(--tangi-accent)" }}>
                Log
              </span>
              <span className="tg-tabs__tab">Network</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      name: "Settings row",
      to: "#/forms/settings",
      preview: (
        <div className="bg-app-box flex w-56 items-center gap-3 rounded-2xl px-4 py-3">
          <div className="flex-1 text-sm font-medium">Ready sound</div>
          <input type="checkbox" role="switch" className="tg-switch" defaultChecked readOnly />
        </div>
      ),
    },
    {
      name: "Spinner & skeleton",
      to: "#/content/loading",
      preview: (
        <div className="flex items-center gap-3">
          <Spinner />
          <span className="tg-skeleton" style={{ width: 120, height: 12 }} />
        </div>
      ),
    },
    {
      name: "Tools",
      to: "#/tools/workbench",
      preview: (
        <div className="bg-app-box w-48 overflow-hidden rounded-xl font-mono text-[10px]">
          <div className="text-ink-dull px-3 py-1.5">
            <span className="text-blue-ink">Info</span> strategy active
          </div>
          <div className="text-ink-dull px-3 py-1.5">
            <span className="text-red-ink">Error</span> unexpected token
          </div>
        </div>
      ),
    },
  ],
  "0.18.0": [
    { name: "Notice", to: "#/little/little", preview: <Notice>The voice engine is off.</Notice> },
    { name: "Copy field", to: "#/little/little", preview: <div style={{ width: 220 }}><CopyField value="~/Library/Tangi Voice" /></div> },
    { name: "Slider", to: "#/little/little", preview: <div style={{ width: 180 }}><Slider value={40} readOnly /></div> },
    { name: "Heads-up toast", to: "#/overlays/toasts", preview: <Toast kind="heads-up">Your mic is quiet.</Toast> },
  ],
  "0.15.0": [
    {
      name: "Button group",
      to: "#/actions/buttons",
      preview: (
        <ButtonGroup>
          <Button variant="outline">Day</Button>
          <Button variant="outline">Week</Button>
        </ButtonGroup>
      ),
    },
  ],
  "0.14.0": [{ name: "Toast", to: "#/overlays/toasts", preview: <Toast kind="success">Freed 4.5 GB</Toast> }],
  "0.12.0": [{ name: "Option check", to: "#/forms/inputs", preview: <div style={{ width: 240 }}><OptionCheck checked onChange={() => {}} title="Also remove models" /></div> }],
  "0.11.0": [{ name: "Picker", to: "#/forms/pickers", preview: <Picker label="Mic" value="a" onChange={() => {}} options={[{ value: "a", label: "System default" }]} /> }],
};

export function Changes() {
  const versions = parse(changelog);
  return (
    <article className="mx-auto max-w-4xl px-8 py-12">
      <h1 className="tg-page-title">Changes</h1>
      <p className="tg-page-subtitle mt-2">Every version, what it added and what changed.</p>
      <div className="mt-10 space-y-6">
        {versions.map((v) => (
          <section key={v.name} className="bg-app-box rounded-card p-6">
            <header className="flex items-baseline gap-3">
              <h2 className="text-xl font-bold">{v.name === "Unreleased" ? "Coming next" : `v${v.name}`}</h2>
              {v.name === "Unreleased" ? <Chip variant="accent">Not released yet</Chip> : v.date && <span className="text-ink-faint text-sm">{v.date}</span>}
            </header>
            {ADDED[v.name] && (
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {ADDED[v.name].map((a) => (
                  <a key={a.name} href={a.to} className="ds-added no-underline">
                    <div className="ds-added__stage" aria-hidden="true" inert>
                      <div className="ds-added__scale">{a.preview}</div>
                    </div>
                    <div className="flex items-baseline gap-2 px-1 pt-2">
                      <span className="text-ink text-sm font-semibold">{a.name}</span>
                      <span className="text-accent ml-auto text-sm">Take a look →</span>
                    </div>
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

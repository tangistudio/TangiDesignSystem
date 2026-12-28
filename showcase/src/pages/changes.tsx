import { Fragment, type ReactNode } from "react";
import {
  Button,
  ButtonGroup,
  Chip,
  CodeBlock,
  CopyField,
  OptionCheck,
  Picker,
  Slider,
  Switch,
  Toast,
  WaveDots,
} from "@tangi/design/react";
import changelog from "../../../CHANGELOG.md?raw";
import { parseChangelogSummaries } from "../changelog-summaries";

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
const settingsRow = (
  <div className="bg-app-box flex w-56 items-center gap-3 rounded-2xl px-4 py-3">
    <div className="flex-1 text-sm font-medium">Ready sound</div>
    <Switch defaultChecked readOnly />
  </div>
);
type Peek = { to: string; preview: ReactNode };
const P = {
  CopyField: { to: "#/inputs/inputs", preview: <div style={{ width: 200 }}><CopyField value="~/Tangi Voice" /></div> },
  Slider: { to: "#/inputs/pickers", preview: <div style={{ width: 180 }}><Slider value={40} readOnly /></div> },
  WaveDots: { to: "#/progress/progress", preview: <span className="text-ink-dull">Making your voice<WaveDots /></span> },
  Menu: { to: "#/menus/menus", preview: menu },
  Popover: {
    to: "#/menus/menus",
    preview: (
      <div className="tg-popover tg-popover--card" style={{ position: "static", width: 180 }}>
        <div className="font-semibold">Speed</div>
        <div className="text-ink-dull text-sm">How fast the voice reads.</div>
      </div>
    ),
  },
  SettingsRow: { to: "#/content/lists", preview: settingsRow },
  Toast: { to: "#/messages/toasts", preview: <Toast kind="success">Freed 4.5 GB</Toast> },
  CodeBlock: { to: "#/tools/code", preview: <div style={{ width: 220 }}><CodeBlock code={'const voice = "Pear";'} /></div> },
  Picker: { to: "#/inputs/pickers", preview: <Picker label="Mic" value="a" onChange={() => {}} options={[{ value: "a", label: "System default" }]} /> },
  OptionCheck: { to: "#/inputs/pickers", preview: <div style={{ width: 200 }}><OptionCheck checked onChange={() => {}} title="Remove models" /></div> },
  ButtonGroup: { to: "#/buttons/buttons", preview: <ButtonGroup><Button variant="outline">Day</Button><Button variant="outline">Week</Button></ButtonGroup> },
  primary: { to: "#/buttons/buttons", preview: <Button variant="primary">Make clip</Button> },
  danger: { to: "#/buttons/buttons", preview: <Button variant="danger">Delete</Button> },
  outline: { to: "#/buttons/buttons", preview: <Button variant="outline">Outline</Button> },
  link: { to: "#/buttons/buttons", preview: <Button variant="link">Link</Button> },
  "heads-up": { to: "#/messages/toasts", preview: <Toast kind="heads-up">Your mic is quiet.</Toast> },
} satisfies Record<string, Peek>;

/** Unknown or removed preview names should never prevent the changelog itself from rendering. */
function getPeek(name: string): Peek | undefined {
  return Object.hasOwn(P, name) ? P[name as keyof typeof P] : undefined;
}

/** Inline `code` inside plain summary bullets. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith("`") ? (
          <code key={i} className="ds-code">
            {part.slice(1, -1)}
          </code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/** Key components each version published, shown as live preview tiles. */
const ADDED: Record<string, (keyof typeof P)[]> = {
  "0.19.0": ["Menu", "SettingsRow", "Popover", "CodeBlock", "primary"],
  "0.18.0": ["CopyField", "Slider", "WaveDots", "heads-up", "danger"],
  "0.15.0": ["ButtonGroup", "outline", "link"],
  "0.14.0": ["Toast"],
  "0.12.0": ["OptionCheck"],
  "0.11.0": ["Picker"],
};
const LABEL: Record<string, string> = {
  SettingsRow: "Settings row",
  CopyField: "Copy field",
  WaveDots: "Waiting dots",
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
  const versions = parseChangelogSummaries(changelog);
  return (
    <article className="mx-auto max-w-4xl px-8 py-12">
      <h1 className="tg-page-title">Changelog</h1>
      <div className="mt-10 space-y-6">
        {versions.map((v) => (
          <section key={v.name} className="bg-app-box rounded-card p-6">
            <header className="flex flex-wrap items-baseline gap-3">
              <h2 className="text-xl font-bold">{v.name === "Unreleased" ? "Next release" : `v${v.name}`}</h2>
              {v.name === "Unreleased" ? <Chip variant="accent">Not published to apps yet</Chip> : v.date && <span className="text-ink-faint text-sm">{v.date}</span>}
            </header>
            {ADDED[v.name] && (
              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {ADDED[v.name].map((n) => {
                  const peek = getPeek(n);
                  if (!peek) return null;
                  return (
                    <a key={n} href={peek.to} className="ds-added no-underline" title={`Open ${LABEL[n] ?? n}`}>
                      <div className="ds-added__stage" aria-hidden="true" inert>
                        <div className="ds-added__scale">{peek.preview}</div>
                      </div>
                      <div className="ds-added__name">{LABEL[n] ?? n}</div>
                    </a>
                  );
                })}
              </div>
            )}
            <ul className="ds-changes">
              {v.points.map((point, i) => (
                <li key={i} className="text-ink-dull">
                  <Inline text={point} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}

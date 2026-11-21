import { useEffect, useState, type ReactNode } from "react";
import {
  APPS,
  Button,
  Count,
  Dialog,
  Input,
  Keys,
  keyLabel,
  LtrPill,
  PausePill,
  SHARED_SHORTCUTS,
  SHORTCUTS,
  ScriptText,
  Segmented,
  Table,
  TOASTS,
  Toast,
  Tooltip,
  persianFontFace,
  scriptProps,
  toast,
  type CatalogShortcut,
  type CatalogToast,
  type SharedShortcut,
  type TangiApp,
} from "@tangi/design/react";
import { ArrowTurnBackwardIcon, CommandIcon, Icon, OptionIcon } from "@tangi/design/icons";
import { Example, Page, Section } from "../ui";

type Pick = TangiApp | "all";
const short = (app: TangiApp) => app.replace(/^Tangi /, "");

const groupBy = <T,>(rows: T[], key: (r: T) => string) =>
  rows.reduce<[string, T[]][]>((out, r) => {
    const k = key(r);
    const g = out.find(([n]) => n === k);
    if (g) g[1].push(r);
    else out.push([k, [r]]);
    return out;
  }, []);

const actionOf = (t: CatalogToast) => (t.action ? { label: t.action, onClick: () => {} } : undefined);
const fire = (t: CatalogToast) => toast(t.words, { kind: t.kind, action: actionOf(t) });

/* ---------- Toasts across apps ---------- */

export function ToastsAcrossApps() {
  const [app, setApp] = useState<Pick>("all");
  const rows = TOASTS.filter((t) => app === "all" || t.app === app);
  const empty = APPS.filter((a) => app === a && !TOASTS.some((t) => t.app === a));
  return (
    <Page title="Toasts across apps" intro="Every toast every Tangi app shows, drawn with the system Toast. Pick an app to see only its toasts.">
      <Segmented
        label="App"
        value={app}
        onChange={setApp}
        options={[
          { value: "all", label: `All · ${TOASTS.length}` },
          ...APPS.map((a) => ({ value: a, label: `${short(a)} · ${TOASTS.filter((t) => t.app === a).length}` })),
        ]}
      />
      {empty.length > 0 && <p className="text-ink-dull text-sm">No toasts listed for {empty[0]} yet.</p>}
      {groupBy(rows, (t) => (app === "all" ? `${t.app} · ${t.group}` : t.group)).map(([group, list]) => (
        <Section key={group} title={group}>
          <div className="bg-app border-app-line divide-app-line divide-y rounded-3xl border">
            {list.map((t) => (
              <div key={t.app + t.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <Toast kind={t.kind} action={actionOf(t)} onClose={t.kind === "error" ? () => {} : undefined}>
                    {t.words}
                  </Toast>
                  <div className="text-ink-faint mt-2 text-xs">
                    {t.where} · <code>{t.id}</code>
                  </div>
                </div>
                <Button size="sm" variant="secondary" onClick={() => fire(t)}>
                  Show
                </Button>
              </div>
            ))}
          </div>
        </Section>
      ))}
    </Page>
  );
}

/* ---------- Shortcuts ---------- */

const shortcutColumns = [
  { key: "combo", label: "Keys", width: 140, render: (s: CatalogShortcut) => <Keys combo={s.combo} /> },
  { key: "action", label: "What it does", render: (s: CatalogShortcut) => s.action },
  { key: "where", label: "Where", width: 200, render: (s: CatalogShortcut) => (s.scope === "global" ? "Anywhere" : s.where) },
  { key: "note", label: "Note", wrap: true, render: (s: CatalogShortcut) => <span className="text-ink-dull">{s.note}</span> },
];

/** Each app's tone from the Tangi palette, for its little mark. */
const APP_TONE: Record<TangiApp, string> = { "Tangi Voice": "orange", "Tangi Tweak": "blue", "Tangi Downloader": "green", "Moosh Planner": "purple" };

/** A small round mark with the app's first letter, in its tone. Hover shows the name. */
function AppMark({ app }: { app: TangiApp }) {
  const tone = APP_TONE[app];
  return (
    <Tooltip label={app}>
      <span
        className="inline-grid size-6 place-items-center rounded-full text-tiny font-semibold"
        style={{ background: `var(--tangi-${tone}-faint)`, color: `var(--tangi-${tone}-ink)` }}
      >
        {short(app)[0]}
      </span>
    </Tooltip>
  );
}

/** Test (Nov 21): ⌘ ⌥ ↵ drawn as our round icons instead of font letters. Showcase only until picked. */
const KEY_ICONS: Record<string, typeof CommandIcon> = { "⌘": CommandIcon, "⌥": OptionIcon, "↵": ArrowTurnBackwardIcon };
function IconKeys({ combo, plain }: { combo: string; plain?: boolean }) {
  const parts = [...keyLabel(combo)].reduce<string[]>((out, ch) => {
    if (KEY_ICONS[ch] || !out.length || KEY_ICONS[out[out.length - 1]]) out.push(ch);
    else out[out.length - 1] += ch;
    return out;
  }, []);
  return (
    <kbd className={plain ? undefined : "tg-keys"} style={{ display: "inline-flex", alignItems: "center", gap: 2, ...(plain ? { opacity: 0.6, fontSize: "var(--tangi-text-xs)" } : {}) }}>
      {parts.map((p, i) => (KEY_ICONS[p] ? <Icon key={i} icon={KEY_ICONS[p]} size={plain ? 13 : 12} strokeWidth={2} /> : <span key={i}>{p}</span>))}
    </kbd>
  );
}
const KEYS_STYLE = "tangi-showcase:keys-style";
type KeysStyle = "font" | "icons";
const TEST_COMBOS = ["mod+k", "mod+enter", "mod+shift+n", "escape", "alt+space"];
function KeysTest() {
  const row = (title: string, k: (c: string) => ReactNode, inside: ReactNode) => (
    <div className="grid gap-2">
      <div className="text-ink-dull text-xs font-semibold">{title}</div>
      <div className="flex flex-wrap items-center gap-2">{TEST_COMBOS.map((c) => <span key={c}>{k(c)}</span>)}</div>
      <div className="flex flex-wrap items-center gap-2">{inside}</div>
    </div>
  );
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {row(
        "Now: letters from the font",
        (c) => <Keys combo={c} />,
        <>
          <Button variant="primary">Accept <Keys combo="mod+enter" /></Button>
          <Button>Settings <Keys combo="mod+," /></Button>
        </>,
      )}
      {row(
        "⌘ ⌥ ↵ as our round icons",
        (c) => <IconKeys combo={c} />,
        <>
          <Button variant="primary">Accept <IconKeys combo="mod+enter" /></Button>
          <Button>Settings <IconKeys combo="mod+," /></Button>
        </>,
      )}
    </div>
  );
}

/** The apps listed on the Shortcuts page, in order. Moosh Planner is left out for now. */
const SHORTCUT_APPS: TangiApp[] = ["Tangi Voice", "Tangi Tweak", "Tangi Downloader"];

export function ShortcutsPage() {
  const [open, setOpen] = useState<SharedShortcut | null>(null);
  const usedBy = (combo: string) => SHORTCUTS.filter((s) => s.combo === combo);
  const apps = (combo: string) => [...new Set(usedBy(combo).map((s) => short(s.app)))];
  const [keysStyle, setKeysStyle] = useState<KeysStyle>(() => (localStorage.getItem(KEYS_STYLE) as KeysStyle) || "font");
  useEffect(() => localStorage.setItem(KEYS_STYLE, keysStyle), [keysStyle]);
  const K = ({ combo }: { combo: string }) => (keysStyle === "icons" ? <IconKeys combo={combo} /> : <Keys combo={combo} />);
  const appColumns = shortcutColumns.map((c) => (c.key === "combo" ? { ...c, render: (x: CatalogShortcut) => <K combo={x.combo} /> } : c));
  const sharedColumns = [
    { key: "combo", label: "Keys", width: 140, render: (s: SharedShortcut) => <K combo={s.combo} /> },
    { key: "action", label: "What it does", wrap: true, render: (s: SharedShortcut) => s.action },
    { key: "note", label: "Note", wrap: true, render: (s: SharedShortcut) => <span className="text-ink-dull">{s.note}</span> },
    {
      key: "used",
      label: "Used in",
      width: 160,
      render: (s: SharedShortcut) =>
        apps(s.combo).length ? (
          <button type="button" className="flex cursor-pointer gap-1" onClick={() => setOpen(s)} aria-label={`Used in ${apps(s.combo).join(", ")}`}>
            {[...new Set(usedBy(s.combo).map((x) => x.app))].map((a) => (
              <AppMark key={a} app={a} />
            ))}
          </button>
        ) : (
          <span className="text-ink-faint">Not used yet</span>
        ),
    },
  ];
  const whereColumns = [
    { key: "app", label: "App", width: 180, render: (s: CatalogShortcut) => (<span className="flex items-center gap-2"><AppMark app={s.app} />{s.app}</span>) },
    { key: "where", label: "Where", width: 200, render: (s: CatalogShortcut) => (s.scope === "global" ? "Anywhere" : s.where) },
    { key: "action", label: "What it does", render: (s: CatalogShortcut) => s.action },
  ];
  return (
    <Page title="Shortcuts">
      <Section
        title="Keycaps (test)"
        intro="Letters from the font, or ⌘ ⌥ ↵ drawn as our round icons. The switch changes every keycap on this page."
        actions={
          <Segmented<KeysStyle>
            label="Keycaps"
            value={keysStyle}
            onChange={setKeysStyle}
            options={[
              { value: "font", label: "Font" },
              { value: "icons", label: "Icons" },
            ]}
          />
        }
      >
        <KeysTest />
      </Section>
      <Section title="The same in every app" intro="An app that has the thing uses this combo for it. It never uses the combo for anything else.">
        <Table label="Shortcuts every app shares" columns={sharedColumns} rows={SHARED_SHORTCUTS} rowKey={(s) => s.combo} />
      </Section>
      <Dialog
        open={!!open}
        onClose={() => setOpen(null)}
        width={720}
        title={
          open && (
            <span className="flex items-center gap-2">
              Where <K combo={open.combo} /> is used <Count>{usedBy(open.combo).length}</Count>
            </span>
          )
        }
      >
        {open && <Table label="Where it's used" columns={whereColumns} rows={usedBy(open.combo)} rowKey={(s) => `${s.app}|${s.where ?? ""}|${s.action}`} />}
      </Dialog>
      <Example title="In a tooltip" note="Hover a button: the shortcut shows as flat keycaps after the label." code={`<Tooltip label="Generate" combo="mod+enter">\n  <Button>Generate</Button>\n</Tooltip>`}>
        <div className="flex flex-wrap gap-3">
          <Tooltip label="Generate" combo="mod+enter">
            <Button>Generate</Button>
          </Tooltip>
          <Tooltip label="Settings" combo="mod+,">
            <Button variant="secondary">Settings</Button>
          </Tooltip>
          <Tooltip label="New project" combo="mod+shift+n">
            <Button variant="secondary">New project</Button>
          </Tooltip>
          <Tooltip label="Stop making this clip" combo="escape">
            <Button variant="ghost">Stop</Button>
          </Tooltip>
        </div>
      </Example>
      {SHORTCUT_APPS.map((app) => {
        const rows = SHORTCUTS.filter((s) => s.app === app);
        return (
          <Section key={app} title={app}>
            {rows.length ? (
              <Table label={`${app} shortcuts`} columns={appColumns} rows={rows} rowKey={(s) => `${s.where ?? ""}|${s.combo}|${s.action}`} />
            ) : (
              <p className="text-ink-dull text-sm">No shortcuts listed yet.</p>
            )}
          </Section>
        );
      })}
    </Page>
  );
}

/* ---------- Persian and right-to-left ---------- */

// The Shabnam files ship with the package (assets/fonts, SIL OFL), the same ones Tangi Voice bundles. Nothing is downloaded.
const font = (f: string) => new URL(`../../../assets/fonts/${f}`, import.meta.url).href;
const FACES = persianFontFace({ regular: font("Shabnam-WOL.woff2"), medium: font("Shabnam-Medium-WOL.woff2"), bold: font("Shabnam-Bold-WOL.woff2") });

const PARAGRAPH = "صداشون خیلی قشنگه، ولی حوصله ندارن. هر جمله رو یک بار بنویس و تنگی برات می‌خونه.";
const MIXED = "صدای Serena رو با Tangi Voice ساختم، فایلش 4.5 GB شد";

/** The right-to-left examples, shown on the Type page under Other languages. */
export function RightToLeft() {
  const [value, setValue] = useState("سلام سپیده");
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = FACES;
    document.head.append(style);
    return () => style.remove();
  }, []);
  return (
    <Section title="Right to left" intro="Farsi and Arabic read right to left. English words and numbers inside them don't.">
      <div className="grid gap-4">
        <Example title="English inside Farsi" note="Each line takes the direction of its first letter. Sizes like 4.5 GB stay in order.">
          <div className="space-y-2 text-base">
            <ScriptText className="block">{MIXED}</ScriptText>
            <ScriptText className="block">Made with سپیده’s voice</ScriptText>
          </div>
        </Example>
        <Example title="Numbers and keys in right-to-left text" note="Pauses and shortcuts stay left to right on their own. Wrap a size in LtrPill.">
          <p {...scriptProps(PARAGRAPH)} className="text-base leading-loose">
            سلام <PausePill seconds={1} /> دنیا،
            حجم <LtrPill>4.5 GB</LtrPill> آزاد شد. <Keys combo="mod+enter" />
          </p>
        </Example>
        <Example title="A right-to-left field" note="It turns as people type.">
          <Input dir="auto" value={value} onChange={(e) => setValue(e.target.value)} style={{ maxWidth: 360 }} />
        </Example>
      </div>
    </Section>
  );
}

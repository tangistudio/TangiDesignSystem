import { useEffect, useState, type ReactNode } from "react";
import {
  APPS,
  Button,
  SearchField,
  Count,
  Dialog,
  Input,
  Keys,
  OS as THIS_OS,
  type OS,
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
  keepNumbersLtr,
} from "@tangi/design/react";
import { Example, Page, Section } from "../ui";
import { shown } from "../hidden";

type Pick = TangiApp | "all";
const LISTED = APPS.filter(shown);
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
  const [q, setQ] = useState("");
  const words = q.trim().toLowerCase();
  const rows = TOASTS.filter((t) => shown(t.app) && (app === "all" || t.app === app) && (!words || `${t.words} ${t.where} ${t.id}`.toLowerCase().includes(words)));
  const empty = LISTED.filter((a) => app === a && !TOASTS.some((t) => t.app === a));
  return (
    <Page>
      {/* Like the Illustrations library: search on the left, what to show on the right, on one line. */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <SearchField className="w-64" placeholder="Search toasts across apps" aria-label="Search toasts across apps" value={q} onChange={(ev) => setQ(ev.target.value)} onClear={() => setQ("")} />
      <Segmented
        label="App"
        value={app}
        onChange={setApp}
        options={[
          { value: "all", label: `All · ${TOASTS.filter((t) => shown(t.app)).length}` },
          ...LISTED.map((a) => ({ value: a, label: `${short(a)} · ${TOASTS.filter((t) => t.app === a).length}` })),
        ]}
      />
      </div>
      {empty.length > 0 && <p className="text-ink-dull text-sm">No toasts listed for {empty[0]} yet.</p>}
      {!empty.length && !rows.length && words && <p className="text-ink-dull text-sm">No toast says “{q.trim()}”.</p>}
      {groupBy(rows, (t) => (app === "all" ? `${t.app} · ${t.group}` : t.group)).map(([group, list]) => (
        <Section key={group} title={group}>
          <div className="bg-app border-app-line divide-app-line divide-y rounded-3xl border">
            {list.map((t) => (
              <div key={t.app + t.id} className="flex flex-wrap items-center gap-4 px-6 py-4">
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

const shortcutColumnsFor = (os: OS) => [
  { key: "combo", label: "Keys", width: 140, render: (s: CatalogShortcut) => <Keys combo={s.combo} os={os} /> },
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

/** The apps listed on the Shortcuts page, in order (apps on hold are left out). */
const SHORTCUT_APPS = (["Tangi Voice", "Tangi Tweak", "Tangi Downloader"] as TangiApp[]).filter(shown);

export function ShortcutsPage() {
  const [os, setOs] = useState<OS>(THIS_OS);
  const shortcutColumns = shortcutColumnsFor(os);
  const [open, setOpen] = useState<SharedShortcut | null>(null);
  const usedBy = (combo: string) => SHORTCUTS.filter((s) => s.combo === combo);
  const apps = (combo: string) => [...new Set(usedBy(combo).map((s) => short(s.app)))];
  const sharedColumns = [
    { key: "combo", label: "Keys", width: 140, render: (s: SharedShortcut) => <Keys combo={s.combo} os={os} /> },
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
        title="The same in every app"
        actions={
          <Segmented<OS>
            label="Computer"
            value={os}
            onChange={setOs}
            options={[
              { value: "mac", label: "Mac" },
              { value: "windows", label: "Windows" },
              { value: "linux", label: "Linux" },
            ]}
          />
        }
      >
        <Table label="Shortcuts every app shares" columns={sharedColumns} rows={SHARED_SHORTCUTS} rowKey={(s) => s.combo} />
      </Section>
      <Dialog
        open={!!open}
        onClose={() => setOpen(null)}
        width={720}
        title={
          open && (
            <span className="flex items-center gap-2">
              Where <Keys combo={open.combo} /> is used <Count>{usedBy(open.combo).length}</Count>
            </span>
          )
        }
      >
        {open && <Table label="Where it's used" columns={whereColumns} rows={usedBy(open.combo)} rowKey={(s) => `${s.app}|${s.where ?? ""}|${s.action}`} />}
      </Dialog>
      <Example title="In a tooltip" note="Hover a button: the shortcut shows as flat keycaps after the label.">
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
              <Table label={`${app} shortcuts`} columns={shortcutColumns} rows={rows} rowKey={(s) => `${s.where ?? ""}|${s.combo}|${s.action}`} />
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
    <Section title="Right to left">
      <div className="grid gap-4">
        <Example title="English inside Farsi" note="Each line takes the direction of its first letter. Sizes like 4.5 GB stay in order.">
          <div className="space-y-2 text-base">
            <ScriptText className="block">{MIXED}</ScriptText>
            <ScriptText className="block">Made with سپیده’s voice</ScriptText>
          </div>
        </Example>
        <Example title="Numbers and keys in right-to-left text" note="Pauses and shortcuts stay left to right on their own. Sizes too, once the text goes through keepNumbersLtr.">
          <p {...scriptProps(PARAGRAPH)} className="text-base leading-loose">
            سلام <PausePill seconds={1} /> دنیا،
            {" "}{keepNumbersLtr("حجم 4.5 GB آزاد شد.")} <Keys combo="mod+enter" />
          </p>
        </Example>
        <Example title="A right-to-left field" note="It turns as people type.">
          <Input dir="auto" value={value} onChange={(e) => setValue(e.target.value)} style={{ maxWidth: 360 }} />
        </Example>
      </div>
    </Section>
  );
}

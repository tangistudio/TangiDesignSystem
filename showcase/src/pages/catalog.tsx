import { useEffect, useState } from "react";
import {
  APPS,
  Button,
  Input,
  Keys,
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
  scriptFont,
  scriptProps,
  toast,
  type CatalogShortcut,
  type CatalogToast,
  type TangiApp,
} from "@tangi/design/react";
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
  { key: "note", label: "Note", render: (s: CatalogShortcut) => <span className="text-ink-dull">{s.note}</span> },
];

export function ShortcutsPage() {
  const used = (combo: string) => [...new Set(SHORTCUTS.filter((s) => s.combo === combo).map((s) => short(s.app)))];
  return (
    <Page title="Shortcuts" intro="The keys every Tangi app shares, then each app's own.">
      <Section title="The same in every app" intro="An app that has the thing uses this combo for it. It never uses the combo for anything else.">
        <div className="bg-app border-app-line divide-app-line divide-y rounded-3xl border">
          {SHARED_SHORTCUTS.map((s) => (
            <div key={s.combo} className="flex items-center gap-4 px-5 py-3 text-sm">
              <span className="w-28 shrink-0">
                <Keys combo={s.combo} />
              </span>
              <span className="flex-1">{s.action}</span>
              <span className="text-ink-dull flex-1 text-xs">{s.note}</span>
              <span className="text-ink-faint w-24 text-right text-xs">{used(s.combo).join(", ") || "Not used yet"}</span>
            </div>
          ))}
        </div>
      </Section>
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
      {APPS.map((app) => {
        const rows = SHORTCUTS.filter((s) => s.app === app);
        return (
          <Section key={app} title={app}>
            <Table label={`${app} shortcuts`} columns={shortcutColumns} rows={rows} rowKey={(s) => `${s.where ?? ""}|${s.combo}|${s.action}`} empty="No shortcuts listed yet." />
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
const MIXED = "صدای Serena رو با Tangi Voice ساختم";

export function PersianPage() {
  const [value, setValue] = useState("سلام سپیده");
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = FACES;
    document.head.append(style);
    return () => style.remove();
  }, []);
  return (
    <Page title="Persian & right to left" intro="Persian letters get Shabnam. Everything else stays in the system font.">
      <Example title="A Persian paragraph" note={`lang="fa" dir="rtl", Shabnam for the letters.`} code={`<p lang="fa" dir="rtl" style={{ fontFamily: scriptFont(text) }}>{text}</p>`}>
        <p lang="fa" {...scriptProps(PARAGRAPH)} dir="rtl" className="text-base leading-loose">
          {PARAGRAPH}
        </p>
      </Example>
      <Example title="English inside Persian" note="dir=auto reads the first letter. Latin words keep the system font." code={`<ScriptText>{name}</ScriptText>`}>
        <div className="space-y-2 text-base">
          <div>
            <ScriptText>{MIXED}</ScriptText>
          </div>
          <div>
            <ScriptText>Made with سپیده’s voice</ScriptText>
          </div>
        </div>
      </Example>
      <Example title="Pills in right-to-left text" note="A pause, a size or a shortcut still reads left to right." code={`<LtrPill>1 s</LtrPill>`}>
        <p {...scriptProps(PARAGRAPH)} className="text-base leading-loose">
          سلام <PausePill seconds={1} /> دنیا،
          حجم <LtrPill>4.5 GB</LtrPill> آزاد شد. <LtrPill><Keys combo="mod+enter" /></LtrPill>
        </p>
      </Example>
      <Example title="A right-to-left field" note="dir=auto on anything people type: it turns as they write." code={`<Input dir="auto" value={value} />`}>
        <Input dir="auto" value={value} onChange={(e) => setValue(e.target.value)} style={{ fontFamily: scriptFont(value), maxWidth: 360 }} />
      </Example>
      <Section title="The rules">
        <ul className="text-ink-dull list-disc space-y-1 pl-5 text-sm">
          <li>Persian and Arabic letters get Shabnam, with the system font after it.</li>
          <li>The font's unicode-range keeps it to those letters, so Latin words don't change.</li>
          <li>Anything people type or name gets dir="auto".</li>
          <li>Text you know is Persian gets lang="fa" and dir="rtl".</li>
          <li>Pills, sizes and keys inside it read left to right, isolated, on one line.</li>
          <li>Shabnam ships with the package and loads only when Persian is on screen. Use font-persian (var(--tangi-font-persian)).</li>
        </ul>
      </Section>
    </Page>
  );
}

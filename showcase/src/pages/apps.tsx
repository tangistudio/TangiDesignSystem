import { useState } from "react";
import { BrowserIcon, Calendar03Icon, Download04Icon, Flag02Icon, Home01Icon, Icon, Mic01Icon, Mic02Icon, type IconData } from "@tangi/design/icons";
import { Button, Chip, Dot, Table, type Column } from "@tangi/design/react";
import checked from "../apps-check.json";
import { shown } from "../hidden";
import { ToastsAcrossApps } from "./catalog";

type Finding = { rule: string; file: string; line: number; detail: string };
type AppResult = { name: string; path: string; icon: string; missing?: boolean; notChecked?: boolean; check?: boolean; error?: string; installed?: string | null; newest?: string | null; synced?: string | null; behind?: boolean; files?: number; findings?: Finding[] };
type Results = { checked: string; apps: AppResult[] };

/** check's rules in plain words: a short name, then what it means. Same order as bin/check.mjs. */
const RULES: Record<string, [string, string]> = {
  "icon-library": ["Other icon sets", "Icons from another library."],
  "direct-hugeicons": ["Icons around the package", "Hugeicons imported directly instead of through the package."],
  "hex-colour": ["Own colours", "Colours typed in by hand instead of Tangi tokens."],
  "tailwind-palette": ["Colours off the palette", "Tailwind colours that aren't in the Tangi palette."],
  "web-font": ["Own fonts", "Fonts other than Tangi's system fonts."],
  "font-size": ["Text sizes off the scale", "Text sizes that aren't on the Tangi type scale."],
  shadow: ["Shadows", "Shadows that aren't Tangi's float or bar shadow."],
  "tooltip-length": ["Long tooltips", "Tooltips longer than one short line."],
  wording: ["Dashes and commas", "Em dashes and commas before “and”, “or” or “but”."],
  "tg-copy": ["Copied package styles", "The package's tg-* styles defined again in the app."],
  "component-copy": ["Copied components", "Components the package has, built again in the app."],
  "tangi-copy": ["Changed Tangi values", "Tangi values copied or overridden in the app."],
};
const ruleOrder = (r: string) => (r in RULES ? Object.keys(RULES).indexOf(r) : 99);

const ICONS: Record<string, IconData> = { BrowserIcon, Mic02Icon, Flag02Icon, Mic01Icon, Download04Icon, Calendar03Icon, Home01Icon };

const byRule = (findings: Finding[]) => {
  const groups = new Map<string, Finding[]>();
  for (const f of findings) groups.set(f.rule, [...(groups.get(f.rule) ?? []), f]);
  return [...groups].sort((a, b) => ruleOrder(a[0]) - ruleOrder(b[0]));
};

const when = (iso: string) => new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

/** Apps with drift, for the header tab. */
const visible = (r: Results): Results => ({ ...r, apps: r.apps.filter((a) => shown(a.name)) });
const snapshot = visible(checked as Results);
export const DRIFTING = (snapshot as Results).apps.filter((a) => a.findings?.length).length;

export function Apps() {
  const [results, setResults] = useState(snapshot as Results);
  const [open, setOpen] = useState<string | undefined>(() => results.apps.find((a) => a.findings?.length)?.name);
  const [checking, setChecking] = useState(false);
  const [failed, setFailed] = useState(false);

  const checkAgain = async () => {
    setChecking(true);
    setFailed(false);
    try {
      const res = await fetch("/__apps-check");
      if (!res.ok) throw new Error();
      setResults(visible(await res.json()));
    } catch {
      setFailed(true);
    }
    setChecking(false);
  };

  const columns: Column<AppResult>[] = [
    {
      key: "name",
      label: "App",
      render: (a) => (
        <span className="flex items-center gap-2.5">
          {ICONS[a.icon] && <Icon icon={ICONS[a.icon]} size={18} />}
          {a.name}
        </span>
      ),
    },
    {
      key: "version",
      label: "Design system",
      width: 200,
      render: (a) =>
        a.notChecked ? (
          <span className="text-ink-faint">Not checked yet</span>
        ) : a.missing ? (
          <span className="text-ink-faint">Not on this computer</span>
        ) : a.error ? (
          <span className="text-ink-faint">Couldn't check</span>
        ) : !a.installed ? (
          <Chip tone="amber">Not connected</Chip>
        ) : a.behind ? (
          <span className="flex items-center gap-2">
            v{a.installed} <Chip tone="amber">Needs update</Chip>
          </span>
        ) : (
          `v${a.installed}`
        ),
    },
    {
      key: "drift",
      label: "Drift",
      width: 160,
      render: (a) =>
        !a.findings ? null : a.findings.length ? (
          <span className="flex items-center gap-2">
            <Dot tone="amber" />
            {a.findings.length} {a.findings.length === 1 ? "place" : "places"}
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Dot tone="green" />
            None
          </span>
        ),
    },
  ];

  const app = results.apps.find((a) => a.name === open);

  return (
    <div className="mx-auto max-w-5xl px-6 pt-10 pb-20">
      <h1 className="tg-page-title">Apps</h1>
      <p className="tg-page-subtitle mt-2">Where each app has drifted from the design system.</p>
      <div className="text-ink-dull mt-6 flex items-center gap-3 text-sm">
        <span>Checked {when(results.checked)}</span>
        {import.meta.env.DEV && (
          <Button size="sm" variant="secondary" onClick={checkAgain} disabled={checking}>
            {checking ? "Checking…" : "Check again"}
          </Button>
        )}
        {failed && <span className="text-red-ink">Couldn't check. Try again.</span>}
      </div>

      <Table className="mt-4" label="Apps and their drift" columns={columns} rows={results.apps} rowKey={(a) => a.name} selected={open ?? ""} onRowClick={(a) => setOpen(a.name)} />

      {app && <AppDrift app={app} />}

      <ToastsAcrossApps />
    </div>
  );
}

function AppDrift({ app }: { app: AppResult }) {
  if (app.notChecked) return <Detail app={app}>This app hasn't been checked for drift yet.</Detail>;
  if (app.missing) return <Detail app={app}>This app's folder isn't on this computer.</Detail>;
  if (app.error) return <Detail app={app}>{app.error}</Detail>;
  if (!app.findings?.length) return <Detail app={app}>No drift. Everything comes from the design system.</Detail>;
  return (
    <Detail app={app}>
      <div className="space-y-8">
        {byRule(app.findings).map(([rule, list]) => (
          <RuleGroup key={rule} rule={rule} list={list} />
        ))}
      </div>
    </Detail>
  );
}

function Detail({ app, children }: { app: AppResult; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="tg-section-title">{app.name}</h2>
      <code className="text-ink-faint mt-1 block text-xs">{app.path}</code>
      <div className="text-ink-dull mt-5 text-sm">{children}</div>
    </section>
  );
}

const SHOWN = 8;

function RuleGroup({ rule, list }: { rule: string; list: Finding[] }) {
  const [all, setAll] = useState(false);
  const [name, what] = RULES[rule] ?? [rule, ""];
  const shown = all ? list : list.slice(0, SHOWN);
  return (
    <div>
      <h3 className="text-ink flex items-center gap-2 text-base font-semibold">
        {name} <Chip>{list.length}</Chip>
      </h3>
      {what && <p className="mt-1">{what}</p>}
      <ul className="ds-drift-list mt-3">
        {shown.map((f) => (
          <li key={`${f.file}:${f.line}:${f.detail}`}>
            <span className="text-ink-faint">
              {f.file}:{f.line}
            </span>
            <span className="text-ink">{f.detail}</span>
          </li>
        ))}
      </ul>
      {list.length > SHOWN && (
        <Button size="sm" variant="secondary" className="mt-3" onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show all ${list.length}`}
        </Button>
      )}
    </div>
  );
}

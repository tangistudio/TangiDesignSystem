import { Fragment, useState } from "react";
import { ArrowDown01Icon, BrowserIcon, Calendar03Icon, Download04Icon, Flag02Icon, Home01Icon, Icon, Mic01Icon, Mic02Icon, type IconData } from "@tangi/design/icons";
import { Button, Chip, Dot } from "@tangi/design/react";
import checked from "../apps-check.json";
import { shown } from "../hidden";
import { appsForShowcase, type AppResult, type Finding, type Results } from "../apps-results";
import { appsWithReviews } from "../review-apps";
import { ReviewSection, WAITING, reviewsForApp } from "./review";
import voiceIcon from "../../../assets/app-icons/tangi-voice-finder.png";
import tweakIcon from "../../../assets/app-icons/tangi-tweak-extension.png";
import studioIcon from "../../../assets/illustrations/tangi-studio/icon/tangi-studio-peeled.png";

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

/** Starting snapshot shared with the header, so its count follows Check again. */
export const INITIAL_APP_RESULTS = appsForShowcase(checked as Results, shown);

function AppName({ app }: { app: AppResult }) {
  const art = app.name.startsWith("Tangi Voice") ? voiceIcon
    : app.name.startsWith("Tangi Tweak") ? tweakIcon
    : app.name.startsWith("Tangi Studio") ? studioIcon : undefined;
  return <span className="flex min-w-0 items-center gap-2.5">
    <span className="inline-flex size-6 shrink-0 items-center justify-center" aria-hidden="true">
      {art ? <img src={art} width={24} height={24} alt="" className="size-6 object-contain" /> : <Icon icon={ICONS[app.icon] ?? Home01Icon} size={18} />}
    </span>
    <span>{app.name}</span>
  </span>;
}

export function Apps({ results, onResultsChange }: { results: Results; onResultsChange: (results: Results) => void }) {
  const apps = appsWithReviews(results.apps, WAITING);
  const [selected, setSelected] = useState(() => apps.find((app) => reviewsForApp(app.name).length)?.name ?? apps[0]?.name);
  const [open, setOpen] = useState<string>();
  const [checking, setChecking] = useState(false);
  const [failed, setFailed] = useState(false);

  const checkAgain = async () => {
    setChecking(true);
    setFailed(false);
    try {
      const res = await fetch("/__apps-check");
      if (!res.ok) throw new Error();
      onResultsChange(appsForShowcase(await res.json() as Results, shown));
    } catch {
      setFailed(true);
    }
    setChecking(false);
  };


  return (
    <div className="mx-auto max-w-5xl px-6 pt-10 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="tg-page-title">Apps</h1>
        <div className="text-ink-dull flex flex-wrap items-center gap-3 text-sm">
          <span>Checked {when(results.checked)}</span>
          {import.meta.env.DEV && (
            <Button size="sm" variant="secondary" onClick={checkAgain} disabled={checking}>
              {checking ? "Checking…" : "Check again"}
            </Button>
          )}
          {failed && <span className="text-red-ink">Couldn't check. Try again.</span>}
        </div>
      </div>

      <div className="tg-table-wrap mt-6">
        <table className="tg-table ds-apps-table" aria-label="Apps and their drift">
          <thead><tr><th>App</th><th style={{ width: 180 }}>Design system</th><th style={{ width: 145, textAlign: "right" }}>Drift</th><th style={{ width: 120, textAlign: "right" }}>Review</th></tr></thead>
          <tbody>
            {apps.map((app, index) => {
              const hasDrift = !!app.findings?.length;
              const expanded = hasDrift && open === app.name;
              const isSelected = selected === app.name;
              const reviewCount = reviewsForApp(app.name).length;
              const id = `app-findings-${index}`;
              const select = () => { setSelected(app.name); setOpen(undefined); };
              const toggleDrift = () => { setSelected(app.name); setOpen((current) => current === app.name ? undefined : app.name); };
              return <Fragment key={app.name}>
                <tr data-clickable="" data-expanded={expanded || undefined} aria-selected={isSelected} onClick={(e) => { if (!(e.target as HTMLElement).closest("button")) select(); }}>
                  <td><button type="button" className="ds-apps-row-button" aria-current={isSelected ? "true" : undefined} aria-controls="app-review" aria-label={`Show review for ${app.name}`} onClick={select}><AppName app={app} /></button></td>
                  <td><AppVersion app={app} /></td>
                  <td style={{ textAlign: "right" }}><DriftStatus app={app} expanded={expanded} controls={id} onToggle={hasDrift ? toggleDrift : undefined} /></td>
                  <td style={{ textAlign: "right" }}>{reviewCount ? <Chip variant="accent">{reviewCount} new</Chip> : <span className="text-ink-faint">—</span>}</td>
                </tr>
                {expanded && <tr><td colSpan={4} className="ds-apps-detail-cell"><div id={id} className="ds-apps-findings"><AppDrift app={app} /></div></td></tr>}
              </Fragment>;
            })}
          </tbody>
        </table>
      </div>
      {selected && <ReviewSection app={selected} />}
    </div>
  );
}

function AppVersion({ app }: { app: AppResult }) {
  if (app.notConfigured) return <span className="text-ink-faint" title={app.name.endsWith("(landing page)") ? "No separate landing-page source is configured." : "No app scan is configured."}>Not configured</span>;
  if (app.notChecked) return <span className="text-ink-faint">Not checked yet</span>;
  if (app.missing) return <span className="text-ink-faint">Not on this computer</span>;
  if (app.error) return <span className="text-ink-faint">Couldn't check</span>;
  if (!app.installed) return <Chip tone="amber">Not connected</Chip>;
  if (app.behind) return <span className="flex items-center gap-2">v{app.installed} <Chip tone="amber">Needs update</Chip></span>;
  return <>v{app.installed}</>;
}

function DriftStatus({ app, expanded, controls, onToggle }: { app: AppResult; expanded: boolean; controls: string; onToggle?: () => void }) {
  if (!app.findings) return null;
  if (!app.findings.length) return <span className="inline-flex items-center gap-2"><Dot tone="green" />None</span>;
  return <button type="button" className="ds-apps-row-button" aria-label={`${expanded ? "Hide" : "Show"} drift for ${app.name}`} aria-expanded={expanded} aria-controls={expanded ? controls : undefined} onClick={(event) => { event.stopPropagation(); onToggle?.(); }}>
    <Dot tone="amber" />{app.findings.length} {app.findings.length === 1 ? "place" : "places"}
    <Icon icon={ArrowDown01Icon} size={16} className="ds-apps-chevron" />
  </button>;
}

function AppDrift({ app }: { app: AppResult }) {
  if (!app.findings?.length) return null;
  return <section aria-label={`Drift in ${app.name}`} className="text-ink-dull text-sm">
    {app.scopeNote && <p className="mb-3">{app.scopeNote}</p>}
    <div className="space-y-3">
      {byRule(app.findings).map(([rule, list]) => <RuleGroup key={rule} rule={rule} list={list} />)}
    </div>
  </section>;
}

const SHOWN = 8;

function RuleGroup({ rule, list }: { rule: string; list: Finding[] }) {
  const [all, setAll] = useState(false);
  const [name, what] = RULES[rule] ?? [rule, ""];
  const shown = all ? list : list.slice(0, SHOWN);
  return (
    <div className="bg-app-box rounded-card p-5">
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

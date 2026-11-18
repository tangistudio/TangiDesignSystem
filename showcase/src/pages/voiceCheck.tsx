import { useState } from "react";
import { Chip, Segmented } from "@tangi/design/react";
import { Page, Section } from "../ui";
import findings from "../voice-check/findings.json";

/** Temporary (Nov 17): the review of Tangi Voice's four finished screens. Delete this page, its folder and its
 *  sidebar entry once the issues are fixed. */
type Finding = { id: string; screen: string; mode: string; severity: "bug" | "inconsistency" | "polish"; title: string; what: string; fix: string; shots?: string[] };

const SHOTS = import.meta.glob("../voice-check/*.jpg", { query: "?url", import: "default", eager: true }) as Record<string, string>;
const shot = (name: string) => SHOTS[`../voice-check/${name}`];

const KINDS = [
  ["bug", "Bugs", "red"],
  ["inconsistency", "Inconsistent", "amber"],
  ["polish", "Polish", "stone"],
] as const;

export function VoiceCheck() {
  const all = findings as Finding[];
  const [kind, setKind] = useState<string>("all");
  const shown = kind === "all" ? all : all.filter((f) => f.severity === kind);
  return (
    <Page title="Voice check" intro="Tangi Voice's four finished screens, checked against the design system. Temporary.">
      <Segmented
        label="Show"
        value={kind}
        onChange={setKind}
        options={[{ value: "all", label: `All ${all.length}` }, ...KINDS.map(([v, l]) => ({ value: v, label: `${l} ${all.filter((f) => f.severity === v).length}` }))]}
      />
      {KINDS.filter(([v]) => kind === "all" || kind === v).map(([v, label, tone]) => {
        const list = shown.filter((f) => f.severity === v);
        if (!list.length) return null;
        return (
          <Section key={v} title={label}>
            <div className="grid gap-3 md:grid-cols-2">
              {list.map((f) => (
                <div key={f.id} className="ds-card">
                  {f.shots?.[0] && shot(f.shots[0]) && (
                    <a className="ds-card__stage block" href={shot(f.shots[0])} target="_blank" rel="noreferrer">
                      <img src={shot(f.shots[0])} alt="" className="block max-h-64 w-full object-cover object-top" />
                    </a>
                  )}
                  <div className="ds-card__body text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <Chip tone={tone}>{label}</Chip>
                      <span className="text-ink-faint text-xs">
                        {f.screen} · {f.mode}
                      </span>
                    </div>
                    <div className="mt-2 font-medium">{f.title}</div>
                    <div className="text-ink-dull mt-1 text-xs">{f.what}</div>
                    <div className="mt-2 text-xs">
                      <span className="font-medium">Fix: </span>
                      <span className="text-ink-dull">{f.fix}</span>
                    </div>
                    {f.shots && f.shots.length > 1 && (
                      <div className="mt-2 flex flex-wrap gap-2 text-xs">
                        {f.shots.slice(1).filter(shot).map((s) => (
                          <a key={s} href={shot(s)} target="_blank" rel="noreferrer" className="text-accent">
                            {s.replace(/\.jpg$/, "")}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Section>
        );
      })}
    </Page>
  );
}

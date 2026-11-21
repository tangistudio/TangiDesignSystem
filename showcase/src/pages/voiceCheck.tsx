import { Chip, Table } from "@tangi/design/react";
import { Page, Section } from "../ui";
import findings from "../voice-check/findings.json";

/** Temporary (Nov 17): the review of Tangi Voice's four finished screens. Delete this page, its folder and its
 *  sidebar entry once the issues are fixed. */
type Finding = { id: string; screen: string; mode: string; severity: "bug" | "inconsistency" | "polish"; title: string; what: string; fix: string; shots?: string[]; status?: string; note?: string; who?: "you" | "todo" };

const SHOTS = import.meta.glob("../voice-check/*.jpg", { query: "?url", import: "default", eager: true }) as Record<string, string>;
const shot = (name: string) => SHOTS[`../voice-check/${name}`];

const KINDS = [
  ["bug", "Bugs", "red"],
  ["inconsistency", "Inconsistent", "amber"],
  ["polish", "Polish", "stone"],
] as const;

const OPEN = [
  ["you", "Your call", "Voice is waiting for you on these."],
  ["todo", "To do", "Fixes that still need making."],
] as const;

function Card({ f }: { f: Finding }) {
  const [, label, tone] = KINDS.find(([v]) => v === f.severity)!;
  return (
    <div className="ds-card">
      {f.shots?.[0] && shot(f.shots[0]) && (
        <a className="ds-card__stage block" href={shot(f.shots[0])} target="_blank" rel="noreferrer">
          <img src={shot(f.shots[0])} alt="" className="block max-h-64 w-full object-cover object-top" />
        </a>
      )}
      <div className="ds-card__body text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Chip tone={tone}>{label}</Chip>
          <span className="text-ink-faint text-xs">{f.screen}</span>
        </div>
        <div className="mt-2 font-medium">{f.title}</div>
        <div className="text-ink-dull mt-1 text-xs">{f.what}</div>
        {f.note && <div className="text-ink-dull mt-2 text-xs"><span className="text-ink font-medium">Now: </span>{f.note}</div>}
      </div>
    </div>
  );
}

export function VoiceCheck() {
  const all = findings as Finding[];
  const fixed = all.filter((f) => f.status !== "still open");
  return (
    <Page title="Voice check" intro={`Checked again on Nov 21, after Voice moved to v1.0.0: ${fixed.length} of ${all.length} are done.`}>
      {OPEN.map(([who, title, intro]) => {
        const list = all.filter((f) => f.status === "still open" && f.who === who);
        if (!list.length) return null;
        return (
          <Section key={who} title={`${title} · ${list.length}`} intro={intro}>
            <div className="grid gap-3 md:grid-cols-2">
              {list.map((f) => (
                <Card key={f.id} f={f} />
              ))}
            </div>
          </Section>
        );
      })}
      <Section title={`Done · ${fixed.length}`}>
        <Table
          label="Done"
          rowKey={(f: Finding) => f.id}
          rows={fixed}
          columns={[
            { key: "title", label: "What", wrap: true, render: (f: Finding) => f.title },
            { key: "note", label: "How", wrap: true, render: (f: Finding) => <span className="text-ink-dull">{f.status === "no longer applies" ? "No longer applies. " : ""}{f.note}</span> },
          ]}
        />
      </Section>
    </Page>
  );
}

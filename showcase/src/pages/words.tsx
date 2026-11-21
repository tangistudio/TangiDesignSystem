import type { ReactNode } from "react";
import { COMPUTER_WORDS, Table } from "@tangi/design/react";
import guidelines from "../../../GUIDELINES.md?raw";
import { Page, Section } from "../ui";
import { ExampleCard, SayNot } from "./docs";

// The Say / Not word list comes straight from GUIDELINES.md; the rules above it are its short, grouped form.
const words = guidelines.split(/^## /m).find((s) => s.startsWith("9."))!;
const rows = words
  .split("\n")
  .filter((l) => l.startsWith("|") && !/^\|\s*-/.test(l))
  .slice(1)
  .map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));

const md = (s: string) => s.replace(/`([^`]+)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");

type Rule = { title: string; line: string; say: ReactNode; not: ReactNode };

/** Every rule the same shape: a title, one short line, Say / Not. Grouped so the page reads in four parts. */
const GROUPS: { title: string; rules: Rule[] }[] = [
  {
    title: "Less text",
    rules: [
      { title: "A title and one line", line: "No label above the title. One line under it.", say: "Full-detail SVGs for 249 countries.", not: "Flags. Full-detail SVGs for 249 countries." },
      { title: "Don't repeat the screen", line: "No counts, hints or lines that say what's already there.", say: "Search", not: "Search 249 flags. Click one to copy it." },
      { title: "No button for a click", line: "If clicking the thing does it, skip the button.", say: "Click the flag", not: "Click the flag, then Copy" },
      { title: "Labels are the action", line: "Only what the button does.", say: "Download all flags", not: "Download all flags (.zip)" },
      { title: "Default first", line: "In any row of choices.", say: "Tangi · Original · Pop", not: "Pop · Warm · Tangi" },
      { title: "A search with no match", line: "One quiet line where the list was.", say: "No language called \u201cKlingon\u201d.", not: "No results found. Try another search." },
    ],
  },
  {
    title: "Tone",
    rules: [
      { title: "Short and plain", line: "As few plain words as you can.", say: "Type. Pick a voice. Go.", not: "Enter your text and initiate generation." },
      { title: "Say \u201cyou\u201d", line: "Second person, active verbs.", say: "Write a line first.", not: "A line must be entered first." },
      { title: "Helpful, not cute", line: "Something people need, never a joke.", say: "Your clip is ready.", not: "Ta-da! Fresh-squeezed audio!" },
      { title: "Privacy, plainly", line: "No legal tone.", say: "No accounts, no cloud, no tracking.", not: "We value your privacy." },
    ],
  },
  {
    title: "Messages",
    rules: [
      { title: "What happened", line: "Then one thing to do, if needed.", say: "Couldn't save. The disk is full.", not: "Oops! Something went wrong." },
      { title: "Problems start with \u201cCouldn't\u201d", line: "And the reason.", say: "Couldn't open the file. It isn't audio.", not: "Error: invalid file format." },
    ],
  },
  {
    title: "Punctuation",
    rules: [
      { title: "One sentence per line", line: "Short enough to fit on one line.", say: "Your clip is ready.", not: "Your clip is ready \u2014 find it in History." },
      { title: "No comma before and, or, but", line: "No em dashes either.", say: "Play it back or save it.", not: "Play it back, or save it." },
      { title: "Sentence case", line: "Only the first word gets a capital, buttons too.", say: "Start recording", not: "Start Recording" },
      { title: "While it works", line: "Say what's happening, with \u2026 at the end.", say: "Making your clip\u2026", not: "Please wait" },
    ],
  },
];

type Row = string[];
const columns = [
  { key: "say", label: "Say", wrap: true, render: (r: Row) => <span className="text-green-ink">{md(r[0])}</span> },
  { key: "not", label: "Not", wrap: true, render: (r: Row) => <span className="text-ink-faint line-through">{md(r[1])}</span> },
];

export function Words() {
  return (
    <Page title="Voice & words">
      {GROUPS.map((g) => (
        <Section key={g.title} title={g.title}>
          <div className="grid gap-3 sm:grid-cols-2">
            {g.rules.map((r) => (
              <ExampleCard key={r.title} title={r.title} lines={[r.line]} picture={<SayNot say={r.say} not={r.not} />} />
            ))}
          </div>
        </Section>
      ))}
      <Section title="Words that change with the computer" intro="Take them from the package. Never type “Mac”.">
        <Table
          label="Words that change with the computer"
          rowKey={(r) => r[0]}
          rows={Object.entries(COMPUTER_WORDS).map(([k, v]) => [k, v.mac, v.windows, v.linux])}
          columns={[
            { key: "name", label: "Name", width: 130, render: (r: string[]) => <code className="text-xs">{r[0]}</code> },
            { key: "mac", label: "Mac", wrap: true, render: (r: string[]) => r[1] },
            { key: "windows", label: "Windows", wrap: true, render: (r: string[]) => r[2] },
            { key: "linux", label: "Linux", wrap: true, render: (r: string[]) => r[3] },
          ]}
        />
      </Section>
      <Section title="Say this, not that" intro="The same words mean the same thing in every app.">
        <Table label="Say this, not that" columns={columns} rows={rows} rowKey={(r) => r[0]} />
      </Section>
    </Page>
  );
}

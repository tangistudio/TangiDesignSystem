import type { ReactNode } from "react";
import { Button, Table, Toast } from "@tangi/design/react";
import guidelines from "../../../GUIDELINES.md?raw";
import { Page, Section } from "../ui";
import { ExampleCard, SayNot } from "./docs";

// The voice rules and word list come straight from GUIDELINES.md, so this page never drifts from it.
const words = guidelines.split(/^## /m).find((s) => s.startsWith("9."))!;
const bullets = [...words.matchAll(/^- \*\*(.+?)\*\*\s*(.*)$/gm)].map((m) => {
  const rest = m[2].replace(/^[,;:]\s*/, "");
  return [m[1].replace(/[:.]$/, ""), rest.charAt(0).toUpperCase() + rest.slice(1)];
});
const rows = words
  .split("\n")
  .filter((l) => l.startsWith("|") && !/^\|\s*-/.test(l))
  .slice(1)
  .map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));

const md = (s: string) => s.replace(/`([^`]+)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");

/** Each rule in short lines with a picture, by its name in GUIDELINES.md. A rule missing here shows its GUIDELINES words. */
const EXAMPLES: Record<string, { lines: string[]; picture: ReactNode }> = {
  "Short and plain": { lines: ["As few plain words as you can."], picture: <SayNot say="Type. Pick a voice. Go." not="Enter your text and initiate generation." /> },
  "Second person, active": { lines: ["Talk to people: say \"you\" and use active verbs."], picture: <SayNot say="Write a line first." not="A line must be entered first." /> },
  "Helpful, not cute": { lines: ["Every line tells people something they need.", "No jokes or puns. The tangerines bring the fun."], picture: <SayNot say="Your clip is ready." not="Ta-da! Fresh-squeezed audio!" /> },
  "The same words everywhere": { lines: ["One name for each thing, in every app.", "The full list is below."], picture: <SayNot say="Make a voice" not="Train a voice model" /> },
  "Calm and helpful about problems": {
    lines: ["Say what happened and what to do."],
    picture: (
      <div className="whitespace-nowrap">
        <Toast kind="error">The original recording wasn't kept.</Toast>
      </div>
    ),
  },
  "One sentence per line": { lines: ["Short enough to fit.", "No em dashes, no comma before \"and\" or \"or\"."], picture: <SayNot say="Your clip is ready." not="Your clip is ready — find it in History." /> },
  Toasts: {
    lines: ["What happened and, if needed, one thing to do.", "Problems start with \"Couldn't…\" and the reason."],
    picture: (
      <div className="whitespace-nowrap">
        <Toast kind="error" action={{ label: "Try again", onClick: () => {} }}>
          Couldn't save. The disk is full.
        </Toast>
      </div>
    ),
  },
  "Sentence case everywhere": { lines: ["Buttons too.", "A real ellipsis (…) while something runs: \"Generating…\""], picture: <SayNot say={<Button size="sm">Start recording</Button>} not="Start Recording" /> },
  "Say privacy plainly": { lines: ["A few plain words, no legal tone."], picture: <SayNot say="No accounts, no cloud, no tracking." not="We value your privacy." /> },
};

type Row = string[];
const columns = [
  { key: "say", label: "Say", wrap: true, render: (r: Row) => <span className="text-green-ink">{md(r[0])}</span> },
  { key: "not", label: "Not", wrap: true, render: (r: Row) => <span className="text-ink-faint line-through">{md(r[1])}</span> },
];

export function Words() {
  return (
    <Page title="Voice & words">
      <Section title="How Tangi writes">
        <div className="grid gap-3 sm:grid-cols-2">
          {bullets.map(([head, rest]) => (
            <ExampleCard key={head} title={md(head)} lines={EXAMPLES[head]?.lines ?? [md(rest)]} picture={EXAMPLES[head]?.picture} />
          ))}
        </div>
      </Section>
      <Section title="Say this, not that" intro="The same words mean the same thing in every app.">
        <Table label="Say this, not that" columns={columns} rows={rows} rowKey={(r) => r[0]} />
      </Section>
    </Page>
  );
}

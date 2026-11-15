import { Button, Chip, SpeechBubble, TangiPair } from "@tangi/design/react";
import { Code, Page, Section } from "../ui";

/** The principles every Tangi screen is judged by. */
export const PRINCIPLES: { word: string; line: string; points: string[] }[] = [
  {
    word: "Simple",
    line: "As few clicks and steps as possible.",
    points: ["One next step per screen, one primary button.", "Defaults that just work, so most people never open Settings.", "Short words. If it needs a manual, it's not done."],
  },
  {
    word: "Playful",
    line: "Funny, with a wink. Never silly.",
    points: ["The tangerines show up for first runs, waiting and wins.", "One light fruit pun per screen at most.", "Never playful in errors or anything about money or data."],
  },
  {
    word: "Warm",
    line: "Cream, coffee and one tangerine.",
    points: ["Soft surfaces, flat buttons, round corners.", "No cold greys, no harsh shadows.", "Talks like a friend: \"you\", not \"the user\"."],
  },
  {
    word: "Honest",
    line: "Says what happened, and what now.",
    points: ["Problems start with \"Couldn't …\" and the reason.", "Privacy said plainly: no accounts, no cloud, no tracking.", "Nothing essential hidden in a tooltip."],
  },
];

export const TONE: [string, string][] = [
  ["Say", "Type. Pick a voice. Go."],
  ["Not", "Enter your text, select a voice model and initiate generation."],
];

export function Principles() {
  return (
    <Page title="Principles & tone" intro="How every Tangi app should feel, and how it talks.">
      <Section title="Principles">
        <div className="grid gap-3 sm:grid-cols-2">
          {PRINCIPLES.map((p) => (
            <div key={p.word} className="bg-app-box rounded-card p-6">
              <div className="text-2xl font-bold tracking-tight">{p.word}</div>
              <p className="text-ink-dull mt-1">{p.line}</p>
              <ul className="text-ink-dull mt-4 space-y-1.5 pl-5 text-[15px]">
                {p.points.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Tone" intro="A warm, slightly cheeky friend who keeps things short. One sentence per line. No em dashes.">
        <div className="bg-app-box rounded-card grid gap-6 p-6 md:grid-cols-[1fr_auto]">
          <div className="space-y-3">
            {TONE.map(([k, v]) => (
              <div key={k} className="flex items-baseline gap-3">
                <Chip tone={k === "Say" ? "green" : "red"}>{k}</Chip>
                <span className={k === "Not" ? "text-ink-faint line-through" : ""}>{v}</span>
              </div>
            ))}
            <p className="text-ink-dull pt-2 text-sm">
              More in <a href="#/words/words" className="text-accent">Voice &amp; words</a>.
            </p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <SpeechBubble>{"Saved. Nice one!"}</SpeechBubble>
            <TangiPair height={64} />
          </div>
        </div>
      </Section>
    </Page>
  );
}

export function GetStarted() {
  return (
    <Page title="Get started" intro="One package for every Tangi app: tokens, CSS, React components, icons, the tangerines and the rules.">
      <Section title="1. Add it to a project">
        <Code>{`npm install "@tangi/design@file:../Tangi Design System"\nnpx tangi-design sync   # writes the rules into AGENTS.md`}</Code>
      </Section>
      <Section title="2. Use it">
        <Code>{`@import "tailwindcss";\n@import "@tangi/design/tailwind.css";   /* or @tangi/design/styles.css without Tailwind */\n\nimport { Button, Picker, Toaster } from "@tangi/design/react";\nimport { Icon, Calendar03Icon } from "@tangi/design/icons";`}</Code>
      </Section>
      <Section title="3. Stay in step">
        <Code>{`npx tangi-design update   # newest version + what to change\nnpx tangi-design check    # anything drifting from the system`}</Code>
        <p className="text-ink-dull mt-3 text-sm">Or ask the project's agent: "pull the latest Tangi design system".</p>
      </Section>
      <div>
        <a href="#/actions/buttons">
          <Button variant="primary">See the components</Button>
        </a>
      </div>
    </Page>
  );
}

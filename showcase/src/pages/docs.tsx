import { Button, Chip, SpeechBubble, TangiPair } from "@tangi/design/react";
import { Code, Page, Section } from "../ui";

/** One line for the principles, used on the home page and the Principles page. */
export const PRINCIPLES_LINE = "How every Tangi app should feel and how it talks.";

/** The same words are in GUIDELINES.md ("1. Character"); change both together. */
export const PRINCIPLES: { word: string; line: string; points: string[] }[] = [
  {
    word: "Simple",
    line: "As few clicks and steps as possible.",
    points: ["One main button per screen.", "Defaults that work, so most people never open Settings.", "Short, everyday words."],
  },
  {
    word: "Playful",
    line: "The tangerines bring the fun. The words stay clear.",
    points: ["The tangerines show up on first runs and while you wait.", "No jokes or puns in buttons, messages or errors.", "Errors and anything about your data stay serious."],
  },
  {
    word: "Warm",
    line: "Soft colours, round corners, friendly words.",
    points: ["Cream pages, coffee text, one orange accent.", "No cold greys and no shadows on controls.", "Talks to people as \"you\", never \"the user\"."],
  },
  {
    word: "Honest",
    line: "Says what happened and what to do next.",
    points: ["Problems start with \"Couldn't…\" and the reason.", "Privacy in plain words: no accounts, no cloud, no tracking.", "Nothing important hidden in a tooltip."],
  },
];

/** How Tangi talks, in one line. Also opens "Voice and words" in GUIDELINES.md. */
export const TONE_LINE = "Casual and clear, like a helpful friend. Never cheesy.";

export const TONE: [string, string][] = [
  ["Say", "Type. Pick a voice. Go."],
  ["Not", "Enter your text, select a voice model and initiate generation."],
];

export function Principles() {
  return (
    <Page title="Principles & tone" intro={PRINCIPLES_LINE}>
      <Section title="Principles">
        <div className="grid gap-3 sm:grid-cols-2">
          {PRINCIPLES.map((p) => (
            <div key={p.word} className="bg-app-box rounded-card p-6">
              <div className="text-2xl font-bold tracking-tight">{p.word}</div>
              <p className="text-ink-dull mt-1">{p.line}</p>
              <ul className="text-ink-dull mt-4 space-y-1.5 pl-5 text-sm">
                {p.points.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Tone" intro={TONE_LINE}>
        <div className="bg-app-box rounded-card grid gap-6 p-6 md:grid-cols-[1fr_auto]">
          <div className="space-y-3">
            {TONE.map(([k, v]) => (
              <div key={k} className="flex items-baseline gap-3">
                <Chip tone={k === "Say" ? "green" : "red"}>{k}</Chip>
                <span className={k === "Not" ? "text-ink-faint line-through" : ""}>{v}</span>
              </div>
            ))}
            <p className="text-ink-dull pt-2 text-sm">
              One sentence per line. No em dashes. More in <a href="#/words/words" className="text-accent">Voice &amp; words</a>.
            </p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <SpeechBubble>{"Your clip is ready."}</SpeechBubble>
            <TangiPair height={64} />
          </div>
        </div>
      </Section>
    </Page>
  );
}

export function GetStarted() {
  return (
    <Page title="Get started" intro="One package for every Tangi app: colours, type, components, icons and the tangerines.">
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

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
    word: "Helpful",
    line: "Says what happened and what to do next, in plain words.",
    points: ["Problems start with \"Couldn't…\" and the reason.", "No tech words: \"voice\", not \"model\".", "Nothing important hidden in a tooltip."],
  },
];

/** How Tangi talks, in one line. Also opens "Voice and words" in GUIDELINES.md. */
export const TONE_LINE = "Casual and clear, like a helpful friend. Never cheesy.";


export function Principles() {
  return (
    <Section title="Principles" intro={PRINCIPLES_LINE}>
      <div>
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
      </div>
    </Section>
  );
}

const AGENT = `Set up the Tangi design system in this project.

1. Install it: npm install "@tangi/design@file:../Tangi Design System"
2. Write its rules into AGENTS.md: npx tangi-design sync
3. Load the styles in the main CSS file, after Tailwind:
   @import "tailwindcss";
   @import "@tangi/design/tailwind.css";
   (Without Tailwind: @import "@tangi/design/styles.css";)
4. Use the components and icons from the package:
   import { Button, Picker, Toaster } from "@tangi/design/react";
   import { Icon } from "@tangi/design/icons";
5. Before any UI or copy work, read node_modules/@tangi/design/GUIDELINES.md.

Later:
- To pull a new version and see what to change: npx tangi-design update
- To find anything that drifted from the system: npx tangi-design check`;

export function GetStarted() {
  return (
    <Page title="Get started" intro="Copy this and give it to your project's agent. It sets everything up.">
      <Code>{AGENT}</Code>
      <Principles />
    </Page>
  );
}

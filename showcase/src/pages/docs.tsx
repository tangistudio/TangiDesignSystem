import type { ReactNode } from "react";
import { Button, Check, Chip, Toast } from "@tangi/design/react";
import { Code, Page, Section } from "../ui";

/** One line for the principles, used on the home page and the Principles page. */
export const PRINCIPLES_LINE = "How every Tangi app should feel and how it talks.";

/** The same words are in GUIDELINES.md ("1. Character"); change both together. */
export const PRINCIPLES: { word: string; lines: [string, string]; picture: ReactNode }[] = [
  {
    word: "Simple",
    lines: ["Fewer clicks, fewer steps, less to think about.", "Remember people's choices and show less."],
    picture: (
      <div className="flex items-center gap-2">
        <span className="bg-app text-ink-dull flex h-9 items-center gap-1.5 rounded-full px-3 text-sm">
          <Check size={14} /> Serena, from last time
        </span>
        <Button variant="primary">Make clip</Button>
      </div>
    ),
  },
  {
    word: "Playful",
    lines: ["Fun, casual and clear.", "Talk like a friend: say \"you\" and keep it short."],
    picture: (
      <div className="grid gap-1.5 text-sm">
        <span className="flex items-center gap-2">
          <Chip tone="green">Say</Chip> Got it
        </span>
        <span className="flex items-center gap-2">
          <Chip tone="red">Not</Chip> <span className="text-ink-faint line-through">Acknowledge</span>
        </span>
      </div>
    ),
  },
  {
    word: "Warm",
    lines: ["Soft colours, round corners, friendly words.", "No cold greys and no corporate feel."],
    picture: (
      <div className="flex items-center gap-2">
        {["app", "app-box", "accent", "ink"].map((t) => (
          <span key={t} title={t} className="border-app-line size-9 rounded-full border" style={{ background: `var(--tangi-${t})` }} />
        ))}
      </div>
    ),
  },
  {
    word: "Helpful",
    lines: ["Say what happened and how to fix it.", "Plain words. Tech words only when they help."],
    picture: (
      <div className="whitespace-nowrap">
        <Toast kind="error" action={{ label: "Free up space", onClick: () => {} }}>
          Your Mac is full.
        </Toast>
      </div>
    ),
  },
];

/** How Tangi talks, in one line. Also opens "Voice and words" in GUIDELINES.md. */
export const TONE_LINE = "Casual and clear, like a helpful friend. Never cheesy.";


export function Principles() {
  return (
    <Section title="Principles" intro={PRINCIPLES_LINE}>
      <div className="grid gap-3 sm:grid-cols-2">
        {PRINCIPLES.map((p) => (
          <div key={p.word} className="bg-app-box rounded-card flex flex-col p-6">
            <h3 className="tg-section-title">{p.word}</h3>
            {p.lines.map((x) => (
              <p key={x} className="text-ink-dull mt-1 text-sm">
                {x}
              </p>
            ))}
            <div className="bg-app mt-5 flex min-h-24 flex-1 items-center justify-center rounded-2xl p-4">{p.picture}</div>
          </div>
        ))}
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
6. Take everything from the package. Never copy a component, colour, CSS variable
   or style into this project, even to tweak it. A copy stops getting updates.
   If something doesn't fit, send it for review (step 7) instead.
7. If you build something the design system doesn't have, send it for review:
   npx tangi-design propose <id> --name "Name" --what "What it is." --picture screenshot.png

Later:
- To pull a new version and see what to change: npx tangi-design update
- To find anything that drifted from the system: npx tangi-design check`;

export function GetStarted() {
  return (
    <Page title="Get started">
      <Code>{AGENT}</Code>
      <Principles />
    </Page>
  );
}

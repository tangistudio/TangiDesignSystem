import { Chip } from "@tangi/design/react";
import { Page, Section } from "../ui";

const PRODUCT_PRINCIPLES: { title: string; body: string }[] = [
  {
    title: "Simple, fast and magical",
    body: "Fewer clicks, instant previews and hot reload across the board. Serious software should feel joyful and playful, never like a chore.",
  },
  {
    title: "Alive with motion and sound",
    body: "Thoughtful micro-motion and soft synthesized Web Audio chimes, pops and snips set Tangi apart from dry legacy apps — always respecting reduced motion with a Sound effects toggle.",
  },
  {
    title: "Visual-first for humans, docs for agents",
    body: "Show living previews and real before/after visuals instead of text walls. Offload deep details into folded sections or linked docs so AI agents read fast without adding mental load.",
  },
  {
    title: "Generous open source by default",
    body: "Build on open-source foundations and release generously under permissive licenses (MIT or Apache 2.0) with no strings attached.",
  },
  {
    title: "Self-diagnosing and visually verified",
    body: "Ship clear built-in diagnostics users can feed straight to their AI agent, and favour fast, lightweight screenshot checks to catch visual regressions.",
  },
  {
    title: "One shared system",
    body: "Every product references this system for design and product rules instead of copying them into local specs that drift over time.",
  },
];

const SWARM_ROLES: { role: string; tag: string; focus: string; output: string }[] = [
  {
    role: "CEOs (Sepideh & Nima)",
    tag: "Vision & taste",
    focus: "Set the North Star, creative taste and final call across every product, refining the swarm's skills over time.",
    output: "Direction, taste decisions and final approval",
  },
  {
    role: "Product Manager",
    tag: "Spec & milestones",
    focus: "Turns rough ideas into clear product specs, user personas (from non-technical consumers to makers and teams) and realistic release milestones.",
    output: "Product spec, scope and release timeline",
  },
  {
    role: "Product Designer",
    tag: "Visuals & feel",
    focus: "Crafts visual-first prototypes, motion and gentle sound using @tangi/design — cutting words and legacy chrome ruthlessly.",
    output: "Interactive prototypes and visual polish",
  },
  {
    role: "Software Architect",
    tag: "Tech & speed",
    focus: "Picks the lightest, most modern open-source stack; enforces hot reload, privacy, agent-readable diagnostics and fast visual checks.",
    output: "Architecture, stack choices and quality bar",
  },
  {
    role: "Researcher / Scientist",
    tag: "Evidence",
    focus: "Benchmarks competitors, licensing trade-offs (MIT / Apache 2.0 / GPL) and faster, lower-resource tooling before we build.",
    output: "Landscape briefs and technical recommendations",
  },
  {
    role: "Marketing & Storytelling",
    tag: "Launch",
    focus: "Shapes honest, jargon-free stories, live demos and ultra-simple install paths that people want to share.",
    output: "Positioning, demos and launch stories",
  },
];

const SKILLS: { name: string; path: string; summary: string }[] = [
  {
    name: "tangi-product-meta",
    path: "skills/tangi-product-meta/SKILL.md",
    summary: "Core Tangi product principles, open-source philosophy and the collaborative agent swarm protocol.",
  },
  {
    name: "tangi-app-icons",
    path: "skills/tangi-app-icons/SKILL.md",
    summary: "Soft flat clay app icons for macOS apps, extensions and the design system.",
  },
  {
    name: "tangi-doodles",
    path: "skills/tangi-doodles/SKILL.md",
    summary: "Editable hand-drawn SVG doodles in warm brown ink (light), cream ink (dark) and one brand-orange accent.",
  },
  {
    name: "tangi-illustrations",
    path: "skills/tangi-illustrations/SKILL.md",
    summary: "3D rendered Blender scenes and soft flat spot illustrations matched to the Tangi look.",
  },
];

export function ProductAndSkills() {
  return (
    <Page
      title="Product & skills"
      intro="The shared product principles, agent swarm roles and reusable skills behind every Tangi product."
    >
      <Section title="Core product principles" intro="The meta-spec shared across Tangi Voice, Tangi Tweak and every future product.">
        <div className="grid gap-3 md:grid-cols-2">
          {PRODUCT_PRINCIPLES.map((p) => (
            <div key={p.title} className="bg-app-box rounded-card flex flex-col gap-1.5 p-5">
              <h3 className="text-ink text-sm font-semibold">{p.title}</h3>
              <p className="text-ink-dull text-xs leading-relaxed">{p.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Agent swarm roles"
        intro="For every project, specialists draft in parallel, debate trade-offs and converge on one agreed plan for Sepideh and Nima."
      >
        <div className="grid gap-3 md:grid-cols-2">
          {SWARM_ROLES.map((r) => (
            <div key={r.role} className="bg-app-box rounded-card flex flex-col gap-2 p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-ink text-sm font-semibold">{r.role}</h3>
                <Chip tone="stone">{r.tag}</Chip>
              </div>
              <p className="text-ink-dull text-xs leading-relaxed">{r.focus}</p>
              <p className="text-ink-faint text-xs">Delivers: {r.output}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Skills in this system" intro="Shipped inside @tangi/design so every project and agent shares one source of truth.">
        <div className="bg-app-box rounded-card divide-app-line-soft divide-y">
          {SKILLS.map((s) => (
            <div key={s.name} className="flex flex-col gap-1 px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-ink text-sm font-semibold">{s.name}</span>
                <code className="bg-app text-ink-dull rounded-md px-2 py-0.5 font-mono text-xs">{s.path}</code>
              </div>
              <p className="text-ink-dull text-xs leading-relaxed">{s.summary}</p>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  );
}

# Tangi Design and Product System

The single source of truth for how every Tangi product is shaped, built, styled, animated and spoken: core product principles, agent swarm roles, reusable skills, colour, type, shape, icons, components, the tangerine mascot and the words we use. It was extracted from Tangi Voice (the "Opening plain notes" screen is the reference look).

```
tokens/tokens.json      ← the source of truth: every colour, font, size, radius, shadow, motion value
GUIDELINES.md           ← how to use the design system (people and AI agents read this)
skills/                 ← reusable agent skills, including tangi-product-meta (product principles & swarm roles)
specs/                  ← living product specs for every Tangi product (e.g. specs/tangi-tweak.md)
src/css/                ← base + component styles (tg-* classes)
src/react/              ← React components, icons (+ the full Hugeicons set with filled variants), theme hook, the tangerine mascot
assets/                 ← logo, small tangerine, fruit & vegetable avatars
dist/                   ← built output that projects install (committed, so Git installs need no build step)
showcase/               ← live docs with a side navigation: `pnpm dev`
bin/tangi-design.mjs    ← the CLI projects use to stay in sync
templates/              ← the instructions block the CLI writes into each project's AGENTS.md
```

## See it

```sh
pnpm install
pnpm dev        # http://localhost:5199: foundations, every component, all icons, mascot, avatars, words; light + dark
```

## How syncing works

```
            Tangi Design System (this repo, source of truth)
            edit → CHANGELOG "Unreleased" → pnpm release minor → tag v0.2.0 → push
                                   │
             ┌─────────────────────┼─────────────────────┐
             ▼                     ▼                     ▼
       Tangi Voice           Landing page            Next app …
   "@tangi/design":       npx tangi-design update  (in each project, when you say
   "github:…#v0.1.0"      → installs v0.2.0, refreshes AGENTS.md, prints migration notes)
```

1. **Change the system here.** Edit `tokens/tokens.json`, the CSS or components. Run `pnpm dev` to see it. Add a line to `CHANGELOG.md` under **Unreleased** (and a **Migration:** line if projects need to change code).
2. **Release.** `pnpm release patch` (fixes), `minor` (new things) or `major` (breaking). This bumps the version, rebuilds `dist/`, commits, tags `vX.Y.Z` and pushes.
3. **Pull it into a project.** In the project, ask your agent "pull the latest Tangi design system", or run `npx tangi-design update` yourself. It installs the newest tag, refreshes the project's `AGENTS.md`, and prints the changelog since the project's old version so the agent can apply the migrations.

Projects pin an exact version, so a change here never surprises a project until you pull it there.

### Staying consistent

`npx tangi-design check`, run in a project, reports:
- whether it's connected, behind the newest version, or has changes since it last synced that it hasn't applied (with the changelog);
- drift, with file:line: hard-coded colours (and the token each probably is), default Tailwind palette classes, other icon libraries, web fonts.

It exits 1 when anything is off, so it can run before commits or in CI (`--json` for scripts). It also works in a project that isn't connected yet: `node "/Users/sepidehsabour/Tangi Design System/bin/tangi-design.mjs" check`. Deliberate exceptions get a `tangi-exception: why` comment; illustration or experiment folders go under `"tangiDesign": { "ignore": [...] }` in the project's package.json.

Each project can also have a scheduled agent check-up (an Automation in VS Code Agents) that runs the check every morning and reports back.

Each project's `AGENTS.md` gets a managed block (from `templates/AGENTS.project.md`) telling any AI agent working there to follow `GUIDELINES.md`, use the tokens and components, never fork the system, and how to update. If `.github/copilot-instructions.md` or `CLAUDE.md` exist, they get the block too.

## Use it in a project

### 1. Install

From GitHub (recommended; the repo can be private, since installs use your own git credentials):

```sh
pnpm add github:saboursepideh/tangi-design-system#v0.1.0
```

Or straight from this folder on your Mac while trying things out. `link:` means the project always sees your latest edits, with no releases:

```sh
pnpm add "@tangi/design@link:/Users/sepidehsabour/Tangi Design System"
```

### 2. Add the styles

Tailwind v4 (Tangi Voice's setup):

```css
/* src/index.css */
@import "tailwindcss";
@import "@tangi/design/tailwind.css";
```

You get the Tangi theme classes (`bg-app`, `bg-app-box`, `text-ink`, `text-ink-dull`, `border-app-line`, `bg-accent/15`, the palette's `bg-green-faint` / `text-blue-ink`, `rounded-card`, `font-note`, `shadow-dialog`, `brown-card`, `page-title`, …), a `dark:` variant that follows the Tangi theme, and the base and `tg-*` component styles.

No Tailwind? Import the plain CSS instead: `import "@tangi/design/styles.css";` and use `var(--tangi-accent)` and the `tg-*` classes.

### 3. Use components, icons and the mascot

```tsx
import { Button, StartPill, PageHeader, EmptyState, TangiPair, Microphone, UploadSimple, useTheme } from "@tangi/design/react";

<TangiPair height={93} />
<h1 className="tg-page-title">Let's clone your voice.</h1>
<StartPill icon={Microphone} label="Record" />
<Button variant="primary">Make it</Button>
```

Any of the ~6,000 Hugeicons, with a filled variant: `import { Icon, Calendar03Icon } from "@tangi/design/icons"` then `<Icon icon={Calendar03Icon} variant="filled" />`.

Named icons only (for an app's own `icons.tsx`, or a Phosphor alias for third-party components): `export * from "@tangi/design/react/icons";`. With hover fills, include their CSS: `@tangi/design/icons.css` (already in `styles.css` / `tailwind.css`).

Tokens in JS (canvas, charts, native shells): `import { tokens, cssVar } from "@tangi/design/tokens"`; illustration colours and palettes for drawings: `import { ART } from "@tangi/design/tokens"`. Assets: `@tangi/design/assets/logo.svg`, `@tangi/design/assets/avatars/pear.svg`.

### 4. Theme

Light is the default. Dark is `class="tangi-dark"` (or `data-theme="dark"`) on `<html>`. The `useTheme()` hook handles light, dark and system, and remembers the choice. To avoid a flash on load, inline `themeScript` (exported from `@tangi/design/react`) in `<head>`.

### 5. Hook up the agents

```sh
npx tangi-design sync
```

Adds the Tangi block to the project's `AGENTS.md`. Run it once; `update` keeps it fresh afterwards.

## Moving Tangi Voice onto the package

Tangi Voice currently keeps its own copy (`src/tangi.css`, `src/icons.tsx`, `src/app/mascot`, `src/app/kit.tsx`). Token and class names are identical, so it can switch over gradually:

1. Install the package, then replace the token blocks in `src/tangi.css` with `@import "@tangi/design/tailwind.css";` after the Spacedrive import. Keep app-specific rules (`.recording-button`, `.name-hint`, …).
2. Point `@/icons` at `@tangi/design/react` (same icon names), then the mascot and kit components.
3. Run `npx tangi-design sync`.

## Working on the system

- `pnpm build`: tokens → `dist/` (CSS variables, Tailwind theme, JS), then compile the React components. Commit `dist/`.
- `pnpm check`: build, typecheck and a production build of the showcase.
- `pnpm release patch|minor|major`: see above.
- `ideas/`: parked ideas for each app (`ideas/tangi-voice.md`), with what we know so far. Not part of the package.

## Credits

Icons are [Hugeicons](https://hugeicons.com) Stroke Rounded, the free MIT-licensed set; see [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md). Only the free icons may be used here: Hugeicons Pro can't be redistributed.

## License

Not decided yet. The likely shape: the code open source, the Tangi name, the tangerines and the fruit friends kept as Tangi's own.

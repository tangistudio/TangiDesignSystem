# Changelog

Every release of the Tangi design system. Projects read this when they run `npx tangi-design update`, so each entry says what changed and, when a project has to change code, a **Migration** line telling it exactly what to do.

## Unreleased

## 0.3.0 · 2026-10-23

- `tangi-design check`: reports whether a project is connected, behind, or has changes it hasn't applied yet, plus drift (hard-coded colours with the token they probably are, default Tailwind palette classes, other icon libraries, web fonts) with file:line. Exits 1 when anything is off; `--json` for scripts. Works in projects that aren't connected yet: `node "<design system>/bin/tangi-design.mjs" check`.
- Exceptions: a `tangi-exception: why` comment on or above a line, or `"tangiDesign": { "ignore": ["src/illustrations/**"] }` in package.json.
- `tangi-design update` now lists every change since the version recorded in the project's AGENTS.md block, so linked (`link:`) projects see what they still need to apply.
- **Migration:** run `npx tangi-design update` to refresh the AGENTS.md block (it now mentions `check`), then `npx tangi-design check` and fix or mark what it finds.

## 0.2.0 · 2026-10-22

- New colour `ink-warning` (`text-ink-warning`, `var(--tangi-ink-warning)`): darker orange for warning text, AA on Apricot; light #a84a00, dark #ffa45c. Same as Tangi Voice's `--tangi-text-warning`.
- New icon `House` (Hugeicons Home01).
- **Migration:** none. Projects that hard-coded a warning-text orange can switch to `text-ink-warning`.

## 0.1.0 · 2026-10-22

First release, extracted from Tangi Voice (the "Opening plain notes" screen is the reference).

- Tokens in `tokens/tokens.json`: 56 themed colours (light "Apricot", dark "Mocha"), brand/illustration colours, fonts, type scale, radii, shadows, motion. Names match Tangi Voice's Tailwind classes (`bg-app`, `text-ink`, `bg-accent`, …).
- CSS: `@tangi/design/tailwind.css` (Tailwind v4 theme + styles) and `@tangi/design/styles.css` (plain CSS, no Tailwind).
- React (`@tangi/design/react`): `Button`, `Tile`, `Panel`, `Card`, `PageHeader`, `EmptyState`, `SpeechBubble`, `Keys`, `Waveform`, `ConfirmButton`, the Hugeicons icon set, `useTheme`/`applyTheme`, and the tangerine mascot (`TangiPair`, `Tangi`, `VoiceBars`) in the plain-notes look.
- Assets: logo, small tangerine, 64 fruit and vegetable avatars (plus the opening and review pictures from Tangi Voice).
- `tangi-design` CLI: `sync` (agent instructions in `AGENTS.md`), `update` (pull the newest release), `info`.
- **Migration:** to adopt, follow "Use it in a project" in the README.

# Changelog

Every release of the Tangi design system. Projects read this when they run `npx tangi-design update`, so each entry says what changed and, when a project has to change code, a **Migration** line telling it exactly what to do.

## Unreleased

## 0.1.0 · 2026-10-22

First release, extracted from Tangi Voice (the "Opening plain notes" screen is the reference).

- Tokens in `tokens/tokens.json`: 56 themed colours (light "Apricot", dark "Mocha"), brand/illustration colours, fonts, type scale, radii, shadows, motion. Names match Tangi Voice's Tailwind classes (`bg-app`, `text-ink`, `bg-accent`, …).
- CSS: `@tangi/design/tailwind.css` (Tailwind v4 theme + styles) and `@tangi/design/styles.css` (plain CSS, no Tailwind).
- React (`@tangi/design/react`): `Button`, `Tile`, `Panel`, `Card`, `PageHeader`, `EmptyState`, `SpeechBubble`, `Keys`, `Waveform`, `ConfirmButton`, the Hugeicons icon set, `useTheme`/`applyTheme`, and the tangerine mascot (`TangiPair`, `Tangi`, `VoiceBars`) in the plain-notes look.
- Assets: logo, small tangerine, 64 fruit and vegetable avatars (plus the opening and review pictures from Tangi Voice).
- `tangi-design` CLI: `sync` (agent instructions in `AGENTS.md`), `update` (pull the newest release), `info`.
- **Migration:** to adopt, follow "Use it in a project" in the README.

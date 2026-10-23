# Tangi design guidelines

The rules every Tangi project follows, for people and for AI agents. The values themselves live in [`tokens/tokens.json`](./tokens/tokens.json); this file explains how to use them. The reference for the whole look is Tangi Voice's opening screen ("Opening plain notes"): see the **Signature screen** in the showcase (`pnpm dev`).

## 1. The feel

Warm, calm, a little playful. Like a sunny kitchen, not a cockpit.

- **One accent.** Tangerine (`accent`) is the only brand colour in the UI. Everything else is warm cream (light "Apricot") or coffee brown (dark "Mocha").
- **Soft and flat.** Generous radii, pill buttons, tinted icon wells, no drop shadows on controls, no gradients on components.
- **Quiet screens, one clear next step.** Big bold title, one short subtitle, one primary action. Explain with the mascot and the copy, not with chrome.
- **Local and friendly.** System fonts, nothing loaded from the internet, nothing that feels corporate.

## 2. Colour

Always use the semantic token, never a hex value. Tailwind: `bg-app`, `text-ink-dull`, `border-app-line`, `bg-accent/15`. CSS: `var(--tangi-app)`. The showcase lists every token, what it's for and which components use it.

**Core tokens** (use these in new code):

| Job | Token |
| --- | --- |
| Page background | `app` |
| Raised: cards, panels, inputs, buttons, menus, dialogs, tiles | `app-box` with an `app-line` border |
| Sunken: wells, tracks, segmented and progress backgrounds | `app-dark-box` |
| Sidebar | `sidebar`, with `sidebar-line` for its borders |
| Hover / selected / pressed | `app-hover` / `app-selected` / `app-active` |
| Borders / strong lines and dividers | `app-line` / `app-divider` |
| Primary text / secondary / hints | `ink` / `ink-dull` / `ink-faint` |
| Warning text | `ink-warning` |
| Primary action, focus ring, selection | `accent` (hover `accent-faint`, pressed `accent-deep`), text on it `on-accent` |
| Stop / live recording | `recording` |
| Icon wells and soft highlights | `accent` at 15% (`bg-accent/15 text-accent`) |
| Big feature card | `brown` (`<Card>` / `brown-card`) |
| Success / warning / error / info | `status-*` (the palette's green / amber / red / blue), only to signal meaning |

**Aliases.** Older names (`app-input`, `app-button`, `app-overlay`, `app-darker-box`, `sidebar-*`, `menu-*`, `bubble`, `card-ink`, …) still work but point to a core token. Don't use them in new code; the showcase's Surfaces page lists what each one points to.

**Palette** for tags, projects, charts and categories: `red`, `orange`, `amber`, `green`, `teal`, `blue`, `purple`, `pink`, `cocoa`, `stone`, each in three steps: `{hue}-faint` (tinted background), `{hue}` (fill: dots, bars, chips) and `{hue}-ink` (text and icons, AA on the page, cards and its own faint). Tailwind `bg-green-faint text-green-ink`, CSS `var(--tangi-green)`, React `tone="green"`. They're computed to sit with the brand; never pick a hex instead.

- Tangerine stays the only action colour. Don't make a button blue or green to make it stand out.
- `ink-faint` is never used for instructions someone has to read.
- Brand colours (`tangerine`, `leaf`, `paper`, `espresso`, `burnt`, …) are for illustration and marketing pages, not UI chrome.
- Both themes must work. Test every screen in light and dark (`class="tangi-dark"` on `<html>`).

## 3. Type

System fonts only (`font-sans`); nothing is bundled or downloaded.

| Use | Style |
| --- | --- |
| Screen title | `.tg-page-title` / `page-title`: 36 px, 700, −0.05em tracking. One per screen. |
| Subtitle under it | `.tg-page-subtitle` / `page-subtitle`: 18 px, `ink-dull`. One short sentence. |
| Section heading | `.tg-section-title`: 20 px, 700 |
| Body, scripts | 18 px (`text-lg`) for reading; 16 px for UI text |
| Controls | 14–16 px, weight 500 |
| Section labels | `.tg-label`: 12 px caps, `ink-faint` |
| Mascot asides, captions | `font-note` (thin handwriting) or `font-hand` (marker). Never for instructions. |
| Landing-page headline | `.tg-display` (native serif). Marketing pages only. |

Headings are sentence case and end with a full stop when they are a sentence ("Let's clone your voice.").

## 4. Shape, space and layout

- Radii: `rounded-sm` 4 px for chips, counts and checkboxes; `rounded-md` 12 px for inputs, selects, segmented controls and nav items; `rounded-lg` 16 px for board cards and day buttons; `rounded-xl` 22 px for buttons and icon wells (a 38 px button becomes a pill); `rounded-card` 24 px for panels and dialogs; `rounded-2xl` 28 px for tiles, bubbles and the feature card.
- Spacing follows Tailwind's 4 px scale. Panels pad 20 px; dialogs 24 px; screens 24–32 px.
- Centre focused flows (onboarding, empty states) in a column of `max-w-2xl`–`max-w-3xl`. Lists and settings can use `max-w-5xl`.
- Buttons are flat. Only floating layers (dialogs, menus, a card being dragged) get a shadow (`shadow-dialog`).

## 5. Components

Use `@tangi/design/react` before building anything. Without React, the same look is available as `tg-*` classes.

- **Button** (`tg-button`): `primary` for the single next step, `secondary` for everything else, `recording` only for Stop, `ghost` for toolbar/icon actions, `danger` only inside a confirm. Icon goes before the label, except a forward arrow after it ("Make it →").
- **Tile** (`tg-tile`): a big choice between a few ways to start (Record / System audio / Upload). 20 px icon in a 40 px tinted well, optional one-line description.
- **Panel** (`tg-panel`), **Card** (`tg-card`), **PageHeader**, **EmptyState** (with the tangerines), **SpeechBubble**, **Keys** (shortcut hints like ⌘↵), **Waveform**, **ConfirmButton** (asks "Sure?" instead of a native confirm dialog).
- **Forms:** `Field` (label, optional, hint or error) around `Input`, `Textarea`, `Select`; `SearchField`; `Checkbox`; `Switch`. Focus is a tangerine border and soft ring, never browser blue.
- **Pickers:** `Segmented` for a few views of the same content (By project / By day / Board); `DayPicker` for a week of days (today in tangerine, the picked day tinted); `Select` for one of many.
- **Content:** `List` + `ListRow` (leading checkbox, label, trailing meta), `Board` + `BoardColumn` + `BoardCard`, `Chip` (dates, tags, statuses; `variant="accent"` for Today, `tone` for a palette colour), `Count` ("0/7"), `Dot` (project colour), `Progress`.
- **Overlays:** `Dialog` (eyebrow, title, fields, footer with a quiet destructive action on the left, Cancel and the primary on the right). Escape and clicking outside close it.
- Destructive actions confirm inline ("Sure?") rather than in a modal.

## 6. Icons

One set: **[Hugeicons](https://hugeicons.com) Stroke Rounded**, the free MIT-licensed set, all of it (about 6,000 icons). Never add Hugeicons Pro icons: they can't be redistributed. 16 px default with a 1.8 stroke; 20 px inside tiles and big buttons. Never mix in another icon library.

- Everyday icons by name from `@tangi/design/react` (`Microphone`, `Play`, `UploadSimple`, …). Mic, play, pause, stop, sparkle and laptop fill in on hover.
- Any other icon from `@tangi/design/icons`: `<Icon icon={Calendar03Icon} />`. Find it in the showcase's Icons page.
- Filled versions: `variant="filled"` on either. They're generated (closed shapes filled, details cut out), so about two thirds of the set have one; the rest become a bolder line. Use filled for the selected state of a nav item or toggle, not for decoration. If a filled icon looks wrong, report it so the system can add a hand-drawn override.

## 7. The tangerines

The Tangi pair (`<TangiPair />`) is the face of the brand. The default look is the "plain notes" one: no outlines, curved leaf veins, peel dots.

- Use them for first runs, empty states, loading and celebrations, not as decoration on every screen.
- Scenes: `idle` (default; eyes follow the pointer), `watch` (loading), `listen` (reacting to a level), `cheer` (done!), `record` (with the mic).
- They talk in `SpeechBubble`s in the handwriting font: short, one idea per bubble, taking turns.
- Avatars are fruit and vegetable friends drawn in the same style (`@tangi/design/assets/avatars/`). Don't draw new characters in another style.

## 8. Motion

- Ease `--tangi-motion-ease` (`cubic-bezier(0.4, 0, 0.2, 1)`); 100 ms for colour changes, 150 ms for hovers, 350 ms for things entering, staggered by 70 ms.
- Things enter by fading up ~10 px. Dialogs spring in from scale 0.94.
- Honour `prefers-reduced-motion`: drop movement, keep fades.

## 9. Voice and words

Tangi talks like a warm, slightly cheeky friend who keeps things short.

- **Short and plain.** "Type. Pick a voice. Go." Not "Enter your text, select a voice model and initiate generation."
- **Second person, active.** "Write a line first." "Talk like you're chatting with a friend."
- **A wink, not a stand-up set.** One light fruit pun at most per screen ("Peel you later!", "Adding a little zest…"). Never in errors or anything serious.
- **Honest and calm about problems.** Say what happened and what to do: "The original recording for this voice wasn't kept."
- **Sentence case everywhere**, including buttons ("Start recording", "Make it"). Use real ellipses (…) for in-progress states: "Generating…".
- **Privacy is a feature; say it plainly:** "No accounts, no cloud, no tracking."

Words we use, consistently across every app:

| Say | Not |
| --- | --- |
| Tangi (the brand), the tangerines (the mascots) | Tangi AI, the bot, the assistant |
| voice | model, voice model, clone model |
| make (a voice), generate (audio) | train, fine-tune, synthesize |
| record, upload | capture, ingest, import (for audio from the user) |
| script | prompt, input text |
| project | workspace, document |
| Delete … ? → Sure? | Are you sure you want to permanently delete…? |

## 10. Accessibility

- Text on `app`/`app-box` uses `ink` or `ink-dull`; `ink-faint` only for non-essential hints.
- Every icon-only button has an `aria-label`. Decorative mascots are `aria-hidden` (they are by default).
- Visible focus everywhere (`:focus-visible` is a 2 px tangerine ring by default; don't remove it).
- Hit targets at least 32 px; primary actions 38 px+.

## Changing the system

Something missing or wrong? Change it **here**, in the Tangi Design System repo, not in a project: edit `tokens/tokens.json` or the components, note it in `CHANGELOG.md` under *Unreleased* (with a **Migration** line if projects must change code), and release. Projects then pull it with `npx tangi-design update`.

# Tangi design guidelines

The rules every Tangi project follows, for people and for AI agents. The values themselves live in [`tokens/tokens.json`](./tokens/tokens.json); this file explains how to use them. The showcase (`pnpm dev`) shows all of it.

**Take everything from the package; never copy it.** Projects import components, tokens and styles from `@tangi/design`. Never keep your own copy of a component, a colour list, `--tangi-*` values or the package CSS, not even to tweak it: a copy stops getting updates and slowly drifts. If something doesn't fit, propose a change (`npx tangi-design propose`) instead.

## 1. Character

Calm, warm and clear. Tangi is the brand and the two tangerines are its face. These four principles are how every Tangi app should feel and how it talks (the showcase shows the same words):

- **Simple.** Fewer clicks, fewer steps, less to think about. Remember people's choices and show less.
- **Playful.** Fun, casual and clear. Talk like a friend: say "you" and keep it short.
- **Warm.** Soft colours, round corners, friendly words. No cold greys and no corporate feel.
- **Helpful.** Say what happened and how to fix it. Plain words. Tech words only when they help (in developer tools).

How it looks: soft and flat (generous radii, pill buttons, tinted icon wells, no shadows on controls), system fonts, nothing loaded from the internet.

## 2. Colour

Always use the semantic token, never a hex value. Tailwind: `bg-app`, `text-ink-dull`, `border-app-line`, `bg-accent/15`. CSS: `var(--tangi-app)`. The showcase lists every token, what it's for and which components use it.

**Colour themes and grey tones.** Apps offer ten themes: Tangi (the default), Blue, Teal, Green, Amber, Red, Pink, Purple, Stone and Cocoa. A theme only changes the accent family, taken from its hue's palette steps (600/700/800 in light, 400/300/500 in dark), so every hover, selection and focus follows it. Grey tones change the surfaces, lines and text behind it: Soft (the default for the colour themes), Neutral or Warm; Tangi keeps its own warm surfaces unless a tone is picked. Turn them on with `data-tangi-theme="blue"` and `data-tangi-greys="neutral"` on `<html>` (or any subtree); `tokens.themes` lists them with each theme's accent for theme tiles. Never set `--tangi-*` colours yourself to make a theme.

**Brand colours.** Tangerine is the brand colour: `accent-bright` (#FF9043, `orange-400` in the palette) on illustrations, the little drawings in tiles and splash screens. **Splash screens** fill with `splash` (the brand tangerine), peel through a `splash-pith` ring (tangi-200) and spray `splash-juice` (tangi-300) and `leaf` drops; never the deeper `accent`. **Walkthroughs** (first-run setup, the record tips) are decoration too: their doodles are ink with one touch in the theme's `accent` (`TipDoodle`, like the empty-state doodles), their hand-drawn tile outlines are `app-line` and their step dots `accent-bright`; their icons, focus rings, recording bars and buttons stay `accent`. It doesn't pass contrast, so anything people must see uses the deeper `accent` (#E0702F light, #F59A68 dark; `orange-500`). It only carries ticks, toggles, picks, focus and progress, never words: white ticks on it pass 3:1 (`on-pick`); its states are `accent-faint` (hover), `accent-deep` (pressed) and `on-accent` (text on it: dark brown). Ticks on an accent dot (`Picked`, checkboxes) use `on-pick` (white in light). Stop recording's text is `on-recording` (always cream). The page is `app`: #FBF8F3 in light (with white cards) and #1E1B1A in dark (with #292625 cards). Light and dark come with ten colour themes and three grey tones (below). For small accent text use `.tg-accent-ink` (a deeper orange in light). The mascot's own colours (`tangerine`, `tangerine-light`, `leaf`, `leaf-dark`, `mascot-ink`) are only for drawing the mascot. **Landing pages use the same design as the apps:** the same colours, type and components. The old marketing colours (`paper`, `espresso`, `burnt`) are kept so nothing breaks but don't use them in new work.

**Core interface tokens** (use these in new code):

| Job | Token |
| --- | --- |
| Page background | `app` |
| Raised: cards, panels, inputs, buttons, menus, dialogs, tiles | `app-box` with an `app-line` border |
| Sunken: wells, tracks, segmented and progress backgrounds | `app-dark-box` |
| App frame (like Tangi Voice) | The nav sits on the page colour (`.tg-frame`, `app`), not a darker sidebar. The page is an inset panel in the same colour with no edge (`.tg-page-panel`: `app`, `radius-card`); the space around it is what sets it apart. White cards (`app-box`) sit on it. `sidebar` is only for a classic full-height sidebar. |
| Hover / selected / pressed: one of each, everywhere (buttons, menus, rows, pickers, the current page) | `app-hover` (a light wash of the accent: 7% light, 9% dark) / `app-selected` (accent 15% light, 18% dark) / `app-active` (accent 28%). A whole card on hover uses `app-card-hover` (10% / 12%, `.tg-card-hover`), a step stronger so it shows on a big surface. All are see-through and mixed from `--tangi-accent`, so they work on the page, cards and menus alike and follow the colour theme. A picked row also gets the `Picked` mark: pointing should never look like choosing. **The picked thing's icon is the accent** (the current page, a picked row, the selected tab or segment); pictures keep their own colours. |
| Controls ("Even"): secondary buttons, pickers, segmented tracks, the off switch | one shared fill, a little ink into the surface: ink 9% on the page (hover 14%), ink 6% on cards (hover 10%). Automatic; see Button. |
| Borders / strong lines and dividers | `app-line` / `app-divider` |
| Primary text / secondary / hints | `ink` / `ink-dull` / `ink-faint` |
| Lines | `app-line` for anything people must see the edge of: outline buttons, pickers, inputs, cards, menus. `app-line-soft` (60% of it) for quiet lines: dividers between rows and the resting edge of picture tiles. `app-divider` only for handles and empty checkboxes. |
| Selection, ticks, toggles, focus ring, progress | `accent` (hover `accent-faint`, pressed `accent-deep`), text on it `on-accent`. The main button is ink, not accent. |
| Decoration only: illustrations, the dots and pills inside little drawings (layout tiles), the Tangi theme tile's swatch, splash screens | `accent-bright` (#FF9043, the brand tangerine), ticks on it `on-accent-bright` (white). It doesn't pass contrast on purpose, so never use it for words, icons, buttons, toggles, checkboxes, the ring on a pick or anything people must see; use `accent` there. Icon wells: `accent` at 15% behind an `accent` icon. |
| Cards and panels | `app-box` with an `app-line` edge, no shadow (`<Panel>` / `<Card>`) |
| Success / warning / error / info | `status-*`, only to signal meaning. Success and error are the palette's green and red one step stronger (600 light, 400 dark) so they read clearly; warning and info are amber and blue. |

**Aliases.** Older names still work. Most point to a core token; a few (`app-light-box`, `app-button`, `app-input`, `app-focus`, `app-darker-box`, `app-frame`, `app-slider`, `sidebar-divider`, `sidebar-shade`, `brown-soft`, `card-ink`, `menu-shade`) now carry their own tuned values per theme, as Tangi Voice ships them. Don't use them in new code:

| Core token | Older names that point to it |
| --- | --- |
| `app-box` | `app-light-box`, `app-overlay`, `app-input`, `app-button`, `app-focus`, `sidebar-box`, `sidebar-shade`, `menu`, `bubble` |
| `app-dark-box` | `app-darker-box`, `app-overlay-shade`, `app-slider` |
| `app-selected` | `row-selected`, `app-selected-item`, `sidebar-selected`, `menu-selected` |
| `app-divider` | `app-frame`, `app-explorer-scrollbar` |
| `ink` | `sidebar-ink`, `menu-ink`, `card-ink` |
| `ink-dull` | `sidebar-ink-dull`, `bubble-ink` |
| `ink-faint` | `sidebar-ink-faint`, `menu-faint` |
| `sidebar-line` | `sidebar-divider` |
| `app-hover` | `row-hover`, `sidebar-button`, `menu-hover` |
| `app-line` | `menu-line`, `outline-line` |
| `brown` | `brown-soft` |

**Palette ramps** for illustration, marketing and charts: each hue below from `100` to `900`, the same in both themes (`bg-blue-300`, `var(--tangi-blue-300)`). Tailwind's default palette is switched off, so these and the tokens above are the only colours.

**Interface tones** for tags, projects and categories: `red`, `orange`, `amber`, `green`, `teal`, `blue`, `purple`, `pink`, `cocoa`, `stone`, each in three steps: `{hue}-faint` (tinted background), `{hue}` (fill: dots, bars, chips) and `{hue}-ink` (text and icons, AA on the page, cards and its own faint). Tailwind `bg-green-faint text-green-ink`, CSS `var(--tangi-green)`, React `tone="green"`. They're computed to sit with the brand; never pick a hex instead.

- Tangerine stays the only action colour. Don't make a button blue or green to make it stand out.
- `ink-faint` is never used for instructions someone has to read.
- Both themes must work. Test every screen in light and dark (`class="tangi-dark"` on `<html>`).

## 3. Type

System fonts in the apps (`font-sans`, `font-mono`): SF Pro and SF Mono on a Mac, Segoe UI and Consolas on Windows, the desktop's font and DejaVu Sans Mono on Linux, with Shabnam built into every font for Farsi letters. Landing pages add Bricolage Grotesque for headlines (`font-display`) and DM Sans for the text under them (`font-landing`); both ship in `assets/fonts` and only download where they're used. Handwriting is `font-note`: Pangolin, the same on every computer, in the apps and on landing pages. Fonts are shipped with the package; nothing is downloaded. **A text style is just a size and a weight from the scale** (page title 36/700, section heading 20/700, subtitle 18/400, UI text 15/500, hint 13/400, label 13/600 caps). **Only sizes from the scale** (`text-*` / `var(--tangi-text-*)`): no px font sizes. `npx tangi-design check` flags them.

| Use | Style |
| --- | --- |
| Screen title | `.tg-page-title` / `page-title`: 36 px, 700, −0.025em tracking ("Natural"). One per screen. 30 px (and a 16 px subtitle) when the page is narrower than 34 rem. |
| Subtitle under it | `.tg-page-subtitle` / `page-subtitle`: 18 px, `ink-dull`. One short sentence. |
| Section heading | `.tg-section-title`: 20 px, 700, −0.01em. Other headings −0.015em. |
| Reading text, scripts | 18 px (`text-lg`) for long reading; 16 px (`text-base`) for dialog bodies |
| UI text | 15 px (`text-sm`): labels, descriptions, settings rows and their hints, toasts, default buttons |
| Compact controls | 14 px (`text-md`): md and sm buttons, tabs, tree and table rows. Buttons and controls are weight 500. |
| Captions and hints | 13 px (`text-xs`): hints under fields, meta, chips, counts, table headers |
| Section labels | `.tg-label`: 13 px caps, `ink-faint` |
| Keyboard keys, log levels | 11 px (`text-tiny`). Nothing else this small. |
| Mascot asides, speech bubbles | `font-note`, the one handwriting style. Never for instructions. (`font-hand` is an old name; don't use it in new work.) |
| Other languages (Farsi) | Every Tangi font has Shabnam built in for Farsi letters only (shipped in `assets/fonts`, loads only when Farsi is on screen), so dialogs, menus, toasts and handwriting get it with nothing to wrap. Arabic and other Arabic-script languages (`lang="ar"`, `"ur"`…) keep the system font. The fonts come with `styles.css` / `tailwind.css`; an app that loads neither imports `@tangi/design/fonts.css`. Anything people type or name gets `dir="auto"`; text you know is Farsi gets `lang="fa" dir="rtl"`. Pause pills and shortcut keys stay left to right inside it on their own. A size or number with a unit that the app adds to Farsi text goes in `LtrPill` or it flips ("GB 4.5"). For text people typed, show it with `ScriptText` or `keepNumbersLtr(text)`: they find every "4.5 GB" and keep it in order, without changing the text itself. An editor that draws its own spans uses `numberRuns(text)`. |
| Landing-page headline | `.tg-display` (native serif). Marketing pages only. |

Headings are sentence case and end with a full stop when they are a sentence ("Let's clone your voice.").

## 4. Shape, space and layout

- Radii: pick by job, never by eye. `rounded-sm` 4 px for checkboxes and tiny drawings; `rounded-tag` 10 px for the pause and feeling pills inside text (8 px on each side); fully round (`rounded-pill`) for every small label on its own (chips, tags, counts, "Said your way"); **every control you click or type in is fully round** (`rounded-full`): buttons, picker pills, segmented controls, inputs, selects, search, nav items and tabs; `rounded-md` 12 px only for a box you write several lines in; `rounded-lg` 16 px for board cards and day buttons; `rounded-xl` 22 px for buttons and icon wells (a 36 px button becomes a pill); `rounded-card` 24 px for every big surface: panels, cards, dialogs, tiles and bubbles (`rounded-2xl` is an old name for it); `rounded-full` also for progress, switches and dots. **Two elevations only:** flat (a line, no shadow) for anything on the page and floating (`shadow-float`) for menus, pickers, dialogs, confirm dialogs and toasts. In dark, floating things sit on `app-light-box` with a thin light edge (part of `shadow-float`), because a black shadow barely shows on a near-black page.
- Spacing follows Tailwind's 4 px scale. Panels pad 20 px; dialogs 24 px; screens 24–32 px.
- Centre focused flows (onboarding, empty states) in a column of `max-w-2xl`–`max-w-3xl`. Lists and settings can use `max-w-5xl`.
- **Step flows** (first run, recording): a quiet **Home** link at the top centre leaves the flow; **Back** sits beside the main button and goes one step back.
- **Elevation has three levels.** On the page: a line, no shadow (panels, cards, settings, tooltips, buttons). Above the page: `shadow-float` for everything that opens and closes (menus, pickers, popovers, dialogs, toasts, a card being dragged). Always over content: `shadow-bar`, a little more lift, for a bar that stays over the page (the dock, a clip bar). No other shadows; `shadow-dialog`, `shadow-confirm` and `shadow-toast` are old names for float.

## 5. Components

Use `@tangi/design/react` before building anything. Without React, the same look is available as `tg-*` classes.

- **Button** (`tg-button`): six kinds, no others. `primary` (ink: dark in light mode, light in dark mode; never the theme colour) for the one next step on a screen, Stop recording included. `secondary` for everything else, "Keep it" included. `outline` (no fill, an `app-line` ring) for a quieter choice straight on the page; its hover is neutral, secondary's grey fill under the line, never the accent wash. `ghost` for toolbars and icon buttons. `link` (accent text) for an action inside a sentence. `danger` (soft red) for deleting, in a confirm; `danger-solid` only for the rare loud case. Each kind comes plain, with an icon or disabled. **Secondary is fill only, outline is line only**, so the two never look alike; secondary's fill is a little ink into whatever it sits on (9% on the page, 6% on `app-box` surfaces; add `tg-on-box` to a custom card). **Icon before the words** (it says what the action is); **after** only for an arrow or caret that means next or opens ("Make it →", "Next →"). **Two buttons together:** the other one first, the main one last on the right (Later, Update now). Always pill-rounded. Sizes: `lg` 36 px (15 px text, the default), `md` 34 (14 px), `sm` 30, `xs` 24; square icon buttons match the text button beside them: `icon-lg` 36 (next to `lg`), `icon` 34 (`md`), `icon-sm` 30 (`sm`), `icon-xs` 24 (`xs`), all with an 18 px icon (14 px at 24). An icon button next to a text button is always the same size, so they line up. **`ButtonGroup`** joins separate actions on the same thing (Export | Duplicate | Delete); to pick one of a few, use `Segmented`. The old `soft` and `recording` names still work and now look like secondary and primary.
- **Tile** (`tg-tile`): a big choice between a few ways to start (Record / System audio / Upload). 20 px icon in a 40 px tinted well, optional one-line description.
- **Panel** (`tg-panel`), **Card** (`tg-card`), **PageHeader**, **EmptyState** (with the tangerines or `art`; it fills the page height, `inline` inside a section of a page). For empty pages use the doodles: `ClipJarArt` (no clips), `TwoTangerinesMicArt` (no voices), `FolderScriptArt` (no projects), `BlankFlagArt` (a search with no match), each at its own height so their lines match; the SVGs are in `assets/illustrations/empty-states/`, **SpeechBubble**, **Keys** (shortcut hints like ⌘↵), **Waveform**, **ConfirmButton** (asks "Sure?" instead of a native confirm dialog).
- **Forms:** `Field` (label, optional, hint or error) around `Input`, `Textarea`, `Select`; `SearchField` (a × clears it while it has text); `Checkbox`; `Switch`; `OptionCheck`. Fields get a soft tangerine border on hover (accent 16% into the card) and focus (28%), never a glow and never browser blue.
- **Pickers:** `Segmented` for a few views of the same content (By project / By day / Board); with `showLabel` its label sits beside it on one line, and a few of them share one wrapping row in `tg-labelled-row` (a tool's look settings: "Shape  Tiles | Original   Corners  0 4 8 16"), instead of each taking its own line; `DayPicker` for a week of days (today in tangerine, the picked day tinted); **`Picker` for one of many** (a microphone, a filter, a voice mood). Never the browser's own select look: `Select` is only for long native lists inside forms (countries, time zones).
- **`Picker`:** the trigger is the large secondary pill (36 px, like a default button) or `variant="outline"` when it sits straight on the page (not in a toolbar or card), with the current choice (truncated) and a caret that turns over while open. Picker triggers that sit straight on a screen (Speak's voice, feelings, language) are outline pills. Rows can come in titled `groups` (a `foldable` one folds open with a count, like "AI voices · 9"), have a picture (`avatar`) and a second line (`description`, e.g. "Dynamic, with real rhythm · English"), which makes the picture 32 px; its label for screen readers is "<what>: <current>". The menu is a popover 8 px below, lined up with the trigger's end, with `Option`-style rows (16 px text, hover `app-hover`, the pick `app-selected` plus `<Picked />` on the right, optional icon before the label). Picking closes it; Esc or a click outside close it; arrow keys move. Long labels ellipsize inside the menu's width; long lists scroll after `min(320px, 40vh)`. Every menu and picker keeps 16 px from the window edges. One optional footer action sits under a full-bleed divider (`tg-picker__action`: accent text with one faint line of explanation). `variant="field"` is a full-width 44 px row in a form (`app-box` fill, its menu as wide as it); `prefix` puts a quieter word before the value (`size="sm" prefix="Quality"` makes a small chip); `tooltip` puts a hint on the trigger. `PickerTrigger` is the same trigger for pickers that draw their own menu. `caret={false}` drops the caret on a chip that opens a control, not a list (Speed). `FieldPopover` is a `field` that opens any content (a list of loved sentences, a form) as wide as the field, capped to the room on its side.
- **Ask for a permission at the moment it's needed** (the mic when the mic list opens or recording starts), never behind an extra "Allow" button. If people say no, keep working with what you have and don't show a problem.
- **Help actions go where they apply.** Don't put help actions as orange links under a field's label; put them in the picker's footer. A picker's footer action (`tg-picker__action`, e.g. "New voice") is a full-width secondary button, the same as `PopoverFooter`'s.
- **Content:** `List` + `ListRow` (leading checkbox, label, trailing meta), `Board` + `BoardColumn` + `BoardCard`, `Chip` (dates, tags, statuses; `variant="accent"` for Today, `tone` for a palette colour), `Count` ("0/7"), `Dot` (project colour), `Progress`.
- **Choosing one thing from a list:** `Option` (`tg-option`) rows: hover `app-hover`, selected `app-selected` plus `<Picked />` (an orange dot with a white tick). Use it for voice lists, right-click menus, engine tiles, history and picture pickers.
- **Overlays:** `Dialog` (eyebrow, title, fields, footer with a quiet destructive action on the left, Cancel and the primary on the right). Escape and clicking outside close it.
- **Before anything that can't be undone** (delete a voice, a project, all of history): `ConfirmDialog`. The window dims warm (`scrim`) and blurs; the card has an optional picture (an avatar at 72 px), a short bold question ("Delete Pear?", "Clear all of history?"), then **two short lines max**: what goes, then what stays ("The script and its cast will be deleted." / "Recordings you already saved stay."). Buttons: **Keep it** first (`soft`, peach, focused), then the red action (`danger`: "Delete", "Clear it all"). Esc or the backdrop cancel. A choice to make before confirming (e.g. "Also remove the voice models") goes in `extra`: an `OptionCheck`, left-aligned 20 px under the message; the card widens from 24 rem to 28 rem.
- **A choice inside a dialog or panel:** `OptionCheck`, never a bare browser checkbox. The whole soft card is the click target (`role="checkbox"`): `app-box`, `app-hover` on hover, `app-selected` when checked; a 20 px tick box that fills accent with a bold on-accent tick. A 16 px medium title, then an optional 13 px `ink-dull` hint. Numbers like sizes go in that second line ("Frees 13.6 GB. They download again if you make a voice later."), never the title, so the title never wraps. `Checkbox` stays for list rows (tasks).
- Small, in-place deletes (one line of a script) confirm inline with `ConfirmButton` ("Sure?").
- **Toasts:** `<Toaster />` once near the root; each one is a `Toast` pill at the bottom centre (two sentences that need two lines break between them, and the toast is only as wide as the longer one; `ToastSentences` does it for your own toast words), 28 px up: no outline, radius 16, padding 16×10, 15 px `ink` text, max 600 px (and the window minus 48 px). `app-box` or `app-light-box` in dark so it lifts off the page; `shadow-toast`. Kinds: `success` (done), `info`, `heads-up` (amber) and `error` (problem). **How long they stay:** done and info 4 s (6 s when there's an action), heads-up 8 s, problems until closed. A toast that stays gets a ×; clicking the toast itself doesn't close it, so its words can be selected. One optional action pill (`action: { label: "Undo", onClick }`). A two-sentence toast breaks between the sentences. Up to 3 stack, older ones tucked behind the newest (hover spreads them and pauses the timers); they arrive with a small spring. **Icons only where they help:** done a green `CheckCircle`, heads-up a `Warning` in `status-warning`, problems a red `WarningCircle`, information none and never an icon when the words have an emoji ("Coming soon 🍊"). 18 px like every icon.
- **Toasts never cover buttons.** On a page with its main buttons at the bottom (a step with Back and Start recording), call `useToastsAbove(ref)` with those buttons so toasts sit above them.
- **A problem's action fixes the problem.** "The mic is blocked." gets **Open System Settings**, opened right at the setting; don't offer a workaround (Upload instead) as the action.
- **`Notice`:** a standing heads-up in place, a soft pill that hugs its words with a warning icon (`tone="amber"` default, `"red"` for a problem). For something that just happened, use a toast.
- **Helpers:** `useShortcut` for shortcuts (with `Keys` to show them), `usePersistentState` for settings, `copyText` for anything copied, `timeAgo` for times, `why(e)` for the reason in a problem toast, `FitInput` / `FitTextarea` for names and titles edited in place. Use these; don't write your own.
- **`CopyField`:** a value people copy (a path, a key): read-only text with a Copy button; shows "Text copied".
- **`Slider`:** a 4 px round track filled up to a 14 px knob in the theme colour.
- **`WaveDots`:** bobbing "…" after a waiting word ("Making your voice").
- **Every message in one catalog.** Each app keeps all its toasts in one file as data: id → `message(kind, where, words, sample)` (`words` is a function for variables). Code calls `notify("freed", "4.5 GB")` from `createNotify(MESSAGES)`, never raw `toast(…)`. The app's design page shows `<MessageCatalog messages={MESSAGES} notify={notify} />` (kind, words, where, id, a Show button) so the words can be reviewed in one place. Using Sonner instead of `<Toaster />`: `<Toaster position="bottom-center" offset={28} gap={10} visibleToasts={3} />`, render our `Toast` via `toast.custom`, make Sonner's wrapper invisible and pass that as `createNotify`'s `show`.
- **Tooltips are short:** a few words on one line (32 characters at most), never wrapping. On a button with a label, the tooltip doesn't repeat it; it adds only what's new ("With new settings" ⌘↵ on Remake clip), or just the shortcut (`data-keys` with no `title`). `tangi-design check` flags long ones.
- **Tooltip ("Cosy"):** `Tooltip` around an element or `<TitleTips />` once at the app root so every `title="…"` uses it. Cream (`app-box`) with a 1 px `app-line` outline, no shadow, 14/20 px (`text-md`) text, 6×12 px padding, 12 px corners, flat keycaps for shortcuts. **Where it sits:** 6 px from the target, centred under it; above it only if there's no room below. If centred it would run off the screen, it lines up with the target's left or right edge instead. No tail. Shows after 500 ms of hovering, at once on keyboard focus (and at once if another tip just closed); hides on leave, click, scroll or Esc. Name what happens to the user's thing: "Use again", "Delete", not "Open in Speak". **Use it for** icon-only buttons (every one gets one), keyboard shortcuts and cut-off text. Never put essential information only in a tooltip.

- **Menus:** `Menu` (from a trigger) and `ContextMenu` (right-click) with `MenuItem` (icon, words, optional `keys`, `danger` for red words, `description` for a quieter second line), `MenuSub` (a second menu beside a row), `MenuSeparator`, `MenuLabel`. Rows are 40 px tall with 16 px text, 16 px corners and `app-hover` on hover; dividers run edge to edge (Tangi Voice's right-click menu). **Icons are all or nothing** in one menu. **A title** on top when the list needs one (`MenuLabel` or `title` on `Picker`): 13 px, `ink-faint`, weight 600. **What leads a row:** an icon or emoji in an 18 px box or a picture (avatar) as a 28 px circle (`avatar` on a Picker option). **The picked row looks the same in every menu and picker:** `app-selected` fill, 16 px corners and the `Picked` check. For one of many use `Picker`; for a few settings or details use `Popover`.
- **Settings screens:** `SettingsGroup` (a title, one line of description, rows on one card) and `SettingsRow` (Tangi Voice's row: 15 px label in weight 500, a 15 px `ink-dull` hint, the control on the right, 14×20 px padding; when the card is too narrow the control moves under the words). Controls on the right: `Switch`, `Segmented`, `Picker`, a button. A line runs between every two things on the card. A setting with a wide control (theme or layout tiles) uses `SettingsRow stacked`, so it gets the same label, hint and lines. **One toggle:** always the package `Switch`, never a home-made one.
- **Theme and layout tiles:** `ThemeTile` in `ThemeTiles` to pick a colour theme from tiny windows in each theme's colours; `LayoutTile` (side, top, dock, floatie) in `LayoutTiles` to pick where the menu sits. Both are 68 px tall (the compact look): five theme tiles to a row, so ten themes make two rows and four layout tiles drawn on one page colour with a thin line where the menu ends. Every layout tile draws the same page card. The pick gets the `accent` ring (not `accent-bright`) and a light tick; the Tangi tile's swatch and the dots in the drawings are `accent-bright`.
- **`StartPill`:** a first step with a few ways in (Record, System audio, Upload): a white pill, a tinted icon well and a short name, no subtitle. A normal action is a button.
- **`Rail`:** the left menu for four or five places, 22 px icons with names under them; `look` sets how the pick is marked (peach by default). More places use the sidebar (`tg-nav-item`).
- **`ScriptBox`:** the one big place people type what to say: 18 px text, pickers in `footer`, the main action in `actions`. **`StoryCard`:** a script someone reads out loud, centred lines on a soft card with the tangerines on its top edge. **`RecordingBars`:** seven tangerine bars that move with `level`, then Cancel and Stop recording (primary).
- **Script lines:** `ScriptLine` in `ScriptLines` for lines someone writes, orders and plays (a project's script). One tight card: the voice (a `Picker` with avatars, no fill), the text with its pills, then ⋯ and Play. Everything else lives in ⋯: Add a feeling and Add a pause (sub-menus), Save this line, Duplicate, Move up / Move down (⌥↑ ⌥↓), Delete line. The drag handle sits outside the card on the left and shows on hover or focus; ↑ ↓ on the handle and ⌥↑ ⌥↓ anywhere in the line move it. Bring your own drag library through `handleProps`. Read-only lists use `ListRow`.
- **Pills in text:** `PausePill` and `FeelingPill` sit inside what people wrote. **Every pill has the same gap to the words around it:** one space on each side, like a word, plus the pill's own 2 px margin. When people didn't type a space (a pause added right after "pride?"), the app marks that side with `pillGaps(prev, next)` (or `markPillGaps(box)` for an editable box, after every change) and the pill draws the space; it never draws two. The text itself stays as typed. An editor that builds its own HTML (a contenteditable box) uses `pausePillHtml(seconds)` and `feelingPillHtml(id, word, emoji, look)`, which give the same pills (the feeling's word comes from CSS, so the pill holds only its emoji). `still` for text people can't change (no hover), `small` for a pause on a clip's wave, `data-open` lights one while its menu is open. A piece that must read left to right inside Farsi gets `tg-ltr` (or `LtrPill`). Outside text, use `Chip`. To type a pause's length, the pill turns into `PauseLengthField` in place (`PausePill editing`); a pill a floating field covers gets `data-editing`. `SaidPill` is a 12 px label in the same colours beside a sentence ("Said your way"). Every small boxed word (tags, counts, log tags, these pills) has the same 6 px corners (`radius-tag`).
- **Menus with pictures:** `MenuPanel` with `MenuRow` (and the ready-made `FeelingsMenu`, `ColonMenu`, `QualityMenu`, `LanguageMenu`) follow the menu rules above: a title, an 18 px icon or emoji or a 28 px avatar, the same picked row. A licence limit is a `PersonalUse` chip, never a lone warning icon. A row's own button (delete) is its `action`, a `MenuRowAction` before the Picked mark; it never picks the row. Up, Down, Home and End move between rows; Enter or Space picks. From a pill: `LanguagePicker` (a short `featured` list before searching, search over every language and its `aliases`, a flag in `media`, opens on the pick) and `QualityPicker` (outline pill, `field` or a small chip with `prefix`). A quality row's second level opens on hover (at once, 150 ms to switch, 300 ms to close) or click, lined up with the row and kept in the window; the picked row shows the tick and the ›, the others a ›; the second level opens 8 px from the menu, the same gap as a menu from its trigger; `cost` is a third faint line; `disabledReason` replaces the hint; `modelGroups` with a `disabled` "Coming soon" group greys its rows.
- **`ControlPopover`:** one setting behind a pill (Speed): its name on the left and value on the right, the control under them (pass the bare control, not one with its own label) and an optional `PopoverFooter` (a one-line note over one full-width button). The same `PopoverFooter` ends the language menu ("Record in Persian").
- **`StartPill`:** a white pill with a tinted round well and a short name (`StartPills` holds a row). A way in (Record / System audio / Upload) takes `icon`. As one of a few choices it takes `selected` (and `StartPills label`), and the picked one fills its icon. **Every first-run choice uses these pills:** the theme (System, Light, Dark with their icons) and the colours (`swatch` with `hideLabel`: one 28 px dot of each colour on the plain round pill, no inner circle, all ten on one line; the name is the tooltip; hover and picked look like the theme step's pills). Pills and wells are fully round. The drawn `ThemeTile`s and `LayoutTile`s are for Settings, where there's room.
- **`Walkthrough`:** a few tips before a first try, each a picture over one or two short lines, then Got it and "Don't show this again". Never for steps people must follow. Tangi Voice's recording tips ship ready as `RECORD_TIPS`; for new tips use `TipDoodle` (ink with one touch in the theme colour).
- **Toasts across apps:** every toast each app shows is listed in `TOASTS` (app, id, kind, where, words, action), so the same thing reads the same in every Tangi app. Add an app's toasts there.
- **Shortcuts:** `SHARED_SHORTCUTS` mean the same in every app (⌘K search, ⌘, settings, ⌘1–4 sections, ⌘N new, ⌘↵ main action, Esc close, ⌘Z undo, ⌘/ all shortcuts). Never reuse those keys for something else; list the app's own in `SHORTCUTS`. Show them with `Keys` and in tooltips with `combo`.
- **`Tabs`:** views of one place (Log | Network). `line` (underline in accent) for panels and tools, `pill` for a page section. Counts in a small pill. For different views of the same content use `Segmented`.
- **`RadioGroup`:** 2 to 5 choices shown at once, each with one line of hint. More than that: `Picker`.
- **`GrowTextarea`:** a text box that grows with its words (`minRows` to `maxRows`), then scrolls.
- **Loading:** `Spinner` with words for short waits ("Saving…"); `Skeleton` shapes matching the real layout while content loads. Waiting words get `WaveDots`.
- **Tables** (`Table`): a rounded `app-line` edge, no fill, titled columns. **Align by what the column holds:** left for words and things of different widths (names, buttons), centre for one same-size thing per cell (a flag, an icon, a toggle; its header too), right for numbers you compare (sizes, counts), in tabular figures. Every cell keeps 12 px above and below its content (rows at least 48 px), so nothing touches the lines; `tg-dense` tightens it for tools.
- **Tool screens** (developer tools like Tangi Tweak): put `class="tg-dense"` on the container so buttons, fields, rows and tabs get tighter. Pieces: `Toolbar` (+ `ToolbarSpacer`, `ToolbarSeparator`, `ToolbarStatus`), `Tree` (file list: folders, selection, × to close), `Split` (drag or arrow keys to resize; nest for three panes), `StatusBar` + `StatusItem`, `Table`, `LogList` + `LevelTag` (Debug, Info, Warn, Error), `Highlight` (search matches), `FilterBar`, `CodeBlock`. **One table look everywhere:** `Table` has card corners and an `app-line` edge with no fill, a quiet header and soft row lines (rows 14 px at weight 500; `wrap: true` on a column of notes or sentences), in apps and on design pages alike; inside `tg-dense` the pane is the edge, so the box drops away. Don't draw tables from divs or your own styles. Code colours are the `code-*` tokens; Monaco gets them with `monacoTheme()`.
- **`ToastGallery`:** every message in a catalog drawn as a real toast, for a design page.

## 6. Icons

One set: **[Hugeicons](https://hugeicons.com) Stroke Rounded**, the free MIT-licensed set, all of it (about 6,000 icons). Never add Hugeicons Pro icons: they can't be redistributed. Line weight 1.8. Never mix in another icon library.

**Sizes** (tokens `icon-*`): **every icon is 18 px**, line 1.8 (2.2 for `weight="bold"`), everywhere: buttons with a label, icon-only buttons, menus and right-click menus, list rows, inline with text and info icons (an ⓘ with a tooltip matches the buttons next to it). `ICON_SIZE` is 18; leave `size` off. Only three exceptions, each set with an explicit `size`:
1. **Navigation:** one size per nav, every item the same (Settings and utility icons included): **20 px** top tabs and sidebar (`icon-nav`), **22 px** icon rails and docks (`icon-rail`).
2. **Tiny glyphs inside another shape:** keycaps, the Picked tick, a checkbox tick, a play/stop badge on an avatar, a glyph in a `Chip`: **12 px** (`icon-key`).
3. **Big pictures** that headline a tile or a large round button (record button, "New project" tile, option tiles): **20–24 px** (`icon-tile`).

An explicit `size` means "this is an exception"; anything else stays at the default.

- Everyday icons by name from `@tangi/design/react` (`Microphone`, `Play`, `UploadSimple`, …). Mic, play, pause, stop, sparkle and laptop fill in on hover.
- Any other icon from `@tangi/design/icons`: `<Icon icon={Calendar03Icon} />`. Find it in the showcase's Icons page.
- **One icon per action, everywhere.** "Use again" (reopen with the same voice and text, to tweak and make it again) and "Use this voice" use `Voice` (`VoiceIcon`); "Save audio" uses `SaveAudio` (`Download03Icon`); delete uses `Trash`.
- Filled versions: `variant="filled"` on any icon. Named icons with a hand-picked fill turn solid on hover. **Rule: only the body fills, never small parts on top (the trash can fills its bin, not its lid). An icon only gets a filled version if it reads cleanly at 18–20 px.** If the fill would look broken (busy inner detail, open strokes), it has none and stays a line, even on hover: e.g. New voice (`AiVoiceIcon`), New project (`FolderAddIcon`), the zip folder (`FolderZipIcon`), History (`HistoryIcon`), Export (`FileExportIcon`), the music file (`FileMusicIcon`). Hand-picked fills live in `src/react/fill-overrides.ts` (`fill`: shapes that fill; `knock`: inner details that become see-through gaps; `hole`: inner shapes cut out whole, stroke included); other icons get an automatic version. Use filled for selected states, not decoration.

## 7. The tangerines

The Tangi pair (`<TangiPair />`) is the face of the brand. The default look is the "plain notes" one: no outlines, curved leaf veins, peel dots.

- **The release look is the default:** Sepideh's Figma redraw (big #FF9043, small #FEAC4D, face #723E14), drawn as in Figma, the small one's pupils a little bigger, today's face, the handheld mic. Use it as is. To try other looks (a Design options panel), wrap the app in `<TangiLookProvider art="classic" | shape | smallFace | face | mic>`; `useTangiLook()` reads it, and a component's `face` or `look` prop overrides it for one pair. Drawing the two separately with `only`? Place them with `usePairLayout(height)` so they sit like `<TangiPair>`.

- Use them to say hi (a welcome) and in moments where something happens to the person: Tangi Voice's recording, where they jump down to listen, and celebrations. Not as decoration on every screen, and never in toolbars, buttons, menus or settings. Empty states use the hand-drawn doodles, not the pair.
- Scenes: `idle` (default; eyes follow the pointer), `watch` (while something works), `record` (while recording), `cheer` (done!). The look is the plain-notes default (no outlines, curved veins, peel dots); don't change it per app. (`listen` still works but no app uses it.)
- They talk in `SpeechBubble`s in the handwriting font: short, one idea per bubble, taking turns.
- Keep their own colours: the mascot is illustration and doesn't follow the theme. It's hidden from screen readers and respects reduced motion by default.
- Avatars are fruit and vegetable friends drawn in the same style (`@tangi/design/assets/avatars/`). Don't draw new characters in another style.
- `Avatar` shows a voice's picture: generated AI covers (`kind="cover"`) sit in a circle with no outline; uploaded photos (`kind="photo"`) keep a thin 10% black ring; fruit friends (`kind="fruit"`) aren't cropped. A voice with no picture is an orb (`kind="orb" hue={…}`): a soft blob in its hue, the hue also picking one of six shapes. While a voice plays (`playing`), covers, fruit and orbs glow softly in the accent, photos get a soft accent ring. A broken voice (a silent recording) is `muted` (grey, faded) everywhere; `badge` puts a small mark (a red alert) on its top-right edge.

**Where Tangi lives** (decided after looking at how GitHub keeps Mona apart from its logo). The tangerine is the brand; the face is a reward people find inside, never the first thing they see.
- **Logo and app icons: the tangerine, no face.** The logo is a simple tangerine (orange and leaf) next to the word Tangi. Every app icon puts its own object in front (Voice's mic, Tweak's browser, Downloader's download) with that same simple tangerine behind it. No faces on icons. (The app icons in `assets/app-icons` still have faces and will be replaced.)
- **Hand-drawn: empty states and decorations.** The doodles fill empty pages, and a hand-drawn touch can sit on a picture or beside a heading on a website. Their lines can draw themselves in.
- **Soft 3D clay: the main pictures**, on websites and in apps.
- **The character (Tangi with a face): hello and play.** Tangi says hi, and shows up in playful moments like Voice's recording. On websites Tangi can be a small animated guide that walks around and points at things, like Mona in GitHub's product videos. **On the first-run steps** (theme, colours, menu) Tangi isn't above the title: Tangi peeks out from behind the app drawing while people choose. On Done, the Tangis come out and go up together to their place above the next screen's title, and the app carries on.
- The showcase's **Visuals → Brand** page shows all four side by side. The mark is `assets/tangi-mark.svg` (the tangerine with no face, until the final logo is drawn).

**The mascot pair are the Tangis**; their fruit friends share their style. Use only the twelve in `assets/friends/`. The Visuals pages are Brand (how the pieces fit), Tangis (the pair and their moves), Illustrations (the Library: flat friends, clay and drawings) and Icons (icons and app icons, in `assets/app-icons`). **Three picture styles.** Flat for the Tangis, their friends and the icons. Soft 3D, like clay, for illustrations and scenes. Drawings (sketchy doodle outlines) here and there, for empty pages and little touches on landing pages, never the star. **Illustrations** (`assets/illustrations/`, shown on the showcase's Illustrations page) are the soft 3D ones: fine peel texture and gentle light. Always on a clear background with no ground shadow, as PNG or WebP at the largest size available, so one picture works on any page in light and dark. New pictures go into this folder, grouped by app. **Every illustration made for a Tangi project is kept here**, including the standalone pieces and whole scenes made for backgrounds (night versions too), so nothing lives only in one project.

## 8. Motion

- One ease for almost everything: `--tangi-motion-ease` (`cubic-bezier(0.4, 0, 0.2, 1)`, Tailwind `ease-tangi`). `fast` 100 ms for colour changes, `base` 150 ms for hovers, `slow` 350 ms for things entering or a height changing. Leaving takes `exit` (200 ms, `ease-in`); toasts pop in with `enter` (520 ms, `ease-pop`); loops use `loop-fast` (0.8 s: spinners, waiting dots) or `loop` (1.6 s: breathing). **Every timing is a motion token**; no raw `ms` in components or apps. In CSS: `transition: background-color var(--tangi-motion-base) var(--tangi-motion-ease);`.
- Things enter by fading up ~10 px. Dialogs spring in from scale 0.94.
- Honour `prefers-reduced-motion` (the Mac's Reduce motion setting): drop movement, keep fades. The package's components and the tangerines already do.

## 9. Voice and words

Casual and clear, like a helpful friend. Never cheesy.

**Less text.** Every screen shows as little text as it can. People see what's there; don't say it again.

- **A header's controls sit in the middle** of its title and line, on the right: a page's buttons (`PageHeader` `actions`) and a section's filter or toggle alike.
- **A page header is a title and one line under it.** No small label above the title. Merge two describing lines into one ("Full-detail SVGs for 249 countries and territories.").
- **Don't repeat what's on screen.** No count next to a search when the header already says it. No line under controls that explains what their labels already say. No "Click a flag to copy it" hints: if clicking does it, people find out.
- **Don't add a button for what a click already does** (a Copy button when clicking the thing copies it).
- **A sentence that ends in a link has no full stop:** "Missing a flag? Let us know", "Your Mac is almost full. Open settings". The link is the action, like a button label.
- **Button labels are the action only.** "Download all flags", not "Download all flags (.zip)".
- **A search with no match** shows one quiet line where the list was (`tg-menu__empty`): No language called “Klingon”. The thing, then what was typed in curly quotes, with the full stop after the closing quote. No picture, no tips, no "try another word". A search with no match that empties a table uses `EmptyState inline` as the `Table`'s `empty`, inside the table's frame with its headers still showing: a doodle (`BlankFlagArt`), the same line as a section-size title and one primary action. When we don't have the thing yet, that action is "Ask us to add it", the same in every app. A table with no data yet does the same with its own doodle.
- **The default option comes first** in any row of choices.

- **Short and plain.** "Type. Pick a voice. Go." Not "Enter your text, select a voice model and initiate generation."
- **Second person, active.** "Write a line first." "Talk like you're chatting with a friend."
- **Helpful, not cute.** Every line tells people something they need. No jokes or puns; the tangerines bring the fun.
- **The same words everywhere.** One name for each thing, in every app. See the table below.
- **A number stays with its unit:** join them with a non-breaking space ("16\u00a0GB", "0.5\u00a0s"), so a line never ends on the number.
- **One sentence per line**, short enough to fit. No em dashes (use a full stop or a comma). No comma before "and", "or" or "but": "Play it back or save it as one recording." `npx tangi-design check` flags both.
- **Say privacy plainly:** "No accounts, no cloud, no tracking."
- **Toasts and problems:** what happened and, if needed, one thing to do, said calmly. Problems start with "Couldn't…" and the reason.
- **Words that change with the computer** ("your Mac" / "your PC", Finder / File Explorer, where to allow the mic) come from the package: `computer`, `fileManager`, `micSettings` (or `wordsFor(os)`, `COMPUTER_WORDS`). Never type "Mac" in a message. Add a new one to the package, not the app. Shortcuts use `Keys` / `keyLabel`, which show ⌘ on a Mac and Ctrl+ on Windows and Linux.
- **Sentence case everywhere**, including buttons ("Start recording", "Make it"). Use real ellipses (…) for in-progress states: "Generating…".

Words we use, consistently across every app:

| Say | Not |
| --- | --- |
| Tangi (the brand), the tangerines (the mascots) | Tangi AI, the bot, the assistant |
| voice | model, voice model, clone model |
| make (a voice), generate (audio) | train, fine-tune, synthesize |
| record, upload | capture, ingest, import (for audio from the user) |
| script | prompt, input text |
| project | workspace, document |
| Use again, Use this voice | Open in Speak, Reuse, Duplicate (for reopening a clip or picking a voice) |
| Delete … ? → Sure? | Are you sure you want to permanently delete…? |

## 10. Accessibility

- Text on `app`/`app-box` uses `ink` or `ink-dull`; `ink-faint` only for non-essential hints.
- Every icon-only button has an `aria-label`. Decorative mascots are `aria-hidden` (they are by default).
- Visible focus everywhere (`:focus-visible` is a 2 px tangerine ring by default; don't remove it).
- Hit targets at least 32 px; primary actions 36 px+.

## New pieces from the apps

When an app needs something the system doesn't have, its agent builds it locally from tokens and runs `npx tangi-design propose` with a screenshot. That writes `proposals/<app>/<id>.json` and the picture into this repo. The showcase then shows a **Review** tab with every piece waiting for a decision, from every app. The owner decides; the decision is written into the file's `decision` field and the piece either moves into the system or stays in the app.

## Changing the system

Something missing or wrong? Change it **here**, in the Tangi Design System repo, not in a project: edit `tokens/tokens.json` or the components, note it in `CHANGELOG.md` under *Unreleased* (with a **Migration** line if projects must change code) and release. Projects then pull it with `npx tangi-design update`.

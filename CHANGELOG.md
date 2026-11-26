# Changelog

Every release of the Tangi design system. Projects read this when they run `npx tangi-design update`, so each entry says what changed and, when a project has to change code, a **Migration** line telling it exactly what to do.

## Unreleased

- **`FeelingsMenu` and `ColonMenu` can replace app copies:** both forward a ref and pass panel props through (role, aria-label, tabIndex, className, style). `FeelingsMenu onRemove` puts a trash button on the picked feeling (`removeLabel`, default "Remove feeling"). `ColonMenu rowRole="option"` makes it a listbox for when the caret stays in the text; the active row carries `data-active`. Delete any local feelings or ":" menu and place these instead.
- **Every app is scanned:** `scripts/apps.json` now lists Tangi Flags, Tangi Cue and Tangi Studio too, so "In our apps" counts them. Nothing to change in projects.
- **The page panel has no edge:** `.tg-page-panel` drops its faint hairline, like Tangi Voice. If a project draws its own page panel, remove its edge too.
- **Showcase, Interface:** themes are picked with the same colour circles as the first run (`StartPill swatch hideLabel`), with grey tones on the right. Tangi offers Tangi's own, Soft and Neutral; the other themes Soft, Neutral and Warm. Nothing to change in projects.
- **A flat tangerine for page ends:** `assets/illustrations/tangi-studio/flat/tangerine-rising.svg`, one big, low, flat tangerine (`tangerine` body, `leaf-dark` stem and leaf) rising from the bottom edge, cut off by it, its stem a third of the way across and thinning to a hairline at the top so it can carry on a divider line above it. Tangi Studio's plain landing page ends on it. Showcase: Illustrations → Tangi Studio · flat.
- **`StartPill` is fully round** (pill and well), and **`hideLabel`** shows only the well as a 56 px circle, with the label as its name and tooltip; a row of these stays on one line. First-run colours use `swatch` + `hideLabel`: one 28 px dot on the plain pill, no tinted well; picked uses the pill's selected background.
- **First-run choices are `StartPill`s:** `StartPill` takes `selected` (a radio; the picked one fills its icon) and `swatch` (a colour dot instead of an icon); `StartPills label` makes the row a radio group. Use them for the first run's theme and colour steps instead of a hand-made tile or `ThemeTile`s, which stay for Settings.
- **Tangi on the first-run steps:** not above the title; Tangi peeks from behind the app drawing while people choose, then on Done the Tangis go up together above the next screen's title.
- **The mark:** `assets/tangi-mark.svg`, the tangerine with no face. Showcase: new Visuals → Brand page.
- **Where Tangi lives (GUIDELINES §7):** the logo and app icons are the simple tangerine with no face (each app's object in front, the tangerine behind); hand-drawn doodles are for empty states and decorations; soft 3D clay is for the main pictures; Tangi with a face only says hi and plays (Voice's recording, small guides on websites). Don't put the face on new icons, toolbars, buttons, menus or settings.
- **"Ask us to add it":** when a search finds something we don't have yet, the empty state's button says "Ask us to add it" in every app. Replace "Ask for it" or similar labels.
- **`SearchField` clears in one click:** while it has text, a × at its end empties it (Escape too) and keeps focus; `onClear` runs after. A table's empty row never shows hover. Nothing to change in projects; delete any clear button of your own.
- **Empty tables:** pass `<EmptyState inline … />` as `Table`'s `empty`; it sits in the table's frame under its headers. `EmptyState inline` now has a section-size title (was page-size). GUIDELINES: a sentence that ends in a link has no full stop. **Migration:** put table empty states in `Table empty`, and drop the full stop after a trailing link.
- **`BlankFlagArt`:** a Tangi holding a blank flag, for a search with no match (94 px; ink with the leaf in the theme accent). SVG in `assets/illustrations/empty-states/`. **Migration:** use it as `EmptyState` `art` for a table or page search with no match.
- **A search that empties a whole table or page** shows `EmptyState inline` with a doodle, "No … called “x”." as its title and one action. Menus keep the one quiet line. **Migration:** give full-page and table searches an empty state.
- **`Table` columns can be centred** (`align: "center"`), and right-aligned columns use tabular figures. GUIDELINES: left for words, centre for one same-size thing per cell, right for numbers. Nothing to change in projects.
- **Table rows have room:** every cell keeps 12 px above and below (4 px in `tg-dense`), so two-line cells and buttons never touch the lines; rows are at least 48 px. Nothing to change in projects.
- **Showcase: Buttons page cleaned up.** Kinds and Sizes are tables (each kind plain, with an icon and disabled, in lined-up columns), short one-line uses, no code blocks, and the in-context examples are centred in their cards. Nothing to change in projects.
- **Showcase: one card style.** The picture area inside a showcase card no longer has its own outline, the same as the cards on Voice & words and Illustrations. Nothing to change in projects.
- **Showcase: Icons page tidied.** One line on top, the sizes as cards (12 tiny glyphs, 18 everywhere, 20 navigation, 22 rails, 24 tile pictures), no import line and no icon count; the toggles and the Stroke / Filled / Both switch sit on the right of the search. Nothing to change in projects.
- **Showcase: Brand is now Visuals** (Tangis, Illustrations, Icons). Section controls (the Library's style filter) sit on the right, in the middle of the section's title and line, like a page header's buttons. Nothing to change in projects.
- **Showcase: Tangis page** shows the pair (together, big, small, centred) and their moves; the fruit friends moved to the Library under Flat. Nothing to change in projects.
- **The fruit friends in use:** twelve friends from the Tangi Studio Figma, each with one name: Chef Tom, Tangi, Pom, Mel, Berry, Blu, Lemmy, Pumpkin, Peachy, Brock, Avo and Carrie ship in `assets/friends/`. The Tangis & friends page shows only these. The older set stays in `assets/avatars/` so nothing breaks. **Migration:** pick fruit friends from `assets/friends/`.
- **Showcase Brand pages reorganised:** Tangis & friends (their moves, then the fruit friends; the unused Watch move is no longer shown), Illustrations (Library and Cast) and Icons (Icons and the new App icons page). The apps' icons ship in `assets/app-icons/`. The mascot pair is called the Tangis. Nothing to change in projects.
- **Doodles follow the theme:** the empty-state and tip doodles' one coloured part is now the theme's `accent` (was the brand tangerine), so it turns blue in Blue and so on. `--tg-art-accent` still overrides it. **Migration:** delete any `--tg-art-accent` you set to the theme accent.
- **`PageHeader` actions are centred** on the title and its line (were level with the line). **Migration:** delete any local alignment on header buttons.
- **A number stays with its unit** (GUIDELINES): a non-breaking space between them ("16 GB"), so it never splits across lines. **Migration:** use `\u00a0` in your size and time formatting.
- **Menus with a second level:** every row that opens one shows the ›, the picked row too (tick, then ›), and the second level opens 8 px from the menu (was 16), the same gap as a menu from its trigger. Nothing to change in projects.
- **Settings card: a line between every two things** on it, custom blocks too (was only between `SettingsRow`s). `SettingsRow stacked` puts a wide control (tiles) under its label. **`Switch` ignores form plugins:** Tailwind forms drew a border and a check mark on it; it now resets those. **Migration:** use `SettingsRow stacked` for tile pickers in settings and replace any home-made toggle with `Switch`.
- **`shadow-bar`:** a third elevation level for a bar that floats over content all the time (the dock, a clip bar): a little more lift than `shadow-float`, less than the old dock shadow. Tailwind `shadow-bar`. **Migration:** docks and always-on floating bars use `shadow-bar`.
- **`TitleTips` shows keys-only tips:** an element with `data-keys` and no `title` gets a tip with just its shortcut (a labelled rail button: ⌘1). `tooltip-length` now reads `title` only on HTML elements, so component headings (`Card title`, `Dialog title`) don't count. **Migration:** on labelled buttons, drop `title` and keep `data-keys`.
- **Outline buttons and pickers hover in neutral grey** (secondary's fill under the line) instead of the accent wash, so they no longer turn blue or orange with the theme. Nothing to change in projects.
- **Tooltips are short** (GUIDELINES): one line, 32 characters at most, never repeating the button's own words. `tangi-design check` has a `tooltip-length` rule for `title` and `Tooltip label` text. **Migration:** run check and shorten each finding; check tooltips built from pieces by hand.
- **One shadow for everything that floats.** Toasts now use `shadow-float`, the same as menus, popovers and dialogs (they had their own darker one). `shadow-toast` is now an old name for float. GUIDELINES and the Type, shape & motion page list the two elevation levels. `tangi-design check` has a new `shadow` rule for any other shadow (Tailwind shadow-md…, custom box-shadow). **Migration:** replace `shadow-toast` / `shadow-dialog` / `shadow-confirm` and your own shadows with `shadow-float` (floating) or none (on the page).
- **`useToastsAbove(ref)`:** keeps toasts above a page's bottom buttons so they never cover them, lifting them only when the row would be covered (so buttons in the middle of a tall window leave toasts at the bottom) and following the row as it moves (the toaster reads `--tg-toaster-offset`, and so does Sonner's bottom toaster). GUIDELINES: a problem toast's action fixes the problem (Open System Settings), never a workaround. **Migration:** on steps with buttons at the bottom, call `useToastsAbove` with them.
- **Heads-up toasts use the status warning colour** (`status-warning`, the amber in the Status colours) for their icon, instead of the darker `amber-ink`. Nothing to change in projects.
- **`Segmented` `showLabel`:** the label sits beside the control on one line; put several in a `tg-labelled-row` to keep a few settings on one row. Nothing to change in projects.
- **Pills in text keep the same gap** (GUIDELINES): one space on each side of every pause and feeling pill, like a word. `pillGaps(prev, next)` and `markPillGaps(box)` mark the sides with no typed space (`data-gap-before` / `-after`) and the pill CSS draws a space's width there, mirrored in right-to-left text. **Migration:** call `pillGaps` when rendering pills and `markPillGaps` in an editable box after every change; delete your own copies.
- **Walkthrough fades out** like `ConfirmDialog` (Got it, Esc and the scrim), then calls `onDone`. **Migration:** delete your own closing delay around it.
- **Tooltips have no tail.** The little pointer under `Tooltip` / `TitleTips` is gone; the tip is just the soft outlined box. Nothing to change in projects.
- **`PersonalUse` is an info icon** (`ink-faint`) with "Free for personal use only." in its tooltip, instead of an amber "Personal use" chip. Its `children` prop is gone. **Migration:** drop any text you passed to `PersonalUse`.
- **Pause and feeling pills: 10 px corners and 8 px on each side** (were 6 px corners and 4 to 6 px), the same for both, so the words don't touch the edges. `radius-tag` is now 10 px.
- **Progress:** `size="lg"` (8 px) and `glide={false}` (no easing on the fill, for a value you already animate every frame). In dark the track is `app-line`, so it shows on the page (it was `app-dark-box`, nearly the page colour). **Migration:** delete local height or transition overrides on `.tg-progress`.
- **"Before you start" doodles in the package.** `TipDoodle` (script, quiet-door-stop, friend, soft, time-30, keep-going): ink lines with one tangerine touch, drawn as two non-overlapping layers so the colour has no dark rim; `--tg-art-accent` recolours it. `RECORD_TIPS` is Tangi Voice's six tips in Sepideh's order, ready for `<Walkthrough tips={RECORD_TIPS} />`. The Walkthrough's hand-drawn tile outlines are now `app-line` (were a faint tangerine) and its art is ink. Source images in `assets/illustrations/tips/`; `node scripts/build-tip-doodles.mjs` after changing one. **Migration:** use `Walkthrough` with `RECORD_TIPS` (or `TipDoodle`) and delete your own tip doodles, outline drawing and dialog.
- **Small labels on their own are fully round:** chips, tags, counts, levels, "Personal use" and "Said your way" use `radius-pill`. The pause and feeling pills inside text keep `radius-tag` (6 px) for now. **Migration:** none, unless you set your own corners on these.
- **Ask for permissions when they're needed** (GUIDELINES): e.g. the mic list asks for the mic the first time it opens, instead of a "Show mic names" button. A "no" keeps the app working with no problem shown. **Migration:** replace any "allow" or "show names" step with asking at the moment it's used.
- **Picker footer action is a secondary button.** `tg-picker__action` (e.g. "New voice") is now a full-width secondary button, like `PopoverFooter`'s, instead of orange text. A `<small>` hint (in `ink-dull`, so it reads on the button's fill in dark) still fits under the label, but leave it out where the label says enough. Nothing to change in projects.
- **Two-line toasts hug their words.** When a toast's two sentences need two lines, the second starts on its own line and the toast is only as wide as the longer sentence (no empty strip on the right). `Toast` does it for plain-text words; `ToastSentences` is exported for apps that build their own toast words. **Migration:** delete your own sentence-splitting toast code and pass the text to `Toast`, or wrap it in `ToastSentences`.
- **Picker: a folding group title** now looks like every menu title (13 px, `ink-faint`, weight 600), the same as a group that doesn't fold. It was 16 px. **Migration:** delete any local override on `.tg-picker__fold`.
- **Empty-state doodles:** their leaf and sparkle colour can be changed with `--tg-art-accent` (default `accent-bright`, the brand tangerine). Being tried: the theme's `accent`.
- **Step flows pattern** in GUIDELINES: a quiet Home link at the top centre leaves the flow, Back beside the main button goes one step back (as in Tangi Voice's first run). Nothing to change in projects.
- **Showcase: Type page tidied.** App fonts (the Mac / Windows / Linux table) come first, then one row of cards for the fonts the package ships (Bricolage Grotesque, DM Sans, Pangolin). Nothing to change in projects.
- **Showcase: Voice & words regrouped** into Less text, Tone, Messages and Punctuation. Every rule is a title, one line and a Say / Not example. Nothing to change in projects.
- **System fonts on each computer, written down.** `font-sans` is SF Pro on a Mac, Segoe UI on Windows and the desktop's font on Linux; `font-mono` adds DejaVu Sans Mono and Liberation Mono so Linux gets a known code font. The Type page shows a table of them. Nothing to change in projects.
- **Controls inside `.tg-field-box`** now get the on-card control fill (ink 6%, hover 10%), like panels and dialogs, so a secondary button or picker in a text box no longer nearly matches the box in dark. **Migration:** delete any local `--tg-control` override on field boxes.
- **Empty-state doodles:** `ClipJarArt` (no clips, 100 px), `TwoTangerinesMicArt` (no voices, 77 px) and `FolderScriptArt` (no projects, 106 px), for `EmptyState`'s `art`. Ink lines with an `accent-bright` leaf and sparkle, so they follow the theme in light and dark. Each keeps its own height so the lines match; pass `height` only to scale one. The SVG files are in `assets/illustrations/empty-states/`. **Migration:** replace your own copies with `art={<ClipJarArt />}` (and the others) from `@tangi/design/react`, then delete them.
- **Punctuation rule, now checked.** No em dashes and no comma before "and", "or" or "but" ("Play it back or save it as one recording."). It is in GUIDELINES and the AGENTS.md block, and `npx tangi-design check` has a new `wording` rule that finds both in the text people read (code comments are skipped). The package's own messages were fixed ("Play all or stop"). **Migration:** run `npx tangi-design check` and rewrite each `wording` finding: drop the comma, or turn an em dash into a full stop or a comma.
- **A search with no match** shows one quiet line in place of the list (`tg-menu__empty`), worded like `No language called “Klingon”.` (the thing, the typed words in curly quotes, full stop after the quote). No picture or tips. `LanguagePicker` already does this by default, so drop an `empty` prop that only repeats it.
- **New rule: less text.** GUIDELINES (Voice and words) and the AGENTS.md block: a page header is a title and one line; never repeat what's on screen (counts, hints, lines explaining controls); no button for what a click already does; button labels are the action only; the default option first. **Migration:** go through each screen and remove text that repeats what people can already see.

- **`PauseLengthField` is easier to use with a menu under it.** Leaving the field without changing the length no longer ends the edit, and `commitOnBlur={false}` turns off finishing on blur. `ControlPopover`'s body should be the bare control (the popover shows the name and value). **Migration:** drop any onMouseDown workaround and no-op `onCancel` you added for this.

- **FieldPopover: a field that opens any popover.** `FieldPopover` is the `field` trigger (44 px, `app-box` fill, fully round; `size="sm"` 36 px) with an accent `icon`, the `value` and a caret, opening a popover under it as wide as the field (or `width`, at least `minWidth`), capped to the room on its side (`max` 460) so its body scrolls; Esc or a click outside closes it, arrow keys move between `MenuRow`s inside. The body is any content, or a function that gets `close`. `useAnchoredMenu` takes `minWidth`; the open field keeps its hover fill. **Migration:** replace Speak's `TuneMenu` (Loved sentences, Pronunciations) with `<FieldPopover label icon value minWidth={320}>{…}</FieldPopover>`, keeping your label above and hint below it.
- **Typing a pause length.** `PauseLengthField` (or `PausePill editing` with `onCommit(seconds)` / `onCancel`) turns the pause pill into a small number field in place: same height and colours, as wide as what's typed, "s" after it (not when `small`); Enter or leaving keeps a new length, Esc, an unchanged length or a non-number cancels. Classes: `tg-pause-pill--edit` (on a label, the input in `tg-pause-pill__size` with `data-value` = the typed text). A pill a floating field sits over gets `data-editing` (`pausePillHtml(s, { editing: true })`) to hide while keeping its room. `parsePauseSeconds(text, max)` reads "1,5 s", ".6", "2s". **Migration:** in PauseText.tsx render `PauseLengthField` in place of your label/input, mark the pill under it `data-editing` instead of `data-open`, and delete `.pause-pill--edit` and its hide rule from tangi.css.
- **MenuRow actions and arrow keys.** `MenuRow` takes `action`, a button of its own before the Picked mark (`MenuRowAction label="Remove pause"`, a 24 px round icon button whose icon fills only when it's pointed at); clicking it doesn't pick the row, and the row becomes a focusable element picked with Enter or Space. `MenuPanel` now moves between rows with Up, Down, Home and End (skipped while typing in a field, or when your own `onKeyDown` handled the key). `moveBetweenRows` is exported. **Migration:** replace the ROW divs in PauseText.tsx and FeelingMenu.tsx with `MenuRow` (`action={on && <MenuRowAction label="Remove pause" onClick={remove}><Trash /></MenuRowAction>}`) and drop your own key handling.
- **Chips without a caret.** `PickerTrigger` takes `caret={false}`, for a chip that opens a control rather than a list ("Speed 1.00×" with `size="sm" prefix="Speed"` in a `ControlPopover`). **Migration:** replace Voice's `CHIP` buttons with `<PickerTrigger variant="secondary" size="sm" prefix=… caret={false} value=… />`.
- **SaidPill.** `SaidPill` (`tg-said-pill`) is a small label in the pause pill's colours at 12 px ("Said your way"). **Migration:** replace `.said-pill` with `<SaidPill>` and delete its CSS from tangi.css.
- **Language and quality pickers, from Tangi Voice.** `LanguagePicker` is an outline pill that opens `LanguageMenu`, placed like `Picker` (at most 440 px tall, capped to the room on its side) with an optional `tooltip`. `LanguageMenu` takes `featured` (the short list before searching, the current one added on top), searches every language by name, own name, id and the new `aliases` (first 80 results), shows `media` (a flag in a 24 px box, room kept on every row), puts `nativeLang` on the second line, opens with the pick in the middle, and takes `empty(query)` and `footer(close)` (hidden while searching). `QualityPicker` opens `QualityMenu` from an outline pill, a `field` or a small chip with `prefix`. `QualityMenu` options carry their own `models`, `modelGroups` (a `disabled` group for "Coming soon") and `modelsTitle`, plus `cost` (a third, faint line) and `disabledReason` (in place of the hint); `ModelOption` takes `disabled`. The second level opens on hover (at once, 150 ms to switch, 300 ms to close) or click, lines up with its row, stays in the window and has a hover bridge; › only on unpicked rows. `onPickModel` now also gets the row's id. **Migration:** replace your own LanguagePicker and QualityPicker (Voice: src/app/LanguagePicker.tsx, QualityPicker.tsx, menuParts.tsx `MenuFooter`) with these, passing your languages (with `aliases` and flags in `media`) and quality options (with their models); `QualityMenu` is now one panel with its second level inside it, so drop any wrapper that set the two side by side.
- **Picker field, prefix and tooltip.** `Picker` takes `variant="field"` (a full-width 44 px row with `app-box` fill, its menu as wide as it), `prefix` (a quieter word before the value) and `tooltip` (the package Tooltip on the trigger; a disabled picker shows `disabledReason` there). `PickerTrigger` is the trigger on its own. Picker menus are now pinned by their bottom edge when they open upwards. No code changes needed.
- **ControlPopover and PopoverFooter.** `ControlPopover` is one setting behind a pill: the name and value on top, any control under them, an optional footer; it opens 8 px under the pill (over it when there's no room), Esc or a click outside closes it. `PopoverFooter` is that footer on its own: a one-line note over one full-width button (secondary or `primary`, with an icon). **Migration:** replace your own MenuLabel/MenuBody/MenuFooter popovers (Voice: the Speed pill, menuParts.tsx) with `ControlPopover` and `PopoverFooter`.
- **Pills as HTML strings.** `pausePillHtml(seconds, { open, still, small })` and `feelingPillHtml(id, word, emoji, look)` give the same pills as `PausePill` and `FeelingPill` for an editor that builds its own HTML. The feeling pill now holds only its emoji and draws its word from `data-word` (the React one too, so both look the same); `FeelingPill` takes `id` for `data-feeling`. New `--still` (no hover) and `tg-pause-pill--small` (12 px, on a clip's wave) modifiers; pills inside a contenteditable box get the hover too. `pauseLabel` is exported and says "No pause" for 0. `tg-ltr` is the class behind `LtrPill` and `keepNumbersLtr`. **Migration:** in your editor, build pills with these two functions and switch `.pause-pill` / `.feeling-pill` / `--wave` / your own LTR span style to `tg-pause-pill`, `tg-feeling-pill`, `tg-pause-pill--small` and `tg-ltr`; delete your copies of that CSS.
- **Orb avatars, muted and badge.** `Avatar kind="orb" hue={…}` draws Tangi Voice's soft blob (the hue picks one of six shapes) and glows while `playing`. Every kind takes `muted` (grey, faded) and `badge` (a small mark on its top-right edge). **Migration:** replace your `Orb` and `VoiceFace` with `<Avatar kind="orb" hue={v.hue} muted={silent} badge={…} />` (pass `kind` and `src` for pictures).
- **EmptyState art and inline.** `EmptyState` takes `art` (in place of the tangerines) and `inline` (inside a section of a page, 80 px above and below). On its own it now fills the page's height and centres in it, like Tangi Voice's. **Migration:** pass `inline` where an empty state sits inside a section; replace your own EmptyState with this one.

- **Field box and one-open-at-a-time, from Tangi Voice.** `.tg-field-box`: a card you write in (a script box, a project line) whose fill stays and whose outline turns soft accent on hover (`field-hover`, 16%) and stronger while typing (`field-focus`, 28%); `FitInput` uses the same two tokens. `useOneOpen(open, close)` closes other popovers when one opens. **Migration:** replace your own `--field-hover` / `--field-focus` and field-box classes with these.

- **Picker menus always fit the window.** The whole menu is capped to the room on the side it opens (at most 460 px) and its rows scroll as one, with the footer always in view. A foldable group shows its count only while folded. A `size="sm"` picker opens a tighter menu too (26 px pictures, smaller row padding). No code changes needed.

- **Helpers every app needs, from Tangi Voice.** `useShortcut(combo, handler)` and `matchesShortcut` (letters, digits and Space by key position, so ⌥ combos and other layouts work; plain keys are ignored while typing); `usePersistentState(key, initial)` and `setPersistent` (saved settings, in step across components and windows); `timeAgo(t)` ("just now", "3 min ago", "Yesterday"); `copyText(text, { done })` (a done toast, or "Couldn't copy. Select the text and copy it yourself."); `FitInput` / `FitTextarea` (a name or title edited in place, as wide as its words); `why(e)` now turns any error into a plain short reason (pass `{ busy, offline }` for your own words). **Migration:** delete your own copies and import these from `@tangi/design/react`; `usePersistentState` stores under the exact key you give it.

- **Picker covers a voice picker.** `PickerOption.avatar` takes your own drawing (a ReactNode, not cropped) as well as an image URL; options can be `disabled` with a `disabledReason` on hover and a `trailing` mark in place of Picked; `Picker` takes `disabled` + `disabledReason`, `size="sm"` and a `leading` node for the trigger; foldable groups take `open` / `onOpenChange` so you can remember them; labels in Farsi read right to left by themselves. No code changes needed.

- **Secondary buttons show on floating surfaces in dark.** In dark, dialogs, menus, popovers and the confirm dialog sit on `app-light-box`, where a secondary button ("Keep it") almost vanished; it gets the same lighter fill toasts already had. No code changes needed. Showcase: Voice check now shows what's still open (your call / to do) and what's done.

- **Three picture styles.** GUIDELINES now names them: flat (tangerines, friends, icons), soft 3D like clay (illustrations), drawings (doodle outlines for empty pages and landing-page touches). Showcase: the Illustrations page shows only illustrations; the painted pair, the logos, the fruit friends and the cast are on their own pages. No code changes needed.

- **Words that change with the computer.** New `OS`, `computer` ("Mac" / "PC" / "computer"), `fileManager` (Finder / File Explorer / Files), `micSettings`, plus `COMPUTER_WORDS` and `wordsFor(os)` for all of them. `Keys` and `keyLabel` take `os` to show another computer's keys, and spell out Shift and Backspace on Windows and Linux. Showcase: a Mac / Windows / Linux switch on Shortcuts and a table on Voice & words. **Migration:** delete your own platform words file and import these from `@tangi/design/react`.

- **Picker groups.** `Picker` takes `groups` (`{ title, options, foldable }`) for rows in titled groups; a `foldable` group ("AI voices · 9") folds open from its title and starts open when it holds the pick. Works with `footer`. No code changes needed; a voice picker can now be the package `Picker`.
- **Title tooltips show shortcuts.** `TitleTips` reads `data-keys="mod+1"` next to `title` and shows the keycaps, like `Tooltip combo`. No code changes needed.
- **Right-click menus keep the card lit.** `ContextMenu` sets `data-open` on the thing it belongs to while it's open, so `.tg-card-hover` cards keep their hover look. No code changes needed.
- **A plain dark dim behind confirm dialogs in dark.** `scrim` is black at 50% in dark (the warm brown looked muddy). **Migration:** remove your own dark scrim override.
- **Page headers wrap.** `PageHeader`'s actions move under the title on narrow pages instead of squeezing it. No code changes needed.

- **Grey tones: Hint is gone.** It was too close to Soft. The tones are Soft, Neutral and Warm. **Migration:** change `data-tangi-greys="hint"` to `"soft"`.

- **Showcase: a simpler tangerines page.** Only the scenes the apps use (idle, watch, record, cheer), no look switches and no code lines; the friends page says how many there are. `listen` still works but no app uses it. No code changes needed.

- **New fonts: Pangolin for handwriting, Bricolage Grotesque for landing headlines.** `font-note` is now Pangolin everywhere (apps and landing pages), shipped in `assets/fonts`, so speech bubbles and notes look the same on Mac, Windows and Linux; `font-hand` is an old name for it. `font-display` (landing headlines) is Bricolage Grotesque instead of EB Garamond; `font-landing` stays DM Sans. All SIL OFL, loaded only when used. **Migration:** remove your own Pangolin, Bricolage or EB Garamond font packages and `@font-face` rules and use `font-note` / `font-display`; don't bold handwriting (Pangolin has one weight).
- **Showcase: the keycap test is gone.** Keycaps stay as they are. No code changes needed.

## 1.0.0 · 2026-11-21


- **Showcase: the temporary Voice vs design system page is gone.** Every pick is applied in this release; the record stays in `proposals/voice-vs-picks.json`. No code changes needed.

- **Colour themes and grey tones.** Ten themes (Tangi, Blue, Teal, Green, Amber, Red, Pink, Purple, Stone, Cocoa) and four grey tones (Soft, Neutral, Hint, Warm), from Tangi Voice, now live in the package (`dist/themes.css`, inside `styles.css` and `tailwind.css`). Turn them on with `data-tangi-theme="blue"` and `data-tangi-greys="neutral"` on `<html>` or any subtree; a theme swaps the accent family from its hue's palette steps, grey tones swap surfaces and text, and every hover, selection and focus follows. `tokens.themes` lists them and each theme's accent for theme tiles. The light grey tones' faint text is a little darker than Voice's so it passes AA. **Migration:** delete your own theme colour tables and any CSS that sets `--tangi-*` per theme; set the two attributes instead.
- **Two-line rows in pickers and menus.** `PickerOption` and `MenuItem` take `description` for a quieter second line (a voice and what it sounds like); with a picture the picture grows to 32 px. No code changes needed.
- **Settings rows shrink in narrow windows.** A `SettingsRow` control can now shrink and moves under the words instead of pushing the card wider. No code changes needed.

- **Hover follows the theme.** `app-hover` is now a light wash of the accent (7% light, 9% dark) instead of ink. New `app-card-hover` (10% / 12%) for a whole card on hover; `Tile`, board cards and anything with `.tg-card-hover` use it, laid over the card's own surface. No code changes needed; use `.tg-card-hover` (or `bg-app-card-hover`) on your own hoverable cards.
- **Stronger success and problem colours.** `status-success` and `status-error` are the palette's green and red one step stronger (600 in light, 400 in dark). No code changes needed.
- **Floating things lift in dark.** New `shadow-float` for menus, pickers, popovers, dialogs and the confirm dialog; in dark it adds a thin light edge, and those surfaces sit on `app-light-box`. Toasts get the same edge in dark. `shadow-dialog` and `shadow-confirm` are old names for it. **Migration:** use `shadow-float` for anything that floats; delete your own dark-mode menu or dialog shadows.
- **Every control is round.** Segmented controls, text fields, search, selects, nav items and tabs are fully round like buttons; a multi-line text box keeps a soft 12 px corner. Cards, menus, dialogs and tiles keep 24 px. **Migration:** remove any `rounded-md` / 12 px corners you put on controls.
- **The picked thing's icon is the theme colour.** The current nav item, a picked option, a checked menu row, the selected tab and segment show their icon in `accent`. No code changes needed.

- **Showcase: Shortcuts' "Used in" shows a small round mark per app** (V, T, D in the app's palette tone; hover for the name, click to see where it's used). No code changes needed.

- **Sizes stay in order inside typed Farsi text.** New `keepNumbersLtr(text)`: shows text with every number-and-unit ("4.5 GB", "12 MB", "1 min", "50%") kept left to right, so it doesn't flip to "GB 4.5". `ScriptText` does it on its own. Pass `{ rtl: true }` when the piece sits inside Farsi but has none of its own (e.g. between two pills). For editors, `numberRuns(text)` returns the runs (`{ text, ltr }`) to build spans from yourself. It only changes how text looks; copying, saving and speaking use the text as typed. **Migration:** where you show text people typed with `scriptProps`, render `{keepNumbersLtr(text)}` inside it.

- **`Dialog` dims the whole window.** It now renders into `<body>`, like `ConfirmDialog` and menus, so a scrolling or rounded parent can't cut off its dimmed, blurred backdrop. No code changes needed.

- **Shortcut keys stay left to right inside Farsi or Arabic** on their own, like pause pills (`.tg-keys`). `LtrPill` is now only for a size or number with a unit that the app puts into Farsi text ("4.5 GB", not "GB 4.5"). No code changes needed.

- **Writing rules: "Calm and helpful about problems" merged into "Toasts and problems"** in GUIDELINES.md (they said the same thing). Showcase: each rule card on Voice & words is one short line, except Toasts and problems and Sentence case. No code changes needed.

- **Farsi in every font, and a fonts-only stylesheet.** Shabnam now sits in every Tangi font stack (`font-sans` first; before the generic fallback in `note`, `hand`, `display` and `landing`). Its files have no Latin letters and a `unicode-range`, so English text doesn't change and it only downloads when Farsi is on screen. Dialog titles, menus, toasts and handwriting get it without wrapping. Arabic, Urdu and the other Arabic-script languages (`:lang(ar)` …) keep the system font. The `@font-face` rules and the Arabic-script rule are in `fonts.css` (still inside `styles.css` and `tailwind.css`); apps that load neither can import `@tangi/design/fonts.css`. `scriptFont()` now returns `"inherit"` and `scriptProps()` only sets `dir`, so handwriting stays handwriting. **Migration:** delete your own Shabnam `@font-face`, `persianFontFace()` calls and any `--tangi-font-*` overrides that add a Farsi font; use `ScriptText` / `scriptProps` for direction only. `font-persian` is an old name for `font-sans`.

- **`Table` columns can wrap.** Add `wrap: true` to a column whose text is a note or a sentence: it runs onto more lines instead of ending in "…". Showcase: Voice & words now shows each writing rule as a card with an example (the same card as Principles), and Say this, not that uses `Table`. No code changes needed.

- **One table look.** `Table` now has a card-cornered `app-line` edge with no fill (it shows what it sits on), a quiet header, roomier rows (44 px, 16 px sides, 14 px at weight 500 as the type scale says) and no line under the last row. Inside `tg-dense` it stays edge to edge with tighter rows and a sticky header. Showcase: the shared shortcuts list uses `Table` too, ⌘K says "Not used yet" instead of naming one app, and clicking the app names in "Used in" shows where a shortcut is used; the app lists are Voice, Tweak, Downloader (Moosh Planner left out for now), and an app with none says "No shortcuts listed yet." **Migration:** remove any border, corners or padding you added around a `Table`; check that fixed column widths still fit their text.

- **Pause pills read "1 s" inside Farsi and Arabic.** `.tg-pause-pill` is now always left to right; it showed "s 1" in right-to-left text. No code changes needed. Showcase: the Right-to-left page is now a "Right to left" section on the Type page, under Other languages (its rules are in GUIDELINES.md).

- **Fewer motion tokens.** `motion-stagger` and `motion-spring` are gone (nothing used them), and `motion-ease-out` is now an old name for `motion-ease`, so there's one settling curve. The Motion page lost its intro, the easing graph, the reduced-motion note and the code example; they're in GUIDELINES.md. **Migration:** stop using `motion-stagger` and `motion.spring`, and use `--tangi-motion-ease` instead of `--tangi-motion-ease-out`. Replace hand-typed timings (`150ms`, `0.2s`) with motion tokens.

- **Showcase: no more Rules lists on pages.** The Shape, Buttons and tangerines pages lost their Rules sections; every rule is in GUIDELINES.md, which is what agents read. GUIDELINES' radius line now includes `rounded-tag` and `rounded-full`, and the tangerines section says to keep their own colours. No code changes needed.

- **New rule: take everything from the package, never copy it.** Added to GUIDELINES.md, the AGENTS.md block and Get started. Don't keep your own copies of components, colour lists, `--tangi-*` values, a bridge that points them at local values, or the package CSS; import them from `@tangi/design` and propose a change if something doesn't fit. **Migration:** if this project has copies like that, delete them and use the package's version (`npx tangi-design check` helps find them).

- **New illustration: the desk with a faint wood grain** (`assets/illustrations/tangi-studio/surfaces/surface-grain.webp`), from the Tangi Studio landing page: the "a little less orange" desk with long, uneven fibres and faint board bands. No code changes needed.

- **One corner for big surfaces, two elevations.** `radius-2xl` (was 28 px) is now 24 px, the same as `radius-card`, so panels, cards, dialogs, tiles and bubbles share one corner. The feature card is gone: `Card` / `.tg-card` / `brown-card` are now flat like `Panel` (an `app-line` edge, no shadow, 20 px padding); `shadow-card` is unused. Elevation is just flat (on the page) or floating (menus, dialogs, toasts). **Migration:** use `rounded-card` for big surfaces; anything that used the feature card's look now gets the flat card automatically.

- **Showcase: look at illustrations bigger.** Click any picture on the Illustrations page to open it in a dialog, with back and next (or ← →) through its group and a Download button in the top right. Showcase only.

## 0.19.0 · 2026-11-20

- **New illustrations: the things on our desk** (`assets/illustrations/tangi-studio/desk/`), from the Tangi Studio landing page, in the Tangi Voice landing page's clay style (the flowered bowl): a flowered cup of tea, a little potted plant, the flowered bowl of tangerines, and an orange notebook with a pencil or a pen. Each comes seen from above (`tea.webp`) and from the side (`tea-side.webp`), cut out on a clear background. Shown on the showcase's Illustrations page. No code changes needed.

- **More Tangi Studio illustrations, and a rule to keep them all here.** From the Tangi Studio landing pages, all in the clay style: the three tangerines (`tangi-studio/tangerines/`: big, small, baby); the room built from pieces (`tangi-studio/room/`: wall, arched window with a night version, shelf, fiddle-leaf fig, floor lamp); the desk surface in three tones (`tangi-studio/surfaces/`: honey, soft, pale); and the whole clay scenes (`tangi-studio/scenes/`: six desks, kitchen, sofa, each with `-night`, and the hills). The showcase's Illustrations page now has a group for each Tangi Studio folder (the desk things weren't listed before). GUIDELINES now says every illustration made for a Tangi project is kept in `assets/illustrations/`. No code changes needed.

- **New `app-line-soft`: quiet lines.** 60% of `app-line`, see-through, so it works on any surface and theme (picked in Tangi Voice's Quiet lines option). Used for dividers between settings rows, list rows, table rows, log rows and message rows, and the resting edge of theme and layout tiles. Outline buttons, pickers, inputs, cards and menus keep the full `app-line`. **Migration:** use `app-line-soft` for row dividers and tile edges (Tangi Voice: replace `--line-quiet`).

- **Fix: Picker with long labels or long lists.** A long option label no longer widens the menu past its edge (the list's column can shrink, so the label ellipsizes). Lists scroll after `min(320px, 40vh)`, so 20+ options always fit above or below the trigger. The menu keeps 16 px from the window edges, like every menu. **Migration:** remove local overrides of `.tg-picker__list` (Tangi Voice: the "remove once the package has it" block in src/index.css).

- **Landing fonts in the design system.** `font-display` is now EB Garamond and the new `font-landing` is DM Sans, the fonts Tangi Voice's landing page uses. Both ship in `assets/fonts` (SIL OFL) and only download where they're used, so apps never fetch them. The Type page has a separate **Other languages** section (Farsi, Arabic, everything else). **Migration:** landing pages can drop their own fontsource imports and use `var(--tangi-font-display)` / `var(--tangi-font-landing)`.

- **Type, simpler.** A style is just a size and a weight from the scale; the showcase's Type page shows each size at the weight it's used, with real examples ("Let's clone your voice." 36/700, "Recent projects" 20/700). Fonts are grouped as App, Landing pages, Handwriting and Other languages (Farsi). One handwriting style: `font-note`; `font-hand` stays as an old name. **Migration:** use `font-note` for handwriting.

- **Every timing is a motion token.** New `ease-pop` (toasts and confirm cards pop in), `ease-out` (settling), `ease-in` (leaving), `exit` 200 ms, `enter` 520 ms, `loop-fast` 0.8 s (spinners, waiting dots; the dots were 1 s) and `loop` 1.6 s (breathing). Components no longer have raw `ms`. **Migration:** use `var(--tangi-motion-*)` for any timing.
- **One tag size.** `Count`, `LevelTag` and the personal-use tag are now the same as `Chip`: 22 px, 13 px text, weight 500, 6 px corners (Count was 20 px; LevelTag was 18 px, 11 px bold). Pause and feeling pills share the corners and weight; their height follows the text. Nothing to change in projects.

- **New: `ScriptLine` and `ScriptLines`**, from Tangi Voice's project lines (the One menu look, decided Nov 17). One tight card with the voice, the text and Play; everything else in ⋯ with Add a feeling / Add a pause sub-menus; a drag handle outside the card that shows on hover; ⌥↑ ⌥↓ to move. **`Picker` shows the picked option's avatar** in its button. **Migration:** Voice can swap its ProjectLines card for `ScriptLine`, passing its VoicePicker or a `Picker` as `voice` and its drag library's handlers as `handleProps`.

- **Walkthroughs use the brand tangerine.** `Walkthrough`'s pictures and doodled tile outlines are now `accent-bright`. Rule for every walkthrough (setup steps, record tips): pictures, outlines and step dots are `accent-bright`; icons, focus rings, recording bars and buttons stay `accent`. **Migration:** a project's own walkthroughs should follow the same split.

- **Splash colours.** New `splash` (the brand tangerine, #FF9043), `splash-pith` (tangi-200 #FEDEC4) and `splash-juice` (tangi-300 #FEC396); green drops use `leaf`. Splash screens should be the happy tangerine, not the deeper accent. **Migration:** a project's splash should fill with `var(--tangi-splash)` and use these instead of its own colours (Tangi Voice: `bg-accent` and `--splash-pith/-drop-*` in tangi.css).

- **Fix: an emoji-only FeelingPill could make the whole page scroll.** Its hidden screen-reader word was placed against the page instead of the pill, so it landed below the window and added a second scroll. Pause and feeling pills are now `position: relative`. Nothing to change in projects; Voice's own copy of the pill may have the same bug.

- **The design system's own CSS uses real token names.** components.css, pieces.css and the brown-card utility no longer read old names (`sidebar`, `sidebar-ink`, `sidebar-ink-dull`, `sidebar-selected`, `bubble`, `bubble-ink`, `brown`); they read `app`, `ink`, `ink-dull`, `app-selected` and `app-box`. Same colours. Nothing to change in projects.

- **Icon buttons line up with text buttons.** Each square button is now as tall as the text button of the same size: `icon-lg` 36 (was 38, next to `lg`), `icon` 34 (was 30, next to `md`), `icon-sm` 30 (was 28, next to `sm`), `icon-xs` 24. Icons stay 18 px. **Migration:** an icon button beside a text button should use the matching size (`icon-lg` beside the default `lg`).
- **A clearer line.** `app-line` is a little stronger (light #EFE8DD → #E4D9C8, dark #3C3735 → #47413E), so outline buttons and pickers, card edges and dividers are easy to see now that every line uses it. Nothing to change in projects.

- **One corner for small boxed words: 6 px.** New `radius-tag` (6 px), used by `Chip`, `Count`, `LevelTag`, `FeelingPill`, `PausePill` and the personal-use tag. They were 4 or 6 px; Tangi Voice's pills were already 6 px. `radius-sm` (4 px) stays for checkboxes and tiny drawings. **Migration:** projects with their own tags or inline pills should use the components or `var(--tangi-radius-tag)` instead of their own copies.

- **Compact theme and layout tiles, from Tangi Voice (decided Nov 17).** `ThemeTile` and `LayoutTile` are both 68 px tall. Theme tiles have no top bar, five to a row (ten themes make two rows). Layout tiles draw one page colour with a thin line where the menu ends, four to a row. **Accent for what people see, brand for decoration:** the ring on a picked tile and the icon wells on big choices and start pills are back on `accent`; `accent-bright` stays on the Tangi tile's swatch and the dots inside the drawings. **Migration:** nothing to change if a project uses the components; if it drew its own tiles, match Voice's Settings → Look.

- **Tangerine is the brand colour, and it's in the palette.** The palette's orange row is now the tangerine family, picked by hand: 100 #FFF1E5, 200 #FEDEC4, 300 #FEC396, **400 #FF9043 (the brand colour)**, **500 #E0702F (the accent)**, 600 #C75D25, 700 #A34C1B, 800 #723E14, 900 #4B2915. `accent-bright` is orange-400 and `accent` is orange-500; the build fails if they drift apart. The Brand page shows Brand (Tangerine) with its picked tiles and icon well, then Accent with ticks, toggles, progress and its states. The palette calls the row "tangi" and marks brand and accent on the swatches. **Migration:** `orange-*` ramp values changed. If a project uses them (landing pages, charts), check they still look right.

- **The happy tangerine for little things.** New `accent-bright` (#FF9043, the big tangerine's colour) with `on-accent-bright` (white ticks). It's for decoration only: the ring on a picked theme or layout tile, the dots in their drawings, the Tangi theme tile, and icon wells on big choices and start pills. It doesn't pass contrast on purpose, so buttons, toggles, checkboxes and text keep `accent` (#E0702F). **Migration:** use `accent-bright` for picked picture tiles, little drawings and icon wells; keep `accent` for everything people must see.
- **One line colour.** `outline-line` now points to `app-line`, so outline buttons, pickers, cards and inputs all share the same edge. `app-divider` stays only for the stronger edges of empty checkboxes and radios, scrollbars and slider handles. **Migration:** nothing breaks; use `app-line` in new code.

- **One hover, one selected, one pressed.** `app-hover` (ink 6% light, 8% dark), `app-selected` (accent 15% / 18%) and `app-active` (accent 28%) are now the only state colours. All three are see-through, so they work on the page, cards and menus alike. Selected and pressed are mixed from `--tangi-accent` in CSS, so they follow an app's colour theme (Blue, Teal…) with no extra work. `row-hover`, `row-selected`, `menu-hover`, `menu-selected`, `sidebar-button` and `app-selected-item` now point to these. Tokens can now be a `tint` (a percentage of another colour). **Migration:** nothing breaks; use `app-hover` / `app-selected` / `app-active` in new code. If the project mixes its own selected or pressed colours from its theme accent (like Tangi Voice's `color-mix` rules in `tangi.css`), those can go: the tokens do it now.

- **Clearer grey text in light mode.** `ink-dull` is a little darker (#5F544B → #534A42) and `ink-faint` a little lighter (#776B61 → #7C6F65), so the two greys are easier to tell apart, like they already are in dark mode. Dark is unchanged. Projects using the tokens get this on update; if a project copied the old hex values, replace them.

- **Showcase colour cards.** Each card shows just the name and what it's for. Hover the Light or Dark half for a copy icon and its value; click to copy. Click the card to open "Where it's used", with the count and a small preview of each place. Showcase only, nothing to change in projects.

- **Fewer colours.** Removed `sky`, `ink-warning` and `app-shade` (nothing used them). `sidebar`, `sidebar-line` and `brown` are now old names that point to `app`, `app-line` and `app-box`, since no app has a darker sidebar or a brown feature card any more. **Migration:** replace `--tangi-sky`, `--tangi-ink-warning` and `--tangi-app-shade` if a project uses them (`ink-dull` or `status-warning` for warnings); `sidebar`, `sidebar-line` and `brown` keep working.

- **Illustrations live in the design system.** `assets/illustrations/` holds the soft 3D tangerine pair and every picture from Tangi Voice's landing page (header pieces, how it works, faces, sketches, doodles), shown on the showcase's Illustrations page. The style rule is in GUIDELINES: soft 3D, clear background, no ground shadow. **Migration:** apps take shared pictures from `@tangi/design/assets/illustrations/` instead of keeping their own copies.

- **The orange is a step deeper in light: `accent` #E0702F** (hover #D4652A, pressed #C75D25; `row-selected` follows). White ticks on it now pass 3:1 (they were 2.4:1). Dark stays #F59A68. The orange carries ticks, toggles, picks, focus and progress, never words. The checkbox tick is now the same tick icon as `Picked` and `OptionCheck`. **Migration:** none, unless an app hard-codes #F28C55; replace it with `var(--tangi-accent)`.

- **Progress always says how far along it is.** `Progress` shows the percent next to the bar, or your own words with `text` ("About 2 min left", "3 of 6"). The bar alone is too faint to read (its fill is close to its track). `text={null}` hides the words when the same number is shown right next to it. **Migration:** where an app already prints the number beside a `Progress`, pass `text={null}`; elsewhere, pass `text` with the best words (time left or "3 of 6") if the percent isn't the most useful.

- **Dark is less brown, and the themes are just Light and Dark.** No more Apricot, Linen or Mocha. Every dark surface, line, text and menu colour keeps its lightness with a quarter of the old brown, and the surfaces are a little lighter (page #1E1B1A, cards #292625, ink #F2EFEC, faint text #96908C). The accent stays the same (#F59A68). Code colours follow: the neutral ones go grey too. All 46 text pairs still pass AA. Chosen in Tangi Voice ("Charcoal, lighter"). **Migration:** Tangi Voice drops its own dark values in `src/tangi.css` (the `.tangi-dark` block) and `src/app/theme/darks.ts`, keeping the old browns only as a Design option if wanted. Other apps need no change.

- **Landing pages use the app design.** Same colours, type and components as the apps. `paper`, `espresso` and `burnt` stay so nothing breaks, but they're no longer for new work. **Migration:** Tangi Voice's landing page (`src/landing/*.css`) and Tangi Downloader (`src/App.tsx`, `src/style.css`) move from `paper`/`espresso`/`burnt` to `app-box`/`ink`/`accent` and the system components.

- **New pieces go to the design system by themselves.** `npx tangi-design propose <id> --name … --what … --picture shot.png` sends a piece the app built (or draws differently) to the design system's `proposals/` folder, where the showcase lists it under Review. The AGENTS.md block now tells every project's agent to do this without being asked. **Migration:** run `npx tangi-design sync` so the project's AGENTS.md has the new rule.

- **Tangi Voice's pieces are now in the system.** `ThemeTile`/`ThemeTiles` (light tick on the pick), `LayoutTile`/`LayoutTiles` (all four drawings show the same page card), `StartPill`, `Rail` (with `look`), `ScriptBox`, `StoryCard`, `RecordingBars` (Stop is primary), `PausePill`, `FeelingPill`, `MenuPanel`/`MenuRow`, `FeelingsMenu`, `ColonMenu`, `QualityMenu`, `LanguageMenu`, `PersonalUse` and `Walkthrough`. Their styles are in the new `pieces.css`, included in `styles.css` and `tailwind.css`. **Migration:** Tangi Voice replaces its local copies with these, one at a time; other apps use them where they need the same thing.

- **Toasts, shortcuts and Persian for every app.** `TOASTS` and `APPS` list every toast each app shows (all of Tangi Voice's to start). `SHORTCUTS` lists each app's keys and `SHARED_SHORTCUTS` the ones that mean the same everywhere. New `font-persian` token and Shabnam shipped in `assets/fonts` (SIL OFL, loads only for Persian letters), with `scriptFont`, `ScriptText` and `LtrPill` helpers. **Migration:** apps add their toasts and keys to the catalog; Tangi Voice can drop its own Shabnam copy and `@font-face` and use `font-persian`.

- **Six button kinds.** `primary`, `secondary`, `outline`, `ghost`, `link` and `danger` (plus the rare `danger-solid`). Stop recording is now `primary` and "Keep it" is `secondary`; the old `recording` and `soft` names still work but look like those two. Icon before the words; an arrow or caret that means next or opens goes after. Two buttons together: the other one first, the main one last. `ConfirmDialog`'s Keep it is secondary now. **Migration:** replace `variant="recording"` with `primary` and `variant="soft"` with `secondary`.

- **Tooltips sit under what they point at.** 6 px away, centred under the target, above only if there's no room below. If it would run off the screen it lines up with the target's left or right edge. No code change needed.

- **One way to title and pick in menus.** `MenuLabel` and the new `Picker` `title` are the same small 13 px title (no more caps). Picker options take `avatar` (a 28 px circle) besides `icon` (18 px box). Menu dividers run edge to edge. A menu with no icons no longer keeps an empty space for them. The picked row is the same everywhere: `row-selected`, 16 px corners and `Picked`. **Migration:** menus and pickers built locally (Tangi Voice's voice picker and language menu) should use `Picker` or these classes so their picked row matches.

- **Settings rows match Tangi Voice.** Label and hint are both 15 px, padding 14×20 px, and the control moves under the words when the card is narrow. **Migration:** Tangi Voice can use `SettingsRow` in place of its local `Row`.

- **Menus, tooltips and narrow titles now match Tangi Voice.** Menu rows (`Menu`, `ContextMenu`) are 40 px tall with 16 px text, like Voice's right-click menu. Tooltips are 14/20 px text, 6×12 px padding and 12 px corners, like Voice's `.tip`. In a page narrower than 34 rem (a CSS container), `.tg-page-title` steps down to 30 px and `.tg-page-subtitle` to 16 px. **Migration:** Tangi Voice can drop its own `.tangi-menu` rows, `.tip` and narrow-title rules in `src/tangi.css` and use `ContextMenu`/`MenuItem`, `Tooltip`/`TitleTips` and `PageHeader`.

- **App frame classes, from Tangi Voice's "Clear · soft" layout.** `.tg-frame` puts the nav straight on the page colour (`app`), with no darker sidebar. `.tg-page-panel` makes the page an inset panel in the same colour with a faint `app-divider` hairline and `radius-card` corners. **Migration:** apps with a sidebar on `bg-sidebar` move it to the page colour (`tg-frame` on the shell) and wrap the page in `tg-page-panel`. Tangi Voice already looks like this.

- **Bigger, tidier type scale, matched to Tangi Voice.** `text-xs` is now 13 px (was 12) and `text-sm` 15 px (was 12.8), with line heights 1.45 and 1.5. `text-tiny` is 11 px. `md` stays 14 px for compact controls. Every component now takes its size from the scale (no more 10.5, 12.5, 13 or 13.5 px), so tooltips, chips, hints, menus, toasts and the dense tools all move to 11/13/14/15 px. Hints under fields, settings rows, radios and option checks are all 13 px. `tangi-design check` now flags px font sizes (`font-size: 13px`, `fontSize: 15`, `text-[17px]`) and suggests the token. **Migration:** remove local overrides that only bumped the scale (Tangi Voice: the `--text-xs` / `--text-sm` lines in `.app-shell` in `src/tangi.css` now match the system). If a screen was tuned for the old 12/12.8 px sizes (Tangi Voice's onboarding), check it and pin it with `tangi-exception` only if it really needs the old size. Then replace px font sizes that `check` lists with `text-*` classes.

- **Words: casual and clear, never cheesy.** The tone is now "Casual and clear, like a helpful friend. Never cheesy." No jokes or fruit puns in buttons, messages or errors; the tangerines bring the fun. Use the same words for the same thing everywhere, and no comma before "and" or "or". The four principles are now Simple (fewer clicks, steps and things to think about), Playful (fun, casual and clear), Warm (soft colours, round corners, friendly words) and Helpful (what happened and how to fix it, in plain words; it replaces Honest), the same in GUIDELINES.md and the showcase. **Migration:** reword UI text that uses puns or jokes ("Peel you later!", "Adding a little zest…", "Nice one!") into plain words that say what happened.

- **Primary buttons are ink** (Tangi Voice's "Ink" main buttons): fill `ink`, hover ink 86% into the page, pressed 76%, text `app`. Dark in light mode, light in dark mode. Disabled is ink 9% with `ink-faint` text. The theme colour stays for switches, picks, focus and links, not buttons. **Migration:** nothing to change; remove any local override that made main buttons ink. If something relied on primary being orange (e.g. an orange "Record" call to action), check it still reads as the main step.

- **Contrast is now enforced.** `pnpm build` checks 46 text-on-surface pairs (ink, ink-dull, ink-faint on the page, cards and sidebar; text on accent, Stop, selected rows and code) in both themes and fails below AA (4.5:1). The results ship in `tokens.contrast`. Dark `ink-faint` is a touch lighter (#A08878, was #9A8272) so it reads on cards (was 4.48:1). No migration.

- **16 new components.** Shared: `Menu`, `ContextMenu`, `MenuItem`, `MenuSub` (flyout), `MenuSeparator`, `MenuLabel`; `Popover`; `SettingsGroup` + `SettingsRow`; `Tabs` (line, pill); `RadioGroup`; `GrowTextarea`; `Spinner`; `Skeleton`; `ToastGallery`. Tools (for Tangi Tweak and other developer tools): `Toolbar` (+ spacer, separator, status), `Tree`, `Split`, `StatusBar` + `StatusItem`, `Table`, `LogList`, `LevelTag`, `Highlight`, `FilterBar`, `CodeBlock`, `monacoTheme()`, and the `tg-dense` container. New `code-*` colour tokens (light and dark, readable on `code-bg`). No dependencies added. Additive; no migration.

## 0.18.0 · 2026-11-14

From Tangi Voice (Sepideh's decided picks, Nov 5 to Nov 11; trials left out):

- **Light background: Linen.** Page `app` #FBF8F3 with white cards (`app-box` #FFFFFF), `app-hover` #F4EEE5, `app-line` #EFE8DD, `app-selected` #FBE4CF, `sidebar` #F4EFE7, `sidebar-line` #E8E0D4. Ink is a touch cooler: `ink` #2B211A, `ink-dull` #5F544B, `ink-faint` #776B61. Dark (Mocha) keeps its main surfaces; its derived tokens are tuned (`app-light-box` #33251D, `app-button`/`app-overlay` #2E211A, `app-input` #261B15, `menu` #261B15, `menu-hover` #6B3414, …).
- **Older alias names with their own values.** `app-light-box`, `app-darker-box`, `app-overlay`, `app-button`, `app-input`, `app-focus`, `app-selected-item`, `app-frame`, `app-slider`, `app-explorer-scrollbar`, `sidebar-button`, `sidebar-divider`, `sidebar-shade`, `brown-soft`, `card-ink` and `menu*` now carry tuned values per theme instead of pointing at a core token. Same names, nothing renamed.
- **Tangerine is the soft orange.** `accent` #F28C55 (dark #F59A68), hover #EA7C42 (#F7AC82), pressed #DD6E34 (#E8864F). Text on it (`on-accent`) is dark brown #2A160B in both themes. New `on-pick` (the tick on `Picked`, checkboxes and option checks: white in light) and `on-recording` (Stop recording's text: always cream). New `.tg-accent-ink` for small accent text.
- **Row hover is a wash of ink** (6% light, 8% dark) instead of accent 5%. Row selected stays accent 13%.
- **Buttons are "Medium" by default:** `lg` is 36 px with 15 px text and 5×12 padding (was 38 px, 16 px); `icon` is 30 px (was 32).
- **Controls are "Even":** secondary buttons, pickers, segmented tracks and the off switch share one fill, a little ink into the surface: ink 9% on the page (hover 14%), ink 6% on cards (hover 10%). Replaces the page-colour dip; `--tg-button-fill` is gone (use `--tg-control` / `--tg-control-hover` if you must override).
- **Danger is soft red:** a red tint with deep red text (light: error 13% into the card, text error 78% with black; dark: 42%, text 18% with white). New `danger-solid` (white on deep red) for the rare loud case. ConfirmDialog's action uses the soft red.
- **Title spacing is "Natural":** page titles −0.025em (was −0.05em), section titles −0.01em, other headings −0.015em.
- **Fields:** a soft tangerine border on hover (accent 16% into the card) and focus (28%); no glow ring.
- **Toasts:** new `heads-up` kind (amber `Warning`). Stay times: done and info 4 s (6 s with an action), heads-up 8 s, problems until closed. A toast that stays gets a ×; clicking a toast no longer closes it, and its words can be selected. One action pill (`action: { label: "Undo", onClick }`). Spring motion (520 ms with a little overshoot in, 220 ms out, scales from 0.9; a plain 200 ms fade with reduced motion). `toastDuration()` exported.
- **New components:** `Notice` (a standing heads-up pill, amber or red), `CopyField` (read-only value + Copy, "Text copied"), `Slider` (4 px track, 14 px knob), `WaveDots` (bobbing "…").
- **Words:** one sentence per line; never an em dash.
- **Migration:**
  - Remove local overrides of the background, accent, row hover, button size, title tracking, controls fill and soft-red danger that match the values above; the package now ships them.
  - Text on the accent is now dark. If you put white text or icons on `bg-accent`, use `text-on-accent`; ticks on an accent dot use `on-pick`; Stop recording uses `on-recording`.
  - Replace any use of `--tg-button-fill` with `--tg-control` (and `--tg-control-hover`).
  - Toasts of kind `error` now stay until closed; if a problem toast should still go away by itself, pass `duration`. Code that relied on click-to-dismiss should use the × or an action.
  - Where a destructive button must stay loud (solid red), use `variant="danger-solid"`.

- **A button on a toast shows in dark mode.** Secondary's dip (the page colour) nearly vanished on the dark toast, the lightest surface on screen (1.2:1). In dark it's now a lighter pill (13% ink into the toast colour, 20% on hover). Light is unchanged. No migration.
- **Toasts are wider: 600 px at most** (was 520). At 520, a toast with a button ("Open Storage settings") wrapped its words onto a third line. At 600 every one of Tangi Voice's 32 toasts fits in two lines. No migration; a project that sets its own toaster width (Sonner's `--width`) should match it.
- **Tooltips sit above everything.** `.tg-tip` was z-index 70, so a tooltip on a button inside a toast (Sonner draws toasts at 999999999) showed behind the toast. Now it's the top layer. No migration.

## 0.17.0 · 2026-10-31

From Tangi Voice:
- **Secondary is fill only, outline is line only.** `tg-button--secondary` no longer draws its faint `app-line` border (transparent, on hover too), so it no longer looks like `outline`. This also applies to Pickers, which use secondary by default.
- Without the border, secondary's fill (`app-button`) would vanish on cards (`app-box`, the same colour). So on `app-box` surfaces it now fills with the page colour (`app`) and reads as a soft dip. That covers `tg-panel`, `tg-dialog`, `tg-popover`, `tg-board__card` and anything with Tailwind's `bg-app-box`, automatically through `--tg-button-fill`. Add `class="tg-on-box"` to other custom boxes.
- **Migration:** nothing to change in code. Drop any local override that removed the secondary border. If a custom card isn't `bg-app-box` or a `tg-*` surface but has the `app-box` colour, add `tg-on-box` to it.

## 0.16.0 · 2026-10-31

From Tangi Voice:
- **New colour token `outline-line`** (Lines): a soft neutral ring. Light `#eadcc5` (app-divider 55% into app-box), dark `#574b44` (ink 22% into app-box). `tg-button--outline` uses it instead of `app-divider`, which read as a dark ring. The border stays the same on hover; the fill still turns `app-hover`.
- **`Picker` `variant`**: `"secondary"` (default) or `"outline"`, for a picker that sits straight on the page. Replaces hand-styled `className="tg-picker--outline"`.
- **Fix: Picker menu placement.** The menu was measured before it had its width, so it could open at the window's left edge. It now measures at `menuWidth` and lines up with the trigger. Workarounds can go.
- **Fix: `md` buttons are 14 px text** (new `text-md` token, 0.875rem). They were 12.8 px (`text-sm`).
- **Migration:** drop any local outline-ring colour and use `--tangi-outline-line` / `border-outline-line`. Replace `className="tg-picker--outline"` and its CSS with `<Picker variant="outline">`. Remove Picker placement workarounds.

## 0.15.0 · 2026-10-30

- **Button**: new `outline` variant (bordered `app-divider`, no fill, hover `app-hover`) and `link` variant (accent text, underline on hover, no padding). New sizes `xs` (24 px, 12 px text, 14 px icons), `icon-xs` (24), `icon-sm` (28) and `icon-lg` (38); `lg` (38) stays the default. Still pill-rounded.
- **`ButtonGroup`**: buttons joined in a row; only the ends are rounded. CSS: `tg-button-group`.
- Additive, no migration. Use `outline` / `link` instead of hand-made bordered or link-looking buttons, and `ButtonGroup` instead of hand-joined button rows.

## 0.14.0 · 2026-10-25

From Tangi Voice:
- **Toasts.** `Toast` is the pill: bottom centre, no outline, radius 16, padding 16×10, 15 px `ink`, max `min(520px, 100vw - 48px)`. It's `app-box` (`app-light-box` in dark) with the new `shadow-toast` token. Icons only where they help: success green `CheckCircle`, error red `WarningCircle` (both fill on hover), info none, and none when the words have an emoji.
- `<Toaster />` places them: 28 px from the bottom, 10 px gap, 3 visible, older ones tucked behind the newest, hover spreads them and pauses the timers. Gone after 4 s (6 s for errors) or on click. `toast(text, { kind })` and `toast.dismiss(id)`. CSS: `tg-toast`, `tg-toaster`.
- **Message catalog.** Every app keeps its toasts in one file: `message(kind, where, words, sample)`; `notify = createNotify(MESSAGES)` then `notify("freed", "4.5 GB")`. `<MessageCatalog />` lists them (kind, words, where, id, Show) for a design page. `why(e)` turns anything thrown into the reason.
- Copy: plain and short. Say what happened and the one thing to do. Problems start with "Couldn't …" plus the reason.
- **Migration:** move every toast into one catalog file and call `notify(id, …)` instead of raw toasts. Mount `<Toaster />` once, or keep Sonner with `position="bottom-center" offset={28} gap={10} visibleToasts={3}` rendering our `Toast` via `toast.custom` and passed as `createNotify(MESSAGES, show)`. Drop outlines and per-kind backgrounds from old toasts. Add `<MessageCatalog />` to the app's design page.

## 0.13.0 · 2026-10-24

From Tangi Voice:
- **Every icon is 18 px**, line 1.8, everywhere: buttons with a label, icon-only buttons, menus and right-click menus, list rows, inline with text, and info icons. `ICON_SIZE` and `<Icon>` now default to 18 (was 16). Token `icon-inline` is now 18px.
- Only exceptions, set with an explicit `size`: navigation 20 px (top tabs, sidebar) or 22 px (rails, docks), one size per nav; tiny glyphs inside another shape 12 px (keycaps, Picked tick, checkbox tick, avatar play/stop badge, chip glyph); big pictures headlining a tile or large round button 20–24 px (new token `icon-tile`, 24px).
- **Migration:** remove `size={16}` (and other explicit sizes) from icons that aren't one of the exceptions, especially info icons next to 18 px buttons. Keep explicit sizes only for nav, tiny glyphs and tile pictures. Anything sized from `--tangi-icon-inline` grows from 16 to 18.

## 0.12.0 · 2026-10-24

From Tangi Voice:
- **`OptionCheck`**: a choice inside a dialog or panel. The whole soft card is the click target (`role="checkbox"`, `aria-checked`): `app-box`, hover `row-hover`, checked `row-selected`. A 20 px tick box (6 px radius, 2 px `app-divider` border) fills `accent` with a bold `on-accent` tick. A 16 px medium title and an optional 14 px `ink-dull` `hint`. Sizes and numbers go in the hint, so the title never wraps. CSS: `tg-option-check`.
- **`ConfirmDialog` `extra`**: optional slot under the message for an `OptionCheck` (or similar), left-aligned with a 20 px gap. When present, the card widens from 24 rem (max-w-sm) to 28 rem (max-w-md). Buttons unchanged.
- **Migration:** replace bare checkboxes inside dialogs and panels with `OptionCheck` (move sizes and numbers into `hint`). If a confirm asks an extra question, pass it as `ConfirmDialog`'s `extra`. `Checkbox` stays for list rows.

## 0.11.0 · 2026-10-24

From Tangi Voice:
- **`Picker`**: choose one of many. Large secondary pill with the current choice and a caret that turns while open (`aria-label` "<what>: <current>"); a popover 8 px away, end-aligned by default, of `Option`-style rows (16 px, `row-hover` / `row-selected` + `Picked`, optional icon), role listbox/option. Picking, Esc or a click outside closes it; arrow keys, Home and End move. Optional `footer` for one extra action under a full-bleed divider (`tg-picker__action`). CSS: `tg-picker`, `tg-popover`.
- `Select` (the styled native select) is now only for long native lists inside forms; use `Picker` instead.
- Copy rule: help actions go in the picker's footer where they apply, not as orange links under a field's label.
- **Migration:** replace `Select` / native `<select>` for one-of-many choices with `Picker`. Move help links from under a field's label into that picker's `footer`.

## 0.10.1 · 2026-10-24

From Tangi Voice (confirmed):
- `Voice` (`VoiceIcon`, hover fill: the square fills, the bars show through) is the "use" icon in every app: **"Use again"** (reopen the editor with the same voice and text) and "Use this voice" in voice menus.
- Tooltip rule: an icon-only button's tooltip names what happens to the user's thing ("Use again", "Save audio", "Delete"), not where it navigates ("Open in Speak"). Word list: say "Use again", not "Open in Speak", "Reuse" or "Duplicate".
- **Migration:** rename tooltips like "Open in Speak" or "Reuse" to "Use again", and give that action the `Voice` icon.

## 0.10.0 · 2026-10-24

From Tangi Voice (final picks):
- **Tooltip look is now Cosy** (was Snug): a touch bigger (13.5/19 px text, padding 5×11, radius 13, 9 px tail, keycaps 20 px with radius 7 and 12 px glyphs). Same thin outline, no shadow, tail centred on the target, same behaviour.
- **Icon sizes:** an icon left at the default size is now **18 px** inside buttons, links and menu rows (icon-only or next to a label; was 16) and **20 px** in nav items. New tokens `icon-inline` 16, `icon-button` 18, `icon-nav` 20, `icon-rail` 22, `icon-key` 12. Line weight stays 1.8. Default-size icons get the class `tg-icon-auto`; an explicit `size` always wins.
- **New hover fills:** `Voice` (`VoiceIcon`, "Open in Speak"): the square fills, the five bars show through. `SaveAudio` (`Download03Icon`, "Save audio"): the front box fills, the arrow shows through.
- **`Avatar`** (`tg-avatar`): AI covers (`kind="cover"`) have no outline; uploaded photos (`kind="photo"`) keep a thin 10% ring; fruit friends (`kind="fruit"`) aren't cropped. `playing` glows softly in the accent (photos: a soft accent ring).
- **Migration:** remove explicit `size={16}` from icons inside buttons and menu rows so they follow the 18 px rule. In a nav, give every icon the same size (20, or 22 in an icon rail). If the app styles tooltips itself, remove that so Cosy shows. Show voice pictures with `Avatar`.

## 0.9.1 · 2026-10-23

From Tangi Voice:
- Tooltip: the tail is now in the middle. The tip is centred on whatever is hovered; it only shifts sideways to stay on screen, and the tail still points at the target's centre.
- **Migration:** none; run `npx tangi-design update`.

## 0.9.0 · 2026-10-23

From Tangi Voice:
- **Tooltip ("Snug")**: `Tooltip` (wrap an element; `label`, optional `combo` for a shortcut) and `TitleTips` (mount once; every `title="…"` uses it). Cream, 1 px `app-line` outline, no shadow, 13/18 px, padding 3×9, radius 11, flat keycaps (18 px, radius 6, 10 px glyphs), small outlined tail on the left pointing at the target's centre. 500 ms hover delay, instant on keyboard focus and within 400 ms of another tip; 6 px gap, above or below, kept on screen; drawn on `<body>`; hides on leave, click, scroll or Esc. CSS: `tg-tip`.
- **Migration:** every icon-only button needs a tooltip: wrap it in `Tooltip`, or mount `<TitleTips />` at the app root and give it a `title`. Replace homemade tooltips and the browser's grey ones. Don't put essential information only in a tooltip.

## 0.8.0 · 2026-10-23

From Tangi Voice:
- **`ConfirmDialog`** (`tg-confirm`): asks before anything that can't be undone (delete a voice, a project, all of history). Warm dimmed, slightly blurred backdrop (new colour `scrim`); a centred card on the page colour, 28 px radius and padding, soft warm shadow (new `shadow-confirm`), springing in from 92%. Rendered into `<body>`. Optional picture, a short question, two short lines max (what goes, what stays). **Keep it** (focused) then the red action. Esc or the backdrop cancel.
- New button variant `soft`: peach (`app-selected`, hover `app-active`), no outline. Used for Keep it.
- `react-dom` (18+) is now a peer dependency (for the dialog's portal).
- **Migration:** where the app deletes a whole thing (a project, a voice, all of something) without asking, or with a homemade modal or `window.confirm`, use `ConfirmDialog`. Keep `ConfirmButton` ("Sure?") for small in-place deletes.

## 0.7.2 · 2026-10-23

From Tangi Voice:
- History / Clear history (`HistoryIcon`, named `ClockCounterClockwise`) has no filled version: filled, the open circle and arrowhead broke into a blob. It stays a line, like New voice, New project and the zip folder.
- **Migration:** none; run `npx tangi-design update`. If the app keeps its own fill table, make `HistoryIcon` line-only.

## 0.7.1 · 2026-10-23

From Tangi Voice:
- Zip folder (`FolderZipIcon`, `FolderZip`, e.g. "Save each line separately") has no filled version: filled, the zip broke into a blob. It stays a line, like New voice and New project.
- Trash (`Delete02Icon`, `Trash`): only the bin fills. The lid and handle stay a line; the two inner lines stay see-through gaps.
- Rule (Icons page, GUIDELINES): only the body fills, never small parts on top. If a fill would look broken, the icon stays a line.
- **Migration:** none; run `npx tangi-design update`. If the app has its own copy of these fills (an `icon(svg, name, { fill, knock, hole })` table), make `FolderZipIcon` line-only and `Delete02Icon` `{ fill: [0], knock: [2, 3] }`.

## 0.7.0 · 2026-10-23

From Tangi Voice:
- New project (`FolderAddIcon`, `FolderPlus`) has no filled version: the plus disappeared into the fill. It stays a line, like New voice. The Icons page lists the line-only icons.
- **Named icons match Tangi Voice's set.** Added `KeyCommand`, `KeyOption`, `KeyEnter`, `SpeakWave`, `VoiceSpark`, `Folder`, `FolderOpen`, `FolderZip`, `FolderPlus`, `Clock`, `Gear`, `LayoutIcon`, `SendUp`. `Export` is now `FileExportIcon` (was a share arrow).
- New entry points: `@tangi/design/react/icons` (the named icons and `icon()`, nothing else) and `@tangi/design/icons.css` (only the hover-fill rules; already part of `styles.css` and `tailwind.css`).
- **Migration:** if you used `Export`, it now shows a file with an arrow instead of a share arrow. To move an app's own icon file onto the shared set, see "Icons" in the README.

## 0.6.0 · 2026-10-23

From Tangi Voice:
- **Filled icons are hand-picked.** Rule: an icon only gets a filled version if it reads cleanly at 16–20 px; otherwise it stays a line, even on hover. `src/react/fill-overrides.ts` now holds Tangi Voice's per-icon table (`fill`, `knock`, `hole`, plus `add` for fill-only shapes like the pencil's body). It drives both `variant="filled"` and the hover fill. New voice (`AiVoiceIcon`), Export (`FileExportIcon`) and the music file (`FileMusicIcon`) have no filled version.
- **Hover fill on more named icons.** Every named icon with a hand-picked fill (Copy, Trash, Gear, Clock, Folder, Eye, Info, Warning, …) now turns solid when its button, link, menu item, option or tile is hovered, focused or highlighted, not just mic, play, pause, stop, sparkle and laptop. `weight="bold"` keeps a plain thicker line. New `variant="hover"` on `<Icon>`.
- **Hover vs selected for rows you pick from:** tokens `row-hover` (accent 5%) and `row-selected` (accent 13%) (`bg-row-hover`, `bg-row-selected`, `var(--tangi-row-hover)`); `Option` (`tg-option`) rows and the `Picked` mark (`tg-picked`). Pointing should never look like choosing.
- **Migration:** use `Option` + `Picked` (or `bg-row-hover` / `bg-row-selected`) for voice lists, menus, engine tiles, history and picture pickers instead of `app-hover` / `app-selected`. Tangi Voice can drop its own `--row-hover`, `--row-selected` and `Picked` in favour of these once it moves onto the package.

## 0.5.0 · 2026-10-23

- **Palette ramps:** every hue (`red` … `stone`) now has `100`–`900` for illustration, marketing and charts, the same in both themes (`bg-blue-300`, `var(--tangi-blue-300)`). `tangi-design check` accepts them.
- **Tailwind's default palette is switched off** in `@tangi/design/tailwind.css`: only Tangi colours (plus `white` and `black`) exist.
- Tokens regrouped: accent, interface, buttons (`recording`), mascot and marketing colours. GUIDELINES opens with Tangi's character and lists every alias.
- Showcase: an overview of Tangi's character and voice; colour is now Brand (accent + tangerines), Interface and Palette; the Buttons page shows the colours each button uses.
- **Migration:** if the project uses `@tangi/design/tailwind.css` and default Tailwind colours (`bg-slate-100`, `text-gray-500`, `bg-sky-200`, …), those classes stop working. Run `npx tangi-design check` and swap each for a Tangi token, interface tone or ramp.

## 0.4.2 · 2026-10-23

- Credits: the Icons page, README and guidelines name the icon set (Hugeicons Stroke Rounded, free, MIT); `THIRD-PARTY-NOTICES.md` carries its license and ships with the package.
- **Migration:** none.

## 0.4.1 · 2026-10-23

- Filled icons: inner shapes are cut out at their full size (shape plus stroke), so small details stay readable; lines that only touch a shape (an alarm clock's feet) are no longer cut out of it. Hand-made rules for icons that need them live in `src/react/fill-overrides.ts` (Cos: no fill; Cottage: the house filled, window and door cut out).
- Showcase: the Icons page is one library with an "In our apps" filter (from `scripts/apps.json`, refreshed by `pnpm dev`); code snippets copy with an icon button.
- **Migration:** none.

## 0.4.0 · 2026-10-23

- **Surfaces consolidated.** 23 core colours instead of 57 near-duplicates: `app`, `app-box` (raised), `app-dark-box` (sunken), `sidebar`, `app-hover`, `app-selected`, `app-active`, `app-line`, `app-divider`, `sidebar-line`, … Every other surface name still works as an alias of a core token, so nothing breaks, but a few look slightly different: `app-input`, `app-button`, `app-overlay`, `app-light-box`, `app-focus`, `menu`, `sidebar-box` and `bubble` are now exactly `app-box`; `app-darker-box`, `app-overlay-shade` and `app-slider` are `app-dark-box`; `menu-hover` and `sidebar-button` are `app-hover`; `app-frame` and the scrollbar are `app-divider`; `card-ink` is `ink` and `bubble-ink` is `ink-dull`. Dark `app-divider` is now a visible line (#5a4435) instead of near-black.
- **Palette:** `red`, `orange`, `amber`, `green`, `teal`, `blue`, `purple`, `pink`, `cocoa`, `stone`, each as `{hue}-faint`, `{hue}` and `{hue}-ink`, in both themes (Tailwind `bg-green-faint`, `text-blue-ink`; CSS `var(--tangi-purple)`). Computed in OKLCH to sit with the brand; ink steps are checked for 4.5:1.
- `status-success/warning/error/info` now point to the palette's green, amber, red and blue (slightly warmer than before). The danger button uses `on-accent` text.
- **Components:** `Checkbox`, `Switch`, `Chip`, `Count`, `Dot`, `Segmented`, `Select`, `Input`, `Textarea`, `Field`, `SearchField`, `Progress`, `DayPicker`, `List`/`ListRow`, `Board`/`BoardColumn`/`BoardCard`, `Dialog`, with matching `tg-*` classes. Built from the Moosh planner's week strip, view switcher, task rows, board and task dialog.
- **Icons:** the whole Hugeicons Stroke Rounded set (about 6,000) via `@tangi/design/icons`: `<Icon icon={Calendar03Icon} />`. Every icon, and the named ones, take `variant="filled"`; about two thirds get a generated solid version, the rest a bolder line.
- Showcase rebuilt with a side navigation: one page per foundation, component group, icons, mascot, avatars and words. Each colour lists the components that use it.
- **Migration:** nothing is required. Then, where it fits: replace homemade checkboxes, chips, segmented controls, selects, dialogs, week pickers and board columns with the new components; move project and tag colours onto palette tones; switch alias names to their core token (see the showcase's Surfaces page); import extra Hugeicons from `@tangi/design/icons` instead of `@hugeicons/*`.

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

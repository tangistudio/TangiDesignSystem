<!-- tangi-design:start · managed by `npx tangi-design sync`, edit templates/AGENTS.project.md in the Tangi Design System instead -->
## Tangi design system

This project uses the shared **Tangi design system** (`@tangi/design` v{{version}}, {{source}}): the single source of truth for colour, type, shape, icons, components, the tangerine mascot and how Tangi writes. This project only consumes it.

**Before any UI or copy work, read `node_modules/@tangi/design/GUIDELINES.md`.**

Rules:
- Write casual, clear and helpful words. Never cheesy: no jokes or puns in buttons, messages or errors. Use the same words for the same thing everywhere.
- Style with Tangi tokens only: Tailwind classes such as `bg-app`, `bg-app-box`, `bg-app-dark-box`, `text-ink`, `text-ink-dull`, `border-app-line`, `bg-accent`, `rounded-card` or CSS `var(--tangi-*)`. For tags, projects and charts use the Tangi palette (`bg-green-faint text-green-ink`, `var(--tangi-blue)`, `tone="purple"`). Text sizes from the type scale only (`text-xs` 13 px captions, `text-sm` 15 px UI text, `text-md` 14 px compact controls…). No raw hex colours, px font sizes, other palettes, web fonts or shadows on buttons.
- Reach for `@tangi/design/react` first: `Button` (+ `ButtonGroup`), `Tile`, `Panel`, `Card`, `PageHeader`, `EmptyState`, `Field`, `Input`, `Textarea`, `Select`, `SearchField`, `Checkbox`, `Switch`, `OptionCheck` (a choice inside a dialog or panel; never a bare checkbox there), `Segmented`, `DayPicker`, `Picker` (one of many; never the native select look), `List`/`ListRow`, `Board`/`BoardColumn`/`BoardCard`, `Chip`, `Count`, `Dot`, `Progress`, `Dialog`, `ConfirmDialog` (before anything that can't be undone; `extra` for an `OptionCheck`), `Menu`/`ContextMenu`/`MenuSub` (menus), `Popover`, `SettingsGroup`/`SettingsRow`, `Tabs`, `RadioGroup`, `GrowTextarea`, `Spinner`/`Skeleton`, tool pieces inside `tg-dense` (`Toolbar`, `Tree`, `Split`, `StatusBar`, `Table`, `LogList`, `FilterBar`, `CodeBlock`), `Notice` (a standing heads-up), `CopyField`, `Slider`, `WaveDots`, `Toaster` + `Toast` (bottom-centre pills; every message in one catalog file via `message()` / `createNotify()`, shown with `notify(id, …)`, listed on the design page with `MessageCatalog`), `Tooltip` / `TitleTips` (every icon-only button gets a tooltip), `Avatar`, `Option` + `Picked` (rows you pick from: hover `bg-row-hover`, selected `bg-row-selected`), `SpeechBubble`, `Keys`, `ConfirmButton`, `TangiPair`, `useTheme`.
- Icons: everyday ones by name from `@tangi/design/react`, any of the ~6,000 others with `<Icon icon={…Icon} />` from `@tangi/design/icons` (`variant="filled"` for the solid version; only icons that read cleanly at 18–20 px have one). **Every icon is 18 px** (buttons, menus, list rows, inline text, info icons): leave `size` off. Only exceptions, with an explicit `size`: nav 20 px (rails 22, one size per nav), tiny glyphs inside a shape 12 px (keycaps, ticks, avatar badges), tile/large-button pictures 20–24 px. Don't add another icon library.
- Never edit `node_modules/@tangi/design` or override `--tangi-*` values here. If the project needs something the system lacks, build it locally from tokens and tell the user it's a candidate for the design system. A deliberate project-only deviation needs the user's OK and a `tangi-exception:` comment explaining it.
- Light ("Apricot") is the default theme; dark ("Mocha") is `class="tangi-dark"` on `<html>`. Check both.

When the user asks to **pull / update the Tangi design system**:
1. Run `npx tangi-design update`. It installs the newest released version, refreshes this block and prints every change since this project last synced.
2. Apply every **Migration** note it printed, then run the project's typecheck/build/tests and look at the main screens in both themes.
3. Summarise for the user what changed in this project.

To see whether the project is consistent with the system, run `npx tangi-design check`: version status, unapplied changes and drift (hard-coded colours, default Tailwind palette, other icon libraries, web fonts, px font sizes) with file:line. Fix drift with tokens and `@tangi/design/react`; mark a deliberate, user-approved exception with a `tangi-exception: why` comment or list illustration/experiment folders under `"tangiDesign": { "ignore": [...] }` in package.json.
<!-- tangi-design:end -->

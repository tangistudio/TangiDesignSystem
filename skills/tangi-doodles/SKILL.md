---
name: tangi-doodles
description: Write prompts for, or draw and revise, editable hand-drawn Tangi SVG doodles for empty states, errors, onboarding tips, inline decorations and small website accents. Use when asked for a doodle, a doodle prompt, to create a doodle, sketch or little drawing in the Tangi style. Match the "A cleaner hand" Figma sheet with warm brown ink in light mode, cream ink in dark mode and one small brand-orange accent. Not for app icons, mascot artwork or Blender illustrations.
---

# Tangi doodles

## Prompt first, or make it here
- **By default, give a prompt.** Fill in `prompt.md` (next to this file) and hand it over ready to copy. Sepi runs it in another app.
- The prompt must be complete: nothing for her to fill in or edit, and no extra instructions around it. For a set, write one prompt that covers every doodle.
- **Make the SVG yourself only when she says so** ("make it here", "draw it yourself", "generate it", "create it for me"). Then follow the steps below and deliver one finished design with a light and dark proof.
- If it's unclear which she wants, ask in one line: "Prompt, or shall I draw it here?"
- Either way, if she asks for options, vary the metaphor or silhouette, not the drawing style or palette. Results that come back from her other app get the same review as your own (Deliver and review, below).

## What to match

[A cleaner hand](https://www.figma.com/design/I95Ts0EzCnx3xOz7654BhP/Ideas-%E2%9C%A8?node-id=435-1889) is the visual reference. Use **Empty Clip Jar** for the pen and character, **Quiet Speech Bubble** for a simple silhouette, **Open Folder, Blank Script** for overlapping props and **Pencil Waiting** for an inline drawing. In the design system, check `assets/illustrations/empty-states/` and `src/react/emptyArt.tsx` before redrawing something that already exists.

## Exactly three colors across both themes

Source of truth: `tokens/tokens.json` in Tangi Design System (`color.ink` and `color.accent-bright`). The hex values below are those tokens' light and dark values, for standalone SVG exports only. Never add new colours or tokens for a doodle.

| Role | Design-system token | Light | Dark |
| --- | --- | --- | --- |
| All main lines and facial marks | `ink` / `--tangi-ink` | `#2B211A` warm brown | `#F2EFEC` warm cream |
| One small decorative accent | `accent-bright` / `--tangi-accent-bright` | `#FF9043` tangerine | `#FF9043` tangerine |

Each version uses only two paints: its ink and the same orange. Cream is the **dark-mode line color**, not a background or fill. Draw on transparency. For review, place the art on the project's existing light and dark `app` surfaces, not on rectangles baked into the SVG. Avoid `accent`, pure black, white, and extra tints. Orange is decorative: the subject must read in ink alone. Existing app drawings may intentionally follow a custom theme via `--tg-art-accent`; do not change those when creating a new fixed-brand doodle.

## Draw it

1. Pick one recognizable silhouette with at most one supporting prop. For an empty state, draw what is missing or what belongs there, not a warning symbol. A blank flag on a pole or a sheet tucked into a folder tells the story without words.
2. Draw clean centerline paths with round caps, round joins and one stroke width for every line: size ÷ 36 at display size (Size and line weight, below). Make curves slightly uneven by hand: a gently bowed edge, a tilted prop or two unequal curves. Keep joins clean and leave breathing room between lines. Break the rear object's contour where another shape overlaps; do not hide crossings with white fills.
3. Use a single small orange motif: a leaf, a rounded four-point sparkle or a compact pair of motion ticks. Keep it subordinate to the silhouette. Add a sparkle only when it means something (magic, something new, a finished task); when Tangi's leaf is already the accent, leave it out. No color blocks, shading, gradients, shadows, textures, fonts or baked-in paper.
4. If the idea includes a Tangi character, use the doodle shorthand: a slightly squashed fruit, a short stem, a simple leaf, two small round ink eyes and one curved mouth. Make expression read through placement and angle rather than extra marks. Do not recolor or redraw the full-color brand mascot. Start from the approved Tangi paths in `WandPageArt` (`src/react/emptyArt.tsx`): reuse its body, stem, leaf and mouth, then move, scale or turn them. Never rebuild the fruit from a generated ellipse or a dense run of points; that loses the hand and reads as a different character.

## Size and line weight

**Line = size ÷ 36, never under 1.5 px** (Dec 20). Size is the square slot the doodle is drawn for, like an icon's size; the drawing fills about 75 to 100% of it. This is the weight of the "A cleaner hand" sheet and of the empty-state doodles in `emptyArt.tsx` (the sheet scaled up). The accent uses the same line as the ink.

| Placement | Size | Line at display size |
| --- | ---: | ---: |
| Inline / project card: a silhouette and at most one detail | 28 px | 1.5 px |
| Walkthrough tip (`TipDoodle`) | 76 px | 2.1 px |
| Popup or full-page voices | 88 px | 2.44 px |
| Full-page clips (start new full-page doodles here) | 96 px | 2.67 px |
| Full-page projects | 112 px | 3.1 px |

- Any other size: divide by 36 (64 px → 1.8 px, 104 px → 2.9 px, 144 px → 4 px).
- Check the rendered line, not `stroke-width` in viewBox units: rendered = `stroke-width` × display width ÷ viewBox width.
- Scaling a finished doodle scales its line with it, so the rule holds down to 54 px. Smaller than that the line drops under 1.5 px: redraw a simpler version at 1.5 px instead of shrinking a detailed one until it disappears.
- Quick check: the line is 1/28 to 1/36 of the drawing's longest side. Around 1/24 reads as a marker, not the Tangi pen.
- Leave room for caps and joins so nothing clips.

## Deliver and review

- Save a transparent SVG with a tight but unclipped `viewBox`, `fill="none"` and clean, editable paths. Separate `ink` and `accent` into named groups (or two paths). Keep the geometry and weight identical in both themes.
- For inline web SVG or React, bind the two strokes to `var(--tangi-ink)` and `var(--tangi-accent-bright)`. For standalone assets loaded via an image tag, export explicit light and dark SVGs from the same geometry; CSS variables from the parent page do not reach those files. If the drawing sits next to a label that conveys its meaning, mark the inline SVG decorative.
- Always put every new or changed doodle in Figma, even when not asked: file `SlIaZUKhlYWOgw83RZSyzQ` (🍊 Tangi Illustrations), page node `90:2`, light and dark side by side, and always give Sepi the Figma link in the reply. Place editable vectors named `Ink` and `Accent`. Use existing design-system variables when available; otherwise use the exact export colors. Do not bake the review backgrounds or captions into the art.
- Preview at actual display size in both themes, next to the closest reference. Check the rendered line (size ÷ 36), clear silhouette, legible gaps, clean joins, no clipping and no extra paint. Return the SVG and the proof, and wait before wiring it into a product unless integration was requested.

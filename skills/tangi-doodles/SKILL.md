---
name: tangi-doodles
description: Draw and revise editable hand-drawn Tangi SVG doodles for empty states, onboarding tips, inline decorations and small website accents. Use when asked to create a doodle, sketch or little drawing in the Tangi style. Match the "A cleaner hand" Figma sheet with warm brown ink in light mode, cream ink in dark mode and one small brand-orange accent. Not for app icons, mascot artwork or Blender illustrations.
---

# Tangi doodles

When asked to "create a doodle of X", make the SVG, not just a prompt. Default to one finished design and a light/dark proof. If asked for options, vary the metaphor or silhouette, not the drawing style or palette.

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
2. Draw clean centerline paths with round caps, round joins and one consistent stroke width at the target size. Make curves slightly uneven by hand: a gently bowed edge, a tilted prop or two unequal curves. Keep joins clean and leave breathing room between lines. Break the rear object's contour where another shape overlaps; do not hide crossings with white fills.
3. Use a single small orange motif: a rounded four-point sparkle, a leaf or a compact pair of motion ticks. Keep it subordinate to the silhouette. No color blocks, shading, gradients, shadows, textures, fonts or baked-in paper.
4. If the idea includes a Tangi character, use the doodle shorthand: a slightly squashed fruit, a short stem, a simple leaf, two small round ink eyes and one curved mouth. Make expression read through placement and angle rather than extra marks. Do not recolor or redraw the full-color brand mascot.

## Size scale

These are nominal display sizes from the reference sheet. Adjust the drawing's bounds and stroke for the actual placement, not the other way around.

| Placement | Nominal size | Line target at display size |
| --- | ---: | --- |
| Inline / project card | 28 px | about 1.5 px; use a silhouette and at most one detail |
| Full-page voices | 88 px | about 3.5 px |
| Full-page clips | 96 px | about 3.5 px |
| Full-page projects | 112 px | about 3.5 px |

For other full-page states, start near 96 px and match the neighboring drawings optically. When resizing, check the rendered stroke, not just the `stroke-width` in viewBox units. Leave room for caps and joins so nothing clips. Redraw a simpler version for 28 px instead of shrinking a detailed drawing until it disappears.

## Deliver and review

- Save a transparent SVG with a tight but unclipped `viewBox`, `fill="none"` and clean, editable paths. Separate `ink` and `accent` into named groups (or two paths). Keep the geometry and weight identical in both themes.
- For inline web SVG or React, bind the two strokes to `var(--tangi-ink)` and `var(--tangi-accent-bright)`. For standalone assets loaded via an image tag, export explicit light and dark SVGs from the same geometry; CSS variables from the parent page do not reach those files. If the drawing sits next to a label that conveys its meaning, mark the inline SVG decorative.
- If Figma is requested, place editable vectors named `Ink` and `Accent` in the requested frame. Use existing design-system variables when available; otherwise use the exact export colors. Do not bake the review backgrounds or captions into the art.
- Preview at actual display size in both themes, next to the closest reference. Check for clear silhouette, legible gaps, clean joins, no clipping and no extra paint. Return the SVG and the proof, and wait before wiring it into a product unless integration was requested.

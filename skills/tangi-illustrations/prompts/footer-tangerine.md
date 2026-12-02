# Tangi Studio footer tangerine

**Approved:** Option 15D, rendered. The fruit spans the full footer with symmetric side gaps. The short stem leans left and the leaf angles down below Our GitHub. The stem flare, pointed calyx and dimple come from Tangerine A's geometry rather than being redrawn by eye. The links and dividers stay separate from the artwork.

## Final render prompt

Attach `references/tangerine-a-closeup-1to1.webp` and use the approved Option 15D Blender scene.

```text
Render Tangi Studio's approved footer tangerine, Option 15D. Start from the approved Blender scene, not a crop of Tangerine A. Do not remodel the base, move the downward leaf, change the symmetric crop or adjust the camera, materials or lights. Render in Cycles at 6400 × 3298 px, transparent RGBA16, with denoising and the existing rind-only grade through the Peel AOV. Deliver the transparent master, the Blender scene, a native-size stem and peel crop and 1600, 800 and 400 px checks on cream #FFFBF5 and espresso #1B0A01. No text or background baked into the artwork.
```

## Earlier studies

Round 2 in Figma (Studio `2997-1170`, editable: live links, the tangerine as its own layer, "Tangi Studio" as its own text). Round 1: `2990-793`. The original flat site art is `assets/illustrations/tangi-studio/flat/tangerine-rising.svg` (`references/footer-flat-current.webp`).

What the previews settled:
- Her idea (Figma Ideas `484-4`): the stem about a third across, between GitHub and Tangi supporters and the leaf rising up-left into the empty space above the links. Her flat sketch's body was too flat; a real Tangerine A needs a taller dome to reach the column's corners.
- Liked (round 1): the stem and leaf placement. Round 2: less tilt (14° instead of 20°) so the fruit doesn't push into Tangi supporters; the footer's lines sit behind the fruit.
- Tangerine D (leaf on the left), turned so the stem leans 14° left, with the body 2.5× the hero's size so the stem and leaf read small. The stem is a slim upright twig. Pores twice as dense and shallower.
- One canvas serves both layouts: **A** crops its top (the row where the stem sits 28% across spans the 1200 px column); **B** shows more and runs full width, with "Tangi Studio" set on the fruit as site text.
- Recipe: `blender/footer-tangerine/`. Desktop: `~/Desktop/Tangi illustrations/Footer tangerine/previews (Nov 29)/`.

### Historical prompt (both looks)

Attach from `skills/tangi-illustrations/references/`: footer-preview-rendered.webp, footer-preview-soft-flat.webp, footer-layouts.webp, tangerine-d.webp, tangerine-a.webp, tangerine-a-closeup-1to1.webp, style-sheet.webp, icon-soft-flat-tangi-studio.webp, icon-soft-flat-tangi-voice.webp.

```text
New Tangi illustration, in both Tangi looks: the Tangi Studio footer tangerine. A huge tangerine rises from the bottom of the page under the three footer links (GitHub, Tangi supporters, Newsletter), like a sun. Make it twice from the same scene: 1) rendered in Blender, 2) a soft flat version of that exact render. No text, logos or faces in the art.

Attached: footer-preview-rendered.webp and footer-preview-soft-flat.webp (the previews to match and improve), footer-layouts.webp (the preview on the live footer: layout A inside the 1200 px link column, layout B full width; the footer's lines sit behind the fruit), tangerine-d.webp and tangerine-a.webp (the fruit), tangerine-a-closeup-1to1.webp (the peel), style-sheet.webp and the soft flat app icons icon-soft-flat-tangi-studio.webp and icon-soft-flat-tangi-voice.webp.

Start from the preview recipe in the Tangi Design System: skills/tangi-illustrations/blender/footer-tangerine/render_footer.py with grade.py and crops.py (its header has the exact command: k=2.5 w=3200 tilt=-14 rise=.36 twig=3.6 leaf=.95 upright=8). Keep its pose, framing and proportions. Two things to improve: the twig is the stem stretched 3.6 times, so its texture streaks up close; model a real slim olive twig instead (same length, about 18 px wide at 1600 px canvas width, a small cut top, gently tapered, the leaf's petiole joining near the top). And check the stem dimple stays small and soft.

1) Rendered (Blender)
Rig (don't change it): reuse soft-a/sunny.py for the camera, light and colour. Blender 5.2.3 LTS, Cycles, Metal. Orthographic camera pitched down 12.5°, no yaw. Sun energy 3, angular diameter 18°, #FFF1D9 at (4.8, −4.05, 6.64); disk bounce 72 W, size 5.1, #FFDFC7; disk fill 57 W, size 5, #F6F1E7; world #FFF2E4 at 0.235. AgX Base Contrast, look None, exposure +0.49 EV. The highlight sits upper right.
Object: Tangerine D's model (leaf on the left), the body scaled 2.5 times about the stem base while the stem, calyx and leaf keep their size, tilted 14° so the stem leans a little left and sits about a third across the fruit. Tangerine A's peel shader and the rind-only grade (finish_sunny.py through the Peel AOV). At this size the peel must read like the hero tangerines on screen: pores about twice as dense and shallower, soft velvet, never craters. One broad matte sage leaf (#809653, lighter #A9B876 on top, faint midrib) rising up-left from near the top of the twig.
Canvas: the fruit's full width plus a small margin, from just above the leaf tip down to a little below the fruit's middle (about 3:2), so the site can crop the top for layout A or show more for layout B. Transparent. No shadow pass; nothing sits under it.

2) Soft flat (from the final render)
Redraw the final render in the soft flat look of the attached app icons: soft flat 3D like smooth matte clay, gentle broad shading, one soft warm light from the upper right and in front, very fine barely visible peel dots. Same canvas, same framing, same silhouette, twig and leaf positions as the render, so the two line up pixel for pixel. Peel #F57613, #E76512 toward the lower left, #FF911D in the light at the upper right; leaf #809653 and #A9B876; twig #9B9D65 with #727548 shade. Cut it out to transparent with no light fringe on espresso. No outlines, no shadow, no gloss, no glass, no gradients in the background, no grain.

Keep both calm: soft matte surfaces, no gloss, no glass, no glow, no drop shadows.

First, previews of both looks: 1600 px wide on cream #FFFBF5 and on espresso #1B0A01, plus each placed on the footer at real size in layouts A and B like footer-layouts.webp (crops.py gives the placement). Put them in Figma file aH4WOgbnRCGrvxHYPaMCds, Illustrations page, next to "Footer tangerine · Round 2 · editable (Nov 29)" (node 2997:1170); like it, keep the tangerine as its own layer. Stop there for my OK: no 6K before it.

After my OK, only the look and layout I pick: a 6400 px wide transparent RGBA 16-bit PNG (footer-tangerine-rendered.png or footer-tangerine-soft-flat.png); footer-tangerine-checks.png at 1600, 800 and 400 px wide on cream #FFFBF5 and espresso #1B0A01; a 1:1 crop of the peel. Save in ~/Desktop/Tangi illustrations/Pastel elements 4K/Footer tangerine/ and the .blend in ~/Desktop/Tangi illustrations/Blender sources/footer-tangerine/. Put review copies in Figma next to the previews.
```

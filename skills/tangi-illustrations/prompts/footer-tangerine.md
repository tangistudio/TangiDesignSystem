# Tangi Studio footer tangerine

**Status:** open. Sepi hasn't picked rendered or soft flat yet. It replaces `assets/illustrations/tangi-studio/flat/tangerine-rising.svg`, the flat tangerine rising from the bottom of Tangi Studio's footer under the GitHub, Tangi supporters and Newsletter columns (`references/footer-flat-current.webp`). A crop of Tangerine A doesn't work at this size (a giant leaf, huge pores): `~/Desktop/Tangi illustrations/Footer tangerine/footer-flat-vs-rendered.png`.

## Rendered (Blender agent)

```text
New Tangi illustration: the Tangi Studio footer tangerine, a huge Tangerine A rising from the bottom edge of the page like a sun over the horizon.

Match the approved Tangi Blender set exactly. Attached: style-sheet.webp, tangerine-a.webp, tangerine-a-closeup-1to1.webp and footer-flat-current.webp (today's flat footer, for the framing).

Rig (don't change it): reuse soft-a/sunny.py for the camera, light and colour. Blender 5.2.3 LTS, Cycles, Metal. Orthographic camera pitched down 12.5°, no yaw. Sun energy 3, angular diameter 18°, #FFF1D9 at (4.8, −4.05, 6.64); disk bounce 72 W, size 5.1, #FFDFC7; disk fill 57 W, size 5, #F6F1E7; world #FFF2E4 at 0.235. AgX Base Contrast, look None, exposure +0.49 EV. The highlight sits upper right.

Object: Tangerine A's model, peel shader and colour grade (finish_sunny.py through the Peel AOV), stem up. Frame it for a wide strip, 4:1: only the top of the fruit shows, cut by the bottom edge of the frame, like the flat one. The dome is about 80% of the frame's width and rises about 70% of the frame's height; the stem sits a little left of centre. The leaf is small for this size: about 18% of the fruit's width, lying to the right of the stem, the same sage clay leaf and olive star calyx as Tangerine A. At this size the peel must read like the hero tangerines do on screen: keep the pores fine, denser and softer so it reads as velvet, never as craters (dimples about 4 to 6 px across at 1600 px fruit width). No shadow pass; nothing sits under it.

Keep it calm: soft matte surfaces, no gloss, no glass, no text, no logos, no faces, no grain, no background.

First a 1600 × 400 preview on cream #FAF8F3, and the same placed under the three footer columns of footer-flat-current.webp. Stop there for my OK.

After my OK: 6400 × 1600 transparent RGBA 16-bit PNG footer-tangerine.png with the bottom edge cut straight; footer-tangerine-checks.png at 1600, 800 and 400 px wide on cream #FFFBF5 and espresso #1B0A01; a 1:1 crop of the peel. Save in ~/Desktop/Tangi illustrations/Pastel elements 4K/Footer tangerine/ and the .blend in ~/Desktop/Tangi illustrations/Blender sources/footer-tangerine/. Put review copies in Figma file aH4WOgbnRCGrvxHYPaMCds, Illustrations page, next to "Pastel scene pieces (Nov 26)".
```

## Soft flat (image model)

```text
Make one Tangi soft flat illustration: a huge tangerine rising from the bottom edge of a web page footer, like a sun over the horizon.

It must look like it belongs with the attached Tangi app icons and the Blender tangerine: icon-soft-flat-tangi-studio.webp, icon-soft-flat-tangi-voice.webp, tangerine-a.webp, style-sheet.webp, and footer-flat-current.webp (today's flat footer, for the framing).

Look: soft flat 3D, like matte clay. Gentle shading, one soft warm light from the upper right and in front. No shadow under it, no gloss, no glass, no gradients in the background, no grain, no outlines, no text, no logos, no faces.

Tangerine: exactly Tangerine A's shape, wider than tall, slightly flattened, a soft dimple at the stem. Bright orange #F57613 with #E76512 towards the bottom and #FF911D in the light at the upper right, very fine soft peel dots. Only the top of the fruit shows, cut straight by the bottom edge: the dome is about 80% of the image's width and rises about 70% of its height, the stem a little left of centre. One small broad matte sage leaf (#809653, lighter #A9B876 on top, faint midrib), about 18% of the fruit's width, lying to the right of a short olive stem with a small star calyx.

Canvas: 3200 × 800, plain flat #FAF8F3 background so it can be cut out.
```

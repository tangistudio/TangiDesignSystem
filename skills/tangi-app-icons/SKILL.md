---
name: tangi-app-icons
description: Design, explore and finish Tangi app icons (macOS apps, extensions, the design system) in Sepideh's soft flat clay style, using everything she has approved and rejected so far. Use when she asks for a new app icon, icon options, a logo for a Tangi app, or the final 4K icon files.
---

# Tangi app icons

Every Tangi icon should look like it belongs with **Tangi Studio**, **Tangi Tweak**, **Tangi Voice (peel mic)** and **Tangi Downloader (peel arrow)**.
This file lives in the Tangi Design System (`skills/tangi-app-icons/`) and ships with `@tangi/design`, so every app gets the newest version on `npx tangi-design update`. Edit it only here, never in a project. It holds the style rules **and** what Sepideh has decided. After every round, add what she picked or turned down to "What we've learned". That's how the next icon starts out better.

## How to work with her
- She's visual. Show options side by side, on light and dark, **and in her real Dock** next to her other apps. She decides from pictures, not from descriptions.
- Explore with 3 or 4 different ideas, not 4 versions of the same one.
- When she gives notes, change only what she pointed at. Keep everything else pixel for pixel. If a tool changes other parts, put her approved pieces back by hand.
- Look at every result up close yourself (edges, leaf, cut-out) before showing it.
- Put every pass in Figma file `320kvNRShmGO3V2dmOhWex` ("🍊 Tangi App Icons"), page `In Progress`: duplicate the template frame (`25:18`) and name it `<App Name> · <What This Pass Explores> · <YYYY-MM-DD> · Round <01>`. Update the pills, title and one-line note. One column per app (x = 0, 2640, 5280…), rounds stacked top to bottom with a 72 px gap. Fill the three stages: on light, on dark, and a real Dock screenshot plus 32 / 16 px. Don't touch `App Icons` or `Explorations` until an icon is approved.
- Save the files under `~/Desktop/Tangi illustrations/Pastel elements 4K/App icons/<app> options/`.
- Short, plain replies. No em dashes, no comma before "and", "or" or "but".

## Style
- Soft flat 3D, like matte clay, never flat. Soft light from the upper right (like the Blender renders, see `skills/tangi-illustrations`), highlight upper right on every object, gentle shading, only a small soft contact shadow under objects. No gloss, no glass, no background gradients, no grain, no text, no logos.
- One simple idea: a tangerine part (whole tangerine, peel ribbon or wedges) plus one shape that says what the app does (mic, arrow, window, swatches).
- Big, bold shapes that still read at 16 px.

## Shape and spacing
- 1024 × 1024 canvas, transparent background. Tile: 824 × 824 rounded square, centred (100 px margin).
- The tile is warm cream, or the main object is the tile (like Tweak's browser window).
- About 90 px between the art and the tile's top and bottom. Equal space left and right.
- Anything inside a holder (like the peel in the mic) has about the same gap at its sides and bottom.

## Tangerine
- **Always the Blender tangerine shape**: wider than tall (about 1.2 to 1), slightly flattened. Source of truth: `~/Desktop/Tangi illustrations/Pastel elements 4K/tangerine-a.png`.
- Light, happy orange with a **mix of two pores**, loosely spread with uneven gaps: Studio's drawn dimples (darker, slightly broken rim) and soft inset dimples (dark centre, light edge below). About 10 to 24 px on a 4096 master. Not a regular dot grid, not near-invisible specks. Where the peel turns, only a thin smooth pale edge.
- One pore pattern only. Smooth away any old texture first, then add the pores once. Never put pores on the pith, the UI shapes (triangle, lines) or the edges.

## Leaf
- Leaf, twig, stem and the area around them are **drawn as one piece** with the image model (crop that corner, redraw it, check it with her, then blend it in at 4K along a seam where both images agree). Never paste a leaf from another icon or patch around an old one: it looks photoshopped.
- The stem's base sits **on top of** the peel with a small star of 4 to 5 short sepals, like the Blender tangerine, unless the stem goes into the fruit (Studio). The leaf grows from the stem on a short thin twig, never glued along the stem's side.
- One broad matte sage-green leaf, faint midrib, on a thin twig. Short pale sage-olive stem with a small star where it meets the tangerine. The twig grows out of the top of the stem, never stuck on its side. Same leaf on every icon.

## Colours
Happy, light and the same on every icon (measured from Voice, which sets them):
- Tangerine orange `#ff8812` (light and happy, like the design system's tangerine; `#fa7505` was too strong)
- Leaf sage `#a4b47a`, smooth and matte like Studio's leaf; stem pale sage-olive with the small star where it meets the tangerine (when it shows)
- Lavender `#bbb0ec` for the supporting object (holder, tray, window, board)
- Deeper violet `#594a93` for a header or shade, same hue as the lavender. Not dark and muted, not bright neon purple.
- Cream tile `#f3eee4`
Measure these on every new icon and shift any colour that's off before showing it.

## Mac apps (optional): leaf outside the tile
- The Dock version may let the leaf stick out above the tile, about 75 px on the 1024 canvas (like Cyberduck), never touching the canvas edge.
- Needs a Dock tile plugin in the app (`NSDockTilePlugIn` in Info.plist). macOS 27 puts anything that sticks out into a grey square otherwise.
- Always also make a normal version with everything inside the tile (smaller leaf) for Finder, Launchpad, the app switcher and launching.

## Quality
- While exploring: quick 1024 px images.
- Once confirmed: a 4096 px transparent PNG master (upscale with Real-ESRGAN `realesrgan-x4plus`, no redrawing) and a 1024 px transparent PNG for the app. 4096 is the ceiling: macOS uses 1024 at most and 4× upscaling from 1024 can't add more, so 6K adds nothing.
- Order for the 4K master: remove old texture at 1024, upscale, then add the pores at 4096. Check 1:1 crops for coloured fringes on edges, leftover streaks and anything the cleanup ate (like a pith strip).
- Clean edges at 4K: tile and window outlines come from a fitted rounded-square shape, and leaf outlines are redrawn as one smooth curve, never upscaled stair steps or serrations. No light halos around the leaf, stem or peel. Seams (like a window's header line) are straight, with an even highlight.
- App icon files come from the 1024 PNG (Tauri: `npx tauri icon <png>`). Leaf-outside apps also need a 1024 px Dock version for the plugin.
- Cut tiles out with a fitted rounded-square shape, not by colour, so the edge is clean. Check light, dark, 32 and 16 px.

## Keeping this file light
- Rules above are the distilled version. When something in "What we've learned" has held for two or more icons, move it into the rules as one line and delete it here.
- Only log decisions that change how the next icon is made. Not version numbers, not which round it was. The full history lives in Figma.
- One line per decision: liked or turned down, what, and why in a few words.
- Keep this file under about 100 lines. If it grows past that, merge lines.
- Every change here gets a line under `## Unreleased` in the design system's `CHANGELOG.md`, like tokens and components.

## What we've learned

- Liked: **Studio** (peeled tangerine) and **Tweak** (browser window as the tile, leaf at the corner). These set the style.
- Turned down: vectorising or redrawing finished icons. Keep the art, only upscale, cut out and resize.
- Turned down: detailed realistic gold mics. Too busy in the Dock.
- Turned down: round tangerines that look like oranges. Always the wide Blender shape.
- Turned down: tall narrow segments. In the design system swatch fan they read as a carrot. The fan works when the wedges together keep the wide tangerine outline.
- Turned down: a wide lumpy white pith inside a peel. Keep it a thin smooth edge.
- Turned down: anything sticking out of the tile without the Dock plugin (Apple puts it in a grey square).
- Liked: the peel spiral as the object (Voice G2 top, Downloader C2), the lavender holder and tray, the Blender leaf.
- Liked: padding between Chrome and Edge (about 90 px top and bottom), not as tight as Chrome.
- Liked: for the Dock, the leaf outside at Cyberduck's reach, with a Finder version that keeps it inside.
- Idea she liked for the design system: a deck of whole tangerine shapes (same wide outline) fanned behind the orange one, like swatches. Each shape is one complete silhouette.
- Picked: Voice Dock C (upright leaf outside) with a Finder version (smaller leaf inside).
- Turned down: Tweak's dark muted purple (too dull) and a bright saturated purple (too loud). The lavender and violet sit halfway between.
- Turned down: two pore patterns on top of each other ("weird mixed patterns"), a too-even dot grid and near-invisible Blender specks. Studio's pores are the reference.
- Turned down: Studio's leaf pasted onto other icons (the stem base hidden, the background around it wavy, a dark shadow patch under the leaf). Redraw the corner as one piece instead.
- Turned down: leaves and stems that were cleaned up after upscaling (soft, cut-off edges, halos). Every extra pass on upscaled art loses crispness; keep passes few and paste clean pieces instead.
- Turned down: a light outline where a UI line tucks under the peel. The line meets the peel directly.
- Picked: Tweak's triangle and lines centred in the card, the second line tucked under the peel curl.
- Picked: for the Tweak toolbar, use the full window width at all Chromium icon sizes (16, 32, 48 and 128 px), with the leaf tucked inside an uninterrupted rounded outline. Keep the original orange peel edge when blending the leaf corner; overlapping the two peel curves made a visible step.
- Liked: the stem's star sitting on the tangerine, not floating above it (Tweak's stem moved down a little).
- Brand mark: it's Tangi himself (the mascot's face) gently peeled, in the app icons' clay look, with lavender and violet clay sparkles. Must: the tangerine stays one round ball that fits a circle the width of the cap (cap with the face on the top half, flesh showing under it, round bottom). Below the ball nothing is filled in: one peel ribbon comes off the ball's lower right and hangs free in a loop and a curl, cream inside showing where it twists. Turned down: removing the fruit (cap with only loops below), a second row of flesh, a cream filler shape and anything that makes the ball longer. Eyes match the mascot: big brown iris pushed down right, thin cream rim, bite-shaped highlight upper left. Stem #adb97c with a pale cut top and a tight soft shadow under the sepal tips; reuse the approved stem and leaf exactly. Image-model skin comes out dirty: smooth it to Design System's orange with sparse uneven pores. Rounds go in the In Progress column at x = 2640.
- Open: Design system icon: A3 or A4 (tangerine deck), B (stacked blocks) or C (swatch grid).

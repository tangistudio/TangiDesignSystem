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
- Put options in Figma (file `aH4WOgbnRCGrvxHYPaMCds`, page "App Icons") and save them under `~/Desktop/Tangi illustrations/Pastel elements 4K/App icons/<app> options/`.
- Short, plain replies. No em dashes, no comma before "and", "or" or "but".

## Style
- Soft flat 3D, like matte clay. Soft light from the top left, gentle shading, only a small soft contact shadow under objects. No gloss, no glass, no background gradients, no grain, no text, no logos.
- One simple idea: a tangerine part (whole tangerine, peel ribbon or wedges) plus one shape that says what the app does (mic, arrow, window, swatches).
- Big, bold shapes that still read at 16 px.

## Shape and spacing
- 1024 × 1024 canvas, transparent background. Tile: 824 × 824 rounded square, centred (100 px margin).
- The tile is warm cream, or the main object is the tile (like Tweak's browser window).
- About 90 px between the art and the tile's top and bottom. Equal space left and right.
- Anything inside a holder (like the peel in the mic) has about the same gap at its sides and bottom.

## Tangerine
- **Always the Blender tangerine shape**: wider than tall (about 1.2 to 1), slightly flattened. Source of truth: `~/Desktop/Tangi illustrations/Pastel elements 4K/tangerine-a.png`.
- Bright orange with the Blender tangerine's fine, uneven pores (not regular dots, not big craters). Where the peel turns, only a thin smooth pale edge.

## Leaf
- One broad matte sage-green leaf, faint midrib, on a thin twig. Short pale sage-olive stem with a small star where it meets the tangerine. The twig grows out of the top of the stem, never stuck on its side. Same leaf on every icon.

## Colours
Happy, light and the same on every icon (measured from Voice, which sets them):
- Tangerine orange `#fa7505`
- Leaf sage `#9aa55c`, stem pale sage-olive
- Lavender `#b7a8f5` for the supporting object (holder, tray, window, board)
- Deeper violet `#6a58b8` for a header or shade, same hue as the lavender. No dark muted plum.
- Cream tile `#f3eee4`
Measure these on every new icon and shift any colour that's off before showing it.

## Mac apps (optional): leaf outside the tile
- The Dock version may let the leaf stick out above the tile, about 75 px on the 1024 canvas (like Cyberduck), never touching the canvas edge.
- Needs a Dock tile plugin in the app (`NSDockTilePlugIn` in Info.plist). macOS 27 puts anything that sticks out into a grey square otherwise.
- Always also make a normal version with everything inside the tile (smaller leaf) for Finder, Launchpad, the app switcher and launching.

## Quality
- While exploring: quick 1024 px images.
- Once confirmed: a 4096 px transparent PNG master (upscale with Real-ESRGAN `realesrgan-x4plus`, no redrawing) and a 1024 px transparent PNG for the app.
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
- Turned down: Tweak's dark muted purple and its glossy leaf. Too dull next to Voice.
- Open: Design system icon: A3 or A4 (tangerine deck), B (stacked blocks) or C (swatch grid).

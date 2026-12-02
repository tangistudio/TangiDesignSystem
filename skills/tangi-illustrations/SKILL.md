---
name: tangi-illustrations
description: Plan, prompt, review and file Tangi illustrations (objects, scenes, backgrounds, spot art) in the two Tangi looks, rendered Blender and soft flat, so every one matches the approved Blender set (Tangi Voice hero) and the app icons. Use when Sepideh asks for an illustration, a 3D object, a scene, "a prompt for the Blender agent", a small soft flat picture, or wants to know what exists already. Not for app icons or logos (use tangi-app-icons) and not for the mascot.
---

# Tangi illustrations

Every Tangi illustration belongs to one family: the same tangerine, leaf, colours, light and materials, whether it's a Blender render or a small soft flat picture. **This skill is for illustrations only.** App icons and logos have their own skill (`skills/tangi-app-icons/SKILL.md`), doodles for empty states, errors and tips have theirs (`skills/tangi-doodles/SKILL.md`). The only flat art is Tangi (the mascot, one tangerine: `assets/friends/02-tangi.svg`) and the fruit friends; they aren't made here. This file lives in the Tangi Design System (`skills/tangi-illustrations/`) and ships with `@tangi/design`. Edit it only here, never in a project. Next to it:

- `library.md`: every object made so far, its status, where its master lives, its Figma link and its recipe. **Check it first**: reuse before making something new.
- `prompts/`: ready-to-copy prompt templates (`rendered.md`, `soft-flat.md`) and every approved prompt, one file per object. Doodles are a separate skill and chat (`skills/tangi-doodles/`, "Tangi Doodles").
- `references/`: small copies of the approved pieces and `style-sheet.webp` (the family and its colours on one page). Attach the relevant ones to every prompt.
- `blender/`: the Blender agent's scripts for every approved render (rig, materials, export). `blender/soft-a/sunny.py` is the master recipe for the tangerine, the camera and the light; `blender/soft-a/tangerine-a-settings.md` explains it in words.
- Full-size masters: `~/Desktop/Tangi illustrations/Pastel elements 4K/`. Approved `.blend` scenes: `~/Desktop/Tangi illustrations/Blender sources/`.

## How to work with her
- She's visual. Show results side by side with what they must match (Tangerine A and the pieces they'll sit next to), at the size they'll be used, on cream and on espresso. She decides from pictures.
- A 1200 px preview first. Nothing at 6K and nothing on a site before she says yes.
- Explorations and previews go in Figma right away (Illustrations page of file `aH4WOgbnRCGrvxHYPaMCds`, next to the related frames). If it's unclear where, ask her; she'll point to the spot.
- When she gives notes, change only what she pointed at. Everything else stays exactly the same.
- Prompts go to her ready to copy: one self-contained prompt per object, no shared header she has to paste separately.
- Look at every result up close yourself (edges, leaf, texture, shadow) before showing it.
- Short, plain replies. No em dashes, no comma before "and", "or" or "but".

## Prompt first, or make it here
- **By default, give a prompt** (one per object, ready to copy). She runs rendered prompts in her Blender agent and soft flat prompts in another app.
- **Make it yourself only when she says so** ("make it here", "render it yourself", "generate it", "create it for me"). Rendered: run the rig with Blender 5.2.3 from `blender/` (start from `soft-a/sunny.py`). Soft flat: the image generation tool, with the references attached. Same preview, review and filing steps as below.
- If it's unclear which she wants, ask in one line: "Prompt, or shall I make it here?"

## When she asks for something
1. Look in `library.md`. If it exists, use it or adapt its recipe.
2. Pick the look (below). If unsure, say which you'd pick and why in one line, then ask.
3. Fill in the template from `prompts/` for that look. Name the reference images to attach. Give her the prompt.
4. When the result comes back, review it side by side (above) and put the preview in Figma. Ask for a preview round until she approves.
5. After approval: masters in the Desktop folder, web copies (WebP, transparent, at least 4× the size shown) in `assets/illustrations/<app>/` only once a product uses it (explorations and unpicked options stay in Figma), the final frame on Figma's Illustrations page next to its previews, the prompt saved as `prompts/<object>.md`, a row in `library.md`, a line under `## Unreleased` in `CHANGELOG.md`.

## The two looks
- **Rendered** (the default: illustrations, scenes, hero objects, anything shown bigger than about 200 px): Blender, Cycles, the approved rig below. This is the master style.
- **Soft flat** (small pictures and spots, about 16 to 200 px): matte clay simplified from the render, in the style of the app icons (same silhouettes, colours and soft shading, fewer details). It only borrows their look: making app icons or logos is the app icon skill's job, not this one.
- There is no flat look for illustrations. Flat is only Tangi (the mascot, one tangerine) and the fruit friends, plus the approved flat pieces in `assets/illustrations/flat/` (the small tangerine and the paper bag). Anything else flat is old and gets replaced with one of the two looks.

## Shared by every look
- **Tangerine:** always Tangerine A's shape: wider than tall (about 1.15 to 1.2 : 1), slightly flattened, a soft dimple at the stem. Poses B, C and D are the same fruit turned.
- **Peel:** bright orange, fine soft pores (round 3: gentle, never craters), a velvety matte sheen. Palette `#E76512` `#F57613` `#FD8017` `#FF911D`.
- **Leaf:** one broad matte sage leaf with a faint midrib on a short olive stem with a small star calyx. Palette `#657743` `#809653` `#A9B876`; stem `#727548` `#9B9D65` `#BEB988`.
- **Supporting colours:** lilac `#B09EBE`, sage `#AFBB9E`, cream stoneware `#EFE6D2`, satin gold `#CDAA84`, caramel kraft `#9B6333`, paper `#FFFBF5`, espresso `#1B0A01`. Plum only for small accents.
- **Materials so far:** matte clay (fruit, leaf), brushed satin gold (mic), cream speckled stoneware (laptop, bowl glaze), watercolour lilac check (bowl), caramel kraft cardboard with satin vinyl stickers (box), lilac felt (speech bubble), sage plaster (desk), lilac plaster (wall).
- **Light:** soft warm sun from the upper right and in front, a warm bounce, a soft fill. The highlight sits upper right on every object.
- **Shadow:** only a soft contact shadow, always its own layer (same canvas and registration as the object), so the object can move. No drop shadows, no glow.
- **Never:** gloss or glass, background gradients, grain, text, logos or faces (faces belong to Tangi (the mascot, one tangerine) and the fruit friends only). Clean, flat, calm surfaces.
- **Scale** (hero, in tangerine widths): tangerine 1, mic 1.5 wide and 3.5 tall, bowl 2.6, laptop 5.1.

## Rendered: the rig (don't change it per object)
- Blender 5.2.3 LTS, Cycles, Metal GPU. Orthographic camera pitched down 12.5°, no yaw.
- Key: sun, energy 3, angular diameter 18°, `#FFF1D9`, at `(4.8, −4.05, 6.64)`. Bounce: disk area 72 W, size 5.1, `#FFDFC7`. Fill: disk area 57 W, size 5, `#F6F1E7`. World `#FFF2E4` at 0.235.
- AgX Base Contrast, look None, exposure +0.49 EV. 96 samples or more, adaptive threshold 0.009, denoising on. The peel gets the rind-only grade from `finish_sunny.py` (via the `Peel` AOV), nothing else is graded.
- Shadow pass: a neutral Cycles shadow catcher, objects invisible to camera rays only; no visible floor.
- Output: transparent RGBA 16-bit PNG, 6000 px on the long side, artwork and shadow on the same canvas. Plus checks at 1200, 300 and 96 px on cream `#FFFBF5` and espresso `#1B0A01`, and a 1:1 crop of the texture.
- Screens are `#00FF00` with their corners logged in JSON so a real screenshot can go under them. Anything that moves (a mic capsule) is rendered in each pose on the same canvas, with its pivot logged.

## Big crops (a footer, a full-width band)
- Detail must read the same on screen as on the hero objects: at that size raise the pore density and soften it so it reads as velvet, never as craters; keep the leaf in proportion to how it's seen, not to the model.
- Render it for its frame (a wide strip), never by cropping a hero master. A cropped Tangerine A shows a giant leaf and huge pores.

## Keeping this file light
- Rules above are the distilled version. When a line in "What we've learned" has held twice, move it up as one rule and delete it.
- Objects and their history go in `library.md`, not here. Only log decisions that change how the next picture is made.
- Every change to this folder gets a line under `## Unreleased` in `CHANGELOG.md`.

## What we've learned
- Liked: Tangerine A round 3 (softer pores and leaf than rounds 1 and 2). It sets the fruit for everything.
- Liked: the slotted mic with a real yoke (option 3), satin gold, rendered upright and tilted 28°. Turned down: four rounds of detailed retro mics.
- Liked: the caramel colour with kraft texture for the box, rounded charming stickers, the code sticker wrapping the corner, one sticker edge peeling a little. Turned down: terracotta, and a sticker rolled back at the top.
- Liked: the lilac check bowl painted from a texture tile, cream glaze, lines at 80%. Liked: the creamy speckled laptop (v2).
- Liked: the plain lilac wall (Tangi Voice hero) and the lilac arch; the speech bubble and waveform as separate wall pieces. Turned down: busy or stained walls and desks (round 2).
- Turned down: the peeled tangerine in Blender, twice (the image version is the Tangi Studio icon). Dropped Nov 29; don't restart it.
- Only pictures a product uses go in `assets/illustrations/`. Old explorations live in Figma (Studio, Illustrations page, frame `3078-793`), not in the package.
- Turned down: vectorising finished art. Upscale, cut out and resize instead.
- Liked: the footer tangerine's stem a third across with the leaf rising up-left above the links; turned down: 20° tilt (too far into Tangi supporters), now 14°. Lines sit behind the fruit.
- Approved: Tangi Studio's footer tangerine, Option 15D (rendered): symmetric wide crop, leaf below Our GitHub, Tangerine A's stem base. In `library.md`.

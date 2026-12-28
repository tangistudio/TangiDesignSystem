# Tangi illustration library

Everything made so far. Check here before making anything new. Paths: **Master** is under `~/Desktop/Tangi illustrations/Pastel elements 4K/`, **Package** under `assets/illustrations/` (only pictures a product uses live there; explorations stay in Figma), **Recipe** under `skills/tangi-illustrations/blender/`, **Scene** (the `.blend`) under `~/Desktop/Tangi illustrations/Blender sources/`.

Figma files:
- **Illustrations** = 🍊 Tangi Illustrations, `https://www.figma.com/design/SlIaZUKhlYWOgw83RZSyzQ/Tangi-Illustrations?node-id=<id>`: the current home for illustration work (pages 3D Illustrations `0-1`, Flat Illustrations, Doodles, Archive). The Studio node ids below are from before the move (Dec 2026).
- **Studio** = Tangi Studio Landing Page, `https://www.figma.com/design/aH4WOgbnRCGrvxHYPaMCds/Tangi-Studio-Landing-Page?node-id=<id>`. Illustrations page `2743-1332` (old explorations moved out of the design system: frame `3078-793`), style reference `2776-809`, App Icons page `2108-2320`.
- **Ideas** = Ideas ✨, `https://www.figma.com/design/I95Ts0EzCnx3xOz7654BhP/Ideas?node-id=<id>`, page Tangi Voice Landing Page `36-11`. Hero with every piece: `478-2764` (font study `478-2544`, pairings `478-3142`); a placement aid: shape behind the laptop `478-1977`.

## Rendered (Blender)

| Object | Status | Master | Package | Figma | Recipe |
|---|---|---|---|---|---|
| Tangerine A (stem up, leaf right) | Approved, round 3. The fruit for everything | `tangerine-a.png` + `-shadow`, `-closeup` | `tangi-voice/hero-pastel/tangerine-a.webp` | Studio `2790-793`, `2850-793` | `soft-a/sunny.py`, `finish_sunny.py`, `tangerine-a-settings.md` |
| Tangerines B, C, D (same fruit, turned) | Approved | `tangerine-b/c/d.png` + shadows | `tangi-voice/hero-pastel/` | Studio `2819-793` | `loose-bcd/` |
| Slotted mic, real yoke (option 3) | Approved; upright and tilted 28° | `mic options/6K masters/option-3-*` | `tangi-voice/hero-pastel/mic-*` (stand, capsule, tilted) | Ideas `478-1820` (in the scene), `478-1949` (hero, tilted); Studio `2822-793` (earlier rounds) | `retro-mic/option-3/`; scene `retro-mic/option-3/` |
| USB desk mic, vintage broadcast mic (options 1, 2) | Not picked | `mic options/6K masters/option-1/2-*` | | Ideas `478-1820` | `retro-mic/option-1/`, `option-2/` |
| Bowl, lilac check (v6) | Approved | `bowl-check-v6.png` + shadow | `tangi-voice/hero-pastel/bowl.webp` | Studio `2866-793` (patterns `2798-793`) | `bowls-r3/`; scene `bowls-r3/check-v6/` |
| Laptop, cream stoneware (v2) | Approved; green screen, corners in `laptop-screen-corners.json` | `laptop-v2.png` + shadow | `tangi-voice/hero-pastel/laptop.webp` (screen cut out) | Studio `2860-793` | `laptop/`; scene `laptop/laptop-v2.blend` |
| Open source box (round 4) | Approved | `Open source box/box.png` + shadow, checks, closeup | `tangi-studio/open-source/open-source-box.webp` | Studio `2929-793` (rounds 2 and 3: `2914-793`, first try `2908-793`) | `open-source-box/round-4/`; scene `open-source-box/round-4/` |
| Wall, plain lilac | Approved: Tangi Voice hero | `Room/wall options/wall-lilac.jpg` (6144) | `tangi-voice/hero-pastel/wall.webp` | Ideas `478-3146` (hero); Studio `2835-793` | `room/render_lilac.py`, `render_walls_v2.py` |
| Wall, lilac arch | Liked | `Room/wall options/wall-lilac-arch.jpg` | | Ideas `478-2128` | `room/` |
| Other walls (periwinkle, apricot, mauve, pebble, panel, sunrise, split) | Explored | `Room/wall options/` | | Ideas `478-1669`; Studio `2807-793`; round 2 (turned down) `2854-793` | `room/` |
| Desk, sage plaster (v2) | Approved | `Room/desk-sage-v2.png` (7000) | `tangi-voice/hero-pastel/desk.webp` | Studio `2838-793`; Ideas `478-1351`; round 2 (turned down) `2858-793` | `room/render_desks_v2.py`; scene `room/tangi-room-desk-sage-v2.blend` |
| Desk, blush (v2) | Explored | `Room/desk-blush-v2.png` | | Studio `2840-793` | `room/` |
| Speech bubble, lilac felt | Liked, for the wall | `Room/bubble.png` + shadow | | Studio `2843-793` | `room/render_bubble.py` |
| Waveform, clay | Liked, for the wall | `Room/waveform.png` + shadow | | Studio `2846-793` | `room/render_waveform.py` |
| Tangi Studio footer tangerine (Option 15D) | Approved, in Tangi Studio's footer. Symmetric wide crop, leaf below Our GitHub, Tangerine A's stem base. Replaced the old flat `tangi-studio/flat/tangerine-rising.svg` | `Footer tangerine/Option 15D/` (6400 × 3298 RGBA16) | `tangi-studio/footer/footer-tangerine-15d.webp` | Studio `3037-793` (final, editable); rounds `2997-1170`, `2990-793` | `footer-tangerine/` (preview rounds), `prompts/footer-tangerine.md`; scene `footer-tangerine/footer-tangerine-option-15D.blend` |
| Bin, lilac pedal bin (Tangi Voice landing page) | Quick test (Dec 8), image model in the Blender look, open (back hinge, then side hinge in round 2) and closed lids aligned; for trying the bubbles-into-the-bin motion. Blender version once the idea works | `~/Desktop/Tangi illustrations/Bin (test, Dec 8)/` | | Illustrations `64-2` | |
| Peeled tangerine | Dropped (Nov 29): not made in Blender; the image version is the Tangi Studio icon | `Peeled tangerine/` (reference only) | | | `peeled/` (unfinished) |

## App icons and logos (made with the app icon skill, listed here for reference)

The soft flat illustrations follow their look. Rules and decisions: `skills/tangi-app-icons/SKILL.md`. Finals (1024 and 4096, transparent): `~/Desktop/Tangi illustrations/Pastel elements 4K/App icons/final/`. Figma: Studio App Icons page `2108-2320`.

| Icon | Rendered | Soft flat |
|---|---|---|
| Tangi Studio (peeled tangerine) | Approved | Approved |
| Tangi Voice (peel mic) | Approved | Approved |
| Tangi Tweak (browser window) | Approved | Approved |
| Tangi Downloader (peel arrow) | Open, in the app icon chat | |

## Old explorations

Pieces made before the Blender rig (the 3D pair, Tangi Studio's desk, room, surfaces and scenes, Tangi Voice's first hero and faces plus other trials) are no longer in the design system. They're in Figma: Studio, Illustrations page, frame "Old explorations, moved from the design system" (`3078-793`). Treat them as history, not as references; the rig and `references/style-sheet.webp` set the look.

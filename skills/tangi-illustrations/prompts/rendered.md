# Rendered prompt (Blender agent)

Copy everything in the box, fill in the `[…]` parts and attach the images it names (from `references/`). Keep one prompt per object. After approval, save the filled-in prompt as `prompts/<object>.md`.

```text
New Tangi illustration: [object, one line: what it is and what it says].

Match the approved Tangi Blender set exactly. It's the same family as Tangerine A round 3, the slotted mic, the lilac check bowl, the stoneware laptop and the open source box. Attached: [style-sheet.webp, tangerine-a.webp, the 1 to 3 pieces it will sit next to, any sketch or reference].

Rig (don't change it): reuse soft-a/sunny.py for the camera, light and colour. Blender 5.2.3 LTS, Cycles, Metal. Orthographic camera pitched down 12.5°, no yaw. Sun energy 3, angular diameter 18°, #FFF1D9 at (4.8, −4.05, 6.64); disk bounce 72 W, size 5.1, #FFDFC7; disk fill 57 W, size 5, #F6F1E7; world #FFF2E4 at 0.235. AgX Base Contrast, look None, exposure +0.49 EV. The highlight sits upper right.

Object: [shape, proportions and pose]. Size: [how big next to Tangerine A, e.g. "2.6 tangerine widths wide"]. Materials: [pick from the set: matte clay, brushed satin gold, cream speckled stoneware, watercolour lilac check, caramel kraft cardboard with satin vinyl stickers, lilac felt, sage or lilac plaster; or describe a new one in the same soft matte way]. Colours: only these unless I say so: peel #E76512 #F57613 #FD8017 #FF911D, leaf #657743 #809653 #A9B876, stem #727548 #9B9D65 #BEB988, lilac #B09EBE, sage #AFBB9E, cream #EFE6D2, gold #CDAA84, caramel #9B6333. Any tangerine on it is Tangerine A's model and peel shader exactly (wide, slightly flattened, sage clay leaf, olive star calyx), graded with finish_sunny.py through the Peel AOV.

Keep it calm: soft matte surfaces, no gloss, no glass, no text, no logos, no faces, no grain, no background. [Anything that must move: render each pose on the same canvas and log the pivot in JSON.] [A screen: pure #00FF00 with its corners in JSON.]

First a 1200 px preview next to tangerine-a.png and [its neighbours], at the same scale, on cream #FFFBF5. Put the preview in Figma file aH4WOgbnRCGrvxHYPaMCds, Illustrations page, next to [nearest related frame] (ask me if you're not sure where). Stop there for my OK: no 6K before it.

After my OK: 6000 px long-side transparent RGBA 16-bit PNG [name].png and a shadow-only [name]-shadow.png from a neutral shadow catcher (objects invisible to camera rays, no visible floor), same canvas and registration; [name]-checks.png at 1200, 300 and 96 px on cream #FFFBF5 and espresso #1B0A01; a 1:1 crop of the texture. Save in ~/Desktop/Tangi illustrations/Pastel elements 4K/[folder]/ and save the .blend in ~/Desktop/Tangi illustrations/Blender sources/[folder]/. Put review copies (object and shadow as separate aligned layers, plus the checks) in Figma next to the preview.
```

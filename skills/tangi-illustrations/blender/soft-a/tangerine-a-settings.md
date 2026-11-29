# Tangi · Tangerine A, round 3

The exact Blender material graphs and pose are in `sunny.py`. Round 3 softens the peel and leaf without changing the model, palette, sheen, camera, lighting, color grade, or output setup from round 2. The bowl and stem are unchanged.

## Camera, light and render

| Setting | Value |
|---|---|
| Renderer | Blender 5.2.3 LTS, Cycles, Metal GPU |
| Camera | Orthographic, 12.5° downward pitch, no yaw, scale 4.096851825714111. No focal length applies. Camera and lights track `(0, 0, 1.24)`. |
| Key | Sun, energy 3.00, angular diameter 18°, color `#FFF1D9`, positioned at `(4.8, −4.05, 6.64)` |
| Bounce | Disk area, 72 W, size 5.1, color `#FFDFC7`, at `(−3.1, −3.9, 0.76)` |
| Fill | Disk area, 57 W, size 5.0, color `#F6F1E7`, at `(1, 3.8, 6.04)` |
| World | `#FFF2E4`, strength 0.235 |
| Sampling | 96 max samples, adaptive threshold 0.009, denoising on, 6 max bounces, 3 diffuse bounces; other Cycles settings at factory defaults |
| Output | 6000 × 5250, 16 bits per channel, PNG RGBA. Same camera and pixel registration for fruit and shadow. |
| View | sRGB display, AgX Base Contrast (`Look: None`), exposure **+0.49 EV**, gamma 1.0; no custom Blender view curves |

Light and material hex inputs are sRGB decoded into linear values before they enter Blender's shader nodes. All texture coordinates are object-space; color ramps use Ease. The shaders use Principled BSDF; unspecified controls are defaults (including IOR 1.5, metallic 0, transmission 0 and no emission).

## Materials

**Peel.** Same pose, base proportions and stem dimple; low-frequency radial shaping is about 0.25% at most. Principled nominal roughness .55, specular IOR level .28, no coat. Warm sheen weight .24, roughness .69, tint `#FFC17D`; subsurface weight .084, scale .057, radius `(1, .39, .16)`. Grain and dust remain Noise `(scale, detail)` of `(87, 2.2)` and `(246, 1.8)` with roughness .64. Their `(strength, distance)` bump settings are now `(.272, .0038)` and `(.204, .0016)`, a 15% strength reduction. An extra very fine velvet Noise `(scale 415, detail 1.15, roughness .48)` drives the last bump stage `(.085, .00052)`. It adds no pigment or extra sheen.

**Pores and displacement.** The warped 3D F1 Euclidean Voronoi layout stays at scale 53. Coordinates are warped by Noise Color `(26, 2.1, .61)` times .027. Add `.30 × Noise(18, 1.8, .64) − .03` to the cell distance for more size variation around the same mean. The wider Ease ramp is `.115 → .02`, `.314 → .77`, `.503 → 1`. A per-cell gate on the red channel of Voronoi Color eases from 0 to 1 over `.09–.11`, thinning about 10% of candidate dimples without changing the underlying spacing. The dent signal is `(1 − ramp) × gate`; true object-space displacement uses depth scale `.0135` (14% shallower than `.0157`), midlevel `.88` and max bound `.014`. With `ratio = .0157/.0135`, the displacement height is `.88 − .07 × ratio − .81 × dent + (.12 × broad noise + .07 × grain) × ratio`; this keeps the broad relief unchanged. Broad noise remains `(scale 3.8, detail 2, roughness .54)`. Catmull–Clark adaptive subdivision on the same 84-ring/112-segment lathe recipe; modifier adaptive pixel size 1.1, render level 2, scene dicing rate 1.0, max subdivisions 7. Roughness is still the Ease ramp `.10 → .67`, `.86 → .538`, driven by `.74 × (1 − dent) + .26 × grain`.

**Peel pigment.** Driven by `.31 × broad noise + .27 × upper-right mask + .16 × height mask + .26 − .13 × dent`. This halves the pore-darkening contribution while leaving the color between pores unchanged. Height uses object Z (`.50 + .89 × Z`) ramped at `0/.44/.77/1 → .15/.62/.85/.35`; upper-right is the height mask times `.50 + .72 × X`. The palette stays `#E76512` / `#F57613` / `#FD8017` / `#FF911D` at `.11/.30/.61/.89`.

**Leaf.** Matte Principled roughness .72 and specular IOR level .225. Subsurface weight .095, scale .036, radius `(1, .84, .44)`. Palette stays `#657743` / `#809653` / `#A9B876` at `.13/.46/.86`. Pigment noise is softened by 15% around its midpoint: `.066 + .3655 × pigment + .2295 × grain + .153 × fine − .20 × groove attribute + .36 × edge attribute`. Noise `(scale, detail)` is `(13, 3.1)`, `(116, 2.6)`, `(250, 2.2)` respectively, with roughness .64. Chained bump `(strength, distance)` is grain `(.289, .0036)` and fine `(.1615, .0018)`, both reduced 15%; no coat. Geometry is unchanged: about `.086` units at thickest before grooves, a waved profile, a `.018`-unit maximum midrib groove and `.0038`-unit side grooves, plus a lighter edge (`|v|^2.4`). Undisplaced shell clearance is `.0221` units.

**Stem, calyx, and petiole.** Same detailed geometry and bump structure as the previous render, with light olive pigment. Roughness .72 and specular IOR level .20; no subsurface or coat. Palette `#727548` / `#9B9D65` / `#BEB988` at .18 / .55 / .87. Factor = .59 × fine noise + .41 × coarse noise. Noise `(scale, detail)` = `(172, 2.8)` and `(29, 3)`, roughness .64. Fine noise also drives bump, strength .48 and distance .0031.

**Shadow catcher.** Cycles catcher plane with neutral linear RGB `(.45, .45, .45)`, roughness .90 and specular IOR level .22; placed .0025 units below the lowest control point. The fruit is invisible to camera rays for this pass but still casts shadows. The saved pass uses the catcher's alpha only over neutral black. Low-alpha floor haze is removed with a smoothstep over alpha .040–.105 and a feathered region around the natural shadow. No floor is visible in the output.

## Final color grade

After AgX, `finish_sunny.py` applies a selective sRGB curve to the orange peel at 16-bit precision. It does **not** change alpha or grade the green leaf and stem. The key is the product of smoothsteps over red minus green (16–54 on an 8-bit-equivalent scale) and green minus blue (14–41). The curve maps the source green channel to the same display-referred RGB anchors as v1. Round 2 also blends in 38% of the original red/blue deviations from the ungraded nominal curve (residual limited to ±18 on an 8-bit-equivalent scale), preserving chroma differences in the lit areas and around the pores.

| Source green (8-bit equivalent) | Output sRGB |
|---:|---|
| 0 | `#000000` |
| 64 | `#7F3004` |
| 100 | `#C75009` |
| 129 | `#E9761D` |
| 151 | `#FBA43F` |
| 178 | `#FFC96F` |
| 215 | `#FFEBBE` |
| 255 | `#FFFFFF` |

## Review files

The comparison shows v1, round 2, and round 3 at the same 400 px display scale, with identical 1:1 peel crops underneath. `tangerine-a-closeup.png` is a native 1:1, 16-bit RGBA crop from master coordinates `(2336, 1416)` through `(4064, 2388)` (exclusive). The Figma fruit and shadow use the same crop `(0, 1160, 4680, 4160)` and same resampling to preserve pixel registration.

# Tangi · Tangerine A, round 2

The exact Blender material graphs and poses are in `sunny.py`. This recipe changes the materials and color treatment for this loose fruit only; the original bowl and its scene are unchanged.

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

**Peel.** Same pose, base proportions and dimple; low-frequency radial shaping is about 0.25% at most. Principled nominal roughness .55, specular IOR level .28, no coat. Warm sheen weight .24, roughness .69, tint `#FFC17D`; subsurface weight .084, scale .057, radius `(1, .39, .16)`. Grain and dust are Noise `(scale, detail)` of `(87, 2.2)` and `(246, 1.8)` with roughness .64. Their `(strength, distance)` bump settings are `(.32, .0038)` and `(.24, .0016)` respectively.

**Pores and displacement.** The 3D F1 Euclidean Voronoi scale is 53 (119 ÷ 53 ≈ 2.25× wider spacing). Coordinates are warped by Noise Color `(26, 2.1, .61)` times .027. Add .24 × Noise `(18, 1.8, .64)` to the cell distance for varied opening sizes. Pore mask Ease ramp: `.132 → .02`, `.326 → .79`, `.478 → 1`. Object-space true displacement uses .81 × pore mask + .12 × broad noise + .07 × grain, with scale .0157, midlevel .88, and max vertex displacement bound .014. Broad noise is `(scale 3.8, detail 2, roughness .54)`. Catmull–Clark adaptive subdivision on the 84-ring/112-segment lathe recipe; modifier adaptive pixel size 1.1, render level 2, scene dicing rate 1.0, max subdivisions 7. Pore interiors are darker and rougher: `.74 × pore mask + .26 × grain` maps `.10 → .67`, `.86 → .538`.

**Peel pigment.** Driven by .31 × broad noise + .27 × upper-right mask + .16 × height mask + .26 × pore mask. Height uses object Z (`.50 + .89 × Z`) ramped at `0/.44/.77/1 → .15/.62/.85/.35`; upper-right is the height mask times `.50 + .72 × X`. The palette is `#E76512` / `#F57613` / `#FD8017` / `#FF911D` at `.11/.30/.61/.89`. This keeps color transitions broad, with local contrast from the pores rather than dark mottling.

**Leaf.** Matte Principled roughness .72 and specular IOR level .225. Subsurface weight .095, scale .036, radius `(1, .84, .44)`. Palette `#657743` / `#809653` / `#A9B876` at `.13/.46/.86`. Color factor is .43 × pigment + .27 × grain − .20 × groove attribute + .18 × fine noise + .36 × edge attribute. Noise `(scale, detail)` is `(13, 3.1)`, `(116, 2.6)`, `(250, 2.2)` respectively, with roughness .64. Chained bump `(strength, distance)` is grain `(.34, .0036)` and fine `(.19, .0018)`; no coat. The rounded, closed mesh reaches about .086 units total thickness before grooves. The top has a waved profile, a .018-unit maximum midrib groove and .0038-unit side grooves, plus a lighter edge (`|v|^2.4`). The undisplaced peel has .0221 units of shell clearance before subdivision/displacement.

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

The comparison shows the v1 and round 2 cutouts at 400 px wide alongside the Figma reference. `tangerine-a-closeup.png` is a native 1:1, 16-bit RGBA crop from master coordinates `(2336, 1416)` through `(4064, 2388)` (exclusive). The Figma fruit and shadow use the same crop `(0, 1160, 4680, 4160)` and same resampling to preserve pixel registration.

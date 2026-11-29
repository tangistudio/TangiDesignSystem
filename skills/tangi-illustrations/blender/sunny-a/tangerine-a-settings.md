# Tangi · Sunny tangerine A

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

Light and material hex inputs are sRGB decoded into linear values before they enter Blender's shader nodes. All texture coordinates are object-space; color ramps use Ease. The shaders use Principled BSDF; unspecified controls are defaults (including IOR 1.5, metallic 0, transmission 0, no sheen and no emission).

## Materials

**Peel.** Principled roughness 0.46 with an Ease ramp driven by grain (0.16 → 0.43, 0.84 → 0.51); specular IOR level 0.31; coat weight 0.07 and roughness 0.43. Subsurface weight 0.058, scale 0.052, radius `(1, .39, .16)`. The palette is `#F97911` / `#FD7E15` / `#FF841A` at factors 0.19 / 0.52 / 0.87. The color factor is 72% grain and 28% pore mask; no coarse mottling. Grain is Noise scale 85, detail 2.2, roughness .64. The 3D F1 Euclidean Voronoi pore scale is 119; its coordinates are warped by Noise Color (scale 59, detail 2.1, roughness .64) times .0052. The pore Ease ramp is .055 → .15, .31 → .87, .55 → 1. The chained bump nodes, listed in signal order as `(strength, distance)`, are grain `(.23, .0030)`, pores `(.44, .0038)`, and fine dust `(.18, .0014)`. Dust is Noise scale 265, detail 1.8, roughness .64.

**Leaf.** Matte Principled roughness .70 and specular IOR level .225. Subsurface weight .076, scale .033, radius `(1, .84, .44)`. Palette `#7D854E` / `#919D62` / `#AEB47A` at 0.15 / 0.51 / 0.91. The color factor is .44 × pigment + .34 × grain + .24 × the vein attribute + .22 × fine noise. Noise `(scale, detail)` is `(13, 3.1)`, `(116, 2.6)`, `(250, 2.2)` respectively, with roughness .64. Chained bump `(strength, distance)` is grain `(.26, .0031)`, veins `(.23, .0030)`, fine `(.17, .0016)`. No coat. This is a closed mesh with rounded thickness taper (up to .066 units total), not a flat shell: midrib and minor veins are sculpted at up to .006 and .0012 units respectively. Leaf underside is checked against the peel.

**Stem, calyx, and petiole.** Same detailed geometry and bump structure as the previous render, with light olive pigment. Roughness .72 and specular IOR level .20; no subsurface or coat. Palette `#727548` / `#9B9D65` / `#BEB988` at .18 / .55 / .87. Factor = .59 × fine noise + .41 × coarse noise. Noise `(scale, detail)` = `(172, 2.8)` and `(29, 3)`, roughness .64. Fine noise also drives bump, strength .48 and distance .0031.

**Shadow catcher.** Cycles catcher plane with neutral linear RGB `(.45, .45, .45)`, roughness .90 and specular IOR level .22. The fruit is invisible to camera rays for this pass but still casts shadows. The saved pass uses the catcher's alpha only over neutral black. Subtle low-alpha floor haze is removed with a smoothstep over alpha .040–.105 and a feathered region around the natural shadow. No floor is visible in the output.

## Final color grade

AgX Base Contrast gave the softest transitions. After AgX, `finish_sunny.py` applies a selective sRGB curve to the orange peel at 16-bit precision. It does **not** change alpha or grade the green leaf and stem. The key is the product of smoothsteps over red minus green (16–54 on an 8-bit-equivalent scale) and green minus blue (14–41). The curve maps the source green channel to the following display-referred RGB anchors; intermediate values are linearly interpolated. The reference swatches are anchors across a continuous shading gradient, not flat paint areas.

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

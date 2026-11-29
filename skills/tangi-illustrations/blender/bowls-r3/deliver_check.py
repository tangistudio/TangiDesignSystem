import ast
from pathlib import Path
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw


HERE = Path(__file__).parent
V3 = "--v3" in sys.argv
V5 = "--v5" in sys.argv
V4 = "--v4" in sys.argv or V5
ROUND = 5 if V5 else 4 if V4 else 3 if V3 else 2
RUN = HERE / f"check-v{ROUND}"
DESK = Path.home() / "Desktop/Tangi illustrations/Pastel elements 4K"
NAME = f"bowl-{RUN.name}"
PAPER = "#FBF7EE"
INK = "#43332A"
PROOF = "--proof" in sys.argv


def helpers():
    path = HERE / "export_bowls.py"
    tree = ast.parse(path.read_text(), filename=str(path))
    tree.body = [node for node in tree.body if isinstance(node, (
        ast.Import, ast.ImportFrom, ast.FunctionDef))]
    tree.body.insert(0, ast.parse(f"HERE = Path({str(HERE)!r})").body[0])
    # Use the same EXR, peel grade and registered shadow-export code as Round 1.
    tree.body.insert(0, ast.parse("from pathlib import Path").body[0])
    sys.path.insert(0, str(HERE.parent / "soft-a"))
    scope = {"__file__": str(path)}
    exec(compile(tree, str(path), "exec"), scope)
    scope["HERE"] = RUN
    scope["PREFIX"] = "proof-" if PROOF else ""
    scope["OUT"] = RUN / ("proof" if PROOF else "masters")
    scope["NAMES"] = (NAME,)
    return scope


def tile(path):
    with Image.open(path) as img:
        return img.convert("RGBA")


def opaque(image, bg=PAPER):
    canvas = Image.new("RGBA", image.size, bg)
    canvas.alpha_composite(image)
    return canvas.convert("RGB")


def round3_glaze(agx, transfer, smoothstep):
    # The brush AOV separates pigment from the clay. Recover approximate unpainted
    # illumination from the AgX image so the colour targets still follow the light.
    r, g, b = np.moveaxis(agx, -1, 0)
    light = r + 36*transfer
    axis = (95, 165, 201, 223, 250)
    cream = np.stack([np.interp(light, axis, values) for values in (
        (133, 211, 237, 246, 254),
        (112, 199, 230, 243, 251),
        (94, 181, 218, 235, 245),
    )], axis=-1).astype(np.float32)
    # Preserve warm reflected colour inside the bowl and small clay colour shifts.
    cream[:, :, 1] += .36 * np.clip(g - r + 12 + 10*transfer, -22, 18)
    cream[:, :, 2] += .38 * np.clip(b - r + 25 - 5*transfer, -37, 18)
    lavender = np.stack([np.interp(light, (145, 172, 198, 205, 229, 250), values) for values in (
        (172, 174, 180, 182, 190, 197),
        (147, 151, 156, 159, 169, 181),
        (165, 168, 178, 183, 211, 221),
    )], axis=-1).astype(np.float32)
    crossing = smoothstep((transfer-.76)/.20)[:, :, None]
    lavender = np.maximum(lavender - crossing*np.array((7, 10, 10), dtype=np.float32),
                          np.array((165, 138, 155), dtype=np.float32))
    absorb = (.82*smoothstep(transfer/.73) + .18*np.clip(transfer/.78, 0, 1))[:, :, None]
    return cream*(1-absorb) + lavender*absorb


def beauty(h):
    src = RUN / (h["PREFIX"] + NAME)
    ceramic_path = src.with_name(src.name + "-ceramic.png")
    fruit_path = src.with_name(src.name + "-fruit.png")
    graded_path = src.with_name(src.name + "-graded.png")
    if not graded_path.exists():
        h["grade_peel"](fruit_path, graded_path)
    w, height, depth, kind = h["png_header"](ceramic_path)
    assert (w, height, depth, kind) == ((1500, 1312, 16, 6) if PROOF else (6000, 5250, 16, 6))
    ceramic, fruit, graded = [h["decode"](p, w, height) for p in (ceramic_path, fruit_path, graded_path)]
    coverage = h["decode"](src.with_name(src.name + "-coverage.exr"), w, height, layer="Coverage")
    assert all(coverage[:, :, k].max() >= 65500 for k in (0, 1))
    assert np.array_equal(ceramic[:, :, 3], fruit[:, :, 3])
    out = ceramic.copy()
    for i in range(0, height, 96):
        loc = slice(i, i+96)
        a = ceramic[loc, :, 3:4]
        weights = np.clip(coverage[loc, :, :3].astype(np.float32) / np.maximum(a, 1), 0, 1)
        peel = weights[:, :, :1]
        foliage = np.minimum(weights[:, :, 1:2], 1-peel)
        glaze = ceramic[loc, :, :3].astype(np.float32) / 257
        if V3:
            glaze = round3_glaze(glaze, weights[:, :, 2], h["smoothstep"])
        elif not V4:
            rolloff = h["smoothstep"]((255 - glaze[:, :, 1:2]) / 56)
            pigment = h["smoothstep"]((glaze[:, :, 2:3] - glaze[:, :, 1:2] + 10) / 14)
            glaze += rolloff * (np.array((21, 24, 27), dtype=np.float32) - 8*pigment)
        rgb = np.clip(glaze, 0, 255) * 257 * (1-peel-foliage)
        rgb += graded[loc, :, :3] * peel + fruit[loc, :, :3] * foliage
        out[loc, :, :3] = np.where(a > 0, np.rint(rgb), 0).astype(np.uint16)
    h["encode"](out, h["OUT"] / f"{NAME}.png")
    if V5:
        # Coverage is already premultiplied by camera visibility. Do not divide by alpha
        # here: the opaque grayscale PNG is a registered, anti-aliased selection mask.
        matte = np.where(coverage[:, :, 2] > 64, coverage[:, :, 2], 0)
        assert matte.max() >= 65000 and not matte[200, :].any()
        out[:, :, :3] = matte[:, :, None]
        out[:, :, 3] = 65535
        h["encode"](out, h["OUT"] / f"{NAME}-lines.png")


def catcher(h):
    if V4:
        # Geometry, light rig, and catcher settings are identical to Round 3.
        source = HERE / "check-v3/masters/bowl-check-v3-shadow.png"
        assert h["png_header"](source) == (6000, 5250, 16, 6)
        shutil.copyfile(source, h["OUT"] / f"{NAME}-shadow.png")
        return
    path = RUN / "bowl-catcher.png"
    w, height, depth, kind = h["png_header"](path)
    assert (w, height, depth, kind) == (6000, 5250, 16, 6)
    src = h["decode"](path, w, height)[:, :, 3]
    smoothstep = h["smoothstep"]
    x = np.linspace(0, 1, w, dtype=np.float32)
    y = np.linspace(0, 1, height, dtype=np.float32)
    xgate = smoothstep(x/.265) * smoothstep((.976-x)/.042)
    ygate = smoothstep((y-.452)/.05) * smoothstep((1-y)/.050)
    out = np.zeros((height, w, 4), dtype=np.uint16)
    for i in range(0, height, 96):
        sub = slice(i, i+96)
        a = src[sub].astype(np.float32) / 65535
        a *= smoothstep((a-.04)/.065) * xgate[None, :] * ygate[sub, None]
        out[sub, :, 3] = np.rint(a*65535)
    assert out[:, :, 3].max() > 32000 and not out[:, 0].any()
    h["encode"](out, h["OUT"] / f"{NAME}-shadow.png")


def review(h):
    out = h["OUT"]
    art = tile(out / f"{NAME}.png")
    previous = f"bowl-check-v{ROUND-1}" if ROUND > 2 else "bowl-check"
    if PROOF:
        opaque(art).save(out / "proof.jpg", quality=95)
        return
    v1 = tile(DESK / f"{previous}.png")
    ref = tile(DESK / "bowl-lilac-check-reference.png")
    shadow = tile(out / f"{NAME}-shadow.png")
    figma = RUN / "figma"
    figma.mkdir(exist_ok=True)
    for suffix, img in (("", art), ("-shadow", shadow)):
        img.resize((2704, 2366), Image.Resampling.LANCZOS).save(figma / f"{NAME}{suffix}.png", optimize=True)
    if V5:
        twin = tile(out / f"{NAME}-lines.png").convert("L")
        twin.resize((2704, 2366), Image.Resampling.LANCZOS).save(figma / f"{NAME}-lines.png", optimize=True)

    # The actual 100% detail is 1800 x 1050, matching the supplied reference.
    # A second sheet keeps both panels at their native pixel sizes.
    crop = (2320, 2460, 4120, 3510)
    detail_path = out / f"{NAME}-closeup.png"
    x, y, right, bottom = crop
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(out / f"{NAME}.png"),
                    "-vf", f"crop={right-x}:{bottom-y}:{x}:{y}:exact=1", "-frames:v", "1",
                    "-pix_fmt", "rgba64be", str(detail_path)], check=True)
    assert h["png_header"](detail_path) == (1800, 1050, 16, 6)
    native = tile(detail_path)
    source = tile(DESK / "bowl-lilac-check-detail.png")
    detail = Image.new("RGB", (3680, 1170), PAPER)
    draw = ImageDraw.Draw(detail)
    for x, label, img in [(28, "Picked reference | supplied detail", source),
                          (1852, f"Round {ROUND} | 100% render crop", native)]:
        draw.text((x, 34), label, fill=INK, font_size=30)
        detail.paste(opaque(img), (x, 91))
    detail.save(out / f"{NAME}-detail-compare.png", optimize=True)
    detail.thumbnail((2760, 1170), Image.Resampling.LANCZOS)
    detail.save(figma / f"{NAME}-detail-compare.png", optimize=True)

    # Match apparent bowl width instead of fitting the differently framed files.
    if ROUND >= 3:
        # Compare the finishes without cast shadows, which the reference lacks.
        combined1, combined2 = v1, art
    else:
        combined1 = tile(DESK / f"{previous}-shadow.png")
        combined1.alpha_composite(v1)
        combined2 = shadow.copy()
        combined2.alpha_composite(art)
    sheet = Image.new("RGB", (2460, 910), PAPER)
    draw = ImageDraw.Draw(sheet)
    draw.text((31, 29), "Tangi | Lilac check study", fill=INK, font_size=38)
    draw.text((31, 86), "Picked pattern and two Blender renders, shown at the same bowl width.",
              fill=INK, font_size=24)
    for i, (label, img, bowl_width, art_x, baseline) in enumerate((
        ("Picked reference", ref, 870, 77, 869),
        (f"Round {ROUND-1}", combined1, 5102, 449, 4716),
        (f"Round {ROUND}", combined2, 5102, 449, 4716),
    )):
        col = i * 820
        draw.text((col+30, 143), label, fill=INK, font_size=28)
        scale = 697 / bowl_width
        thumb = img.resize((round(img.width*scale), round(img.height*scale)), Image.Resampling.LANCZOS)
        if i == 0:
            # Keep a small margin of the reference's original background.
            thumb = thumb.crop((8, 8, thumb.width-8, thumb.height-8))
        slide = Image.new("RGBA", (820, 730), PAPER)
        slide.alpha_composite(thumb, (61-round(art_x*scale)+(8 if i == 0 else 0),
                                     658-round(baseline*scale)+(8 if i == 0 else 0)))
        sheet.paste(slide.convert("RGB"), (col, 180))
    sheet.save(out / f"{NAME}-compare.png", optimize=True)


def deliver(h):
    out = h["OUT"]
    names = [f"{NAME}{suffix}.png" for suffix in
             ("", "-shadow", "-closeup", "-detail-compare", "-compare")]
    if V5:
        names.append(f"{NAME}-lines.png")
    for name in names:
        src, dst = out / name, DESK / name
        if dst.exists() and src.read_bytes() != dst.read_bytes():
            raise FileExistsError(f"Will not overwrite {dst}")
    for name in names:
        src, dst = out / name, DESK / name
        if not dst.exists():
            shutil.copyfile(src, dst)
        assert src.read_bytes() == dst.read_bytes()
    print("Saved and verified:", *names, sep="\n")


if __name__ == "__main__":
    h = helpers()
    h["OUT"].mkdir(exist_ok=True)
    beauty(h)
    if not PROOF:
        catcher(h)
    review(h)
    if not PROOF:
        deliver(h)

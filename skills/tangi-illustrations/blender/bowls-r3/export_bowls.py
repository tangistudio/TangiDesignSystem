from pathlib import Path
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw


HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "soft-a"))
from export_passes import png_header, smoothstep
from finish_sunny import grade_peel

PROOF = "--proof" in sys.argv
PREFIX = "proof-" if PROOF else ""
OUT = HERE / ("proofs" if PROOF else "masters")
FIGMA = HERE / "figma"
NAMES = ("bowl-plain-v2", "bowl-check")
PAPER = "#FFFAF2"


def decode(path, width, height, fmt="rgba64le", layer=None):
    args = ["ffmpeg", "-v", "error", "-threads", "2"]
    if layer:
        args += ["-layer", layer]
    data = subprocess.check_output(args + ["-i", str(path), "-frames:v", "1",
                                           "-c:v", "rawvideo", "-pix_fmt", fmt,
                                           "-f", "rawvideo", "pipe:1"])
    channels = 1 if fmt == "gray16le" else 4
    return np.frombuffer(data, dtype="<u2").reshape(height, width, channels)


def encode(data, path):
    height, width, channels = data.shape
    assert channels == 4
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt",
                    "rgba64le", "-s", f"{width}x{height}", "-i", "pipe:0", "-vf",
                    "format=rgba64be", "-frames:v", "1", str(path)],
                   input=data.astype("<u2", copy=False).tobytes(), check=True)
    assert png_header(path) == (width, height, 16, 6)


def grade_checked_glaze(rgb):
    # Match the paint swatches in the display transform, retaining scene shading.
    src = rgb.astype(np.float32) / 257
    r, g, b = src.transpose(2, 0, 1)
    pigment = smoothstep((b - g + 7) / 14)
    cream_offset = np.stack((32 + .16*(196 - g), 39 + .10*(196 - g), 44 + .10*(196 - g)), axis=2)
    paint_offset = np.array((8, 3, 44), dtype=np.float32)
    result = src + cream_offset*(1 - pigment[:, :, None]) + paint_offset*pigment[:, :, None]
    return np.clip(result, 0, 255) * 257


def beauty(name):
    ceramic_path = HERE / f"{PREFIX}{name}-ceramic.png"
    fruit_path = HERE / f"{PREFIX}{name}-fruit.png"
    w, h, depth, color = png_header(ceramic_path)
    assert (depth, color) == (16, 6)
    intermediate = HERE / f"{PREFIX}{name}-graded.png"
    if not intermediate.exists():
        grade_peel(fruit_path, intermediate)
    ceramic = decode(ceramic_path, w, h)
    fruit = decode(fruit_path, w, h)
    graded = decode(intermediate, w, h)
    coverage = decode(HERE / f"{PREFIX}{name}-coverage.exr", w, h, layer="Coverage")
    assert max(np.max(coverage[:, :, k]) for k in (0, 1)) >= 65500
    assert np.all(ceramic[:, :, 3] == fruit[:, :, 3])
    data = ceramic.copy()
    for start in range(0, h, 96):
        s = slice(start, start + 96)
        coverage_row = coverage[s, :, :2].astype(np.float32)
        # Coverage is premultiplied at the silhouette. Normalize so transparent
        # edge pixels use the same grade as the adjacent opaque fruit.
        coverage_row /= np.maximum(ceramic[s, :, 3:4], 1)
        peel = np.clip(coverage_row[:, :, :1], 0, 1)
        foliage = np.minimum(1 - peel, coverage_row[:, :, 1:])
        glaze = ceramic[s, :, :3]
        if name == "bowl-check":
            glaze = grade_checked_glaze(glaze)
        data[s, :, :3] = np.rint(glaze * (1 - peel - foliage)
                               + graded[s, :, :3] * peel + fruit[s, :, :3] * foliage)
    data[data[:, :, 3] == 0, :3] = 0
    encode(data, OUT / (name + ".png"))


def shadow():
    path = HERE / f"{PREFIX}bowl-catcher.png"
    w, h, depth, color = png_header(path)
    assert (depth, color) == (16, 6)
    src = decode(path, w, h)[:, :, 3]
    x = np.linspace(0, 1, w, dtype=np.float32)
    y = np.linspace(0, 1, h, dtype=np.float32)
    # Let the leftward cast taper gradually inside the locked beauty framing.
    x_gate = smoothstep(x/.265) * smoothstep((.976-x)/.042)
    y_gate = smoothstep((y-.452)/.05) * smoothstep((1-y)/.050)
    data = np.zeros((h, w, 4), dtype=np.uint16)
    for start in range(0, h, 96):
        s = slice(start, start + 96)
        a = src[s].astype(np.float32) / 65535
        a *= smoothstep((a-.04)/.065) * x_gate[None, :] * y_gate[s, None]
        data[s, :, 3] = np.rint(a * 65535)
    assert data[:, :, 3].max() > 32000
    for name in NAMES:
        encode(data, OUT / f"{name}-shadow.png")
    assert (OUT / f"{NAMES[0]}-shadow.png").read_bytes() == (OUT / f"{NAMES[1]}-shadow.png").read_bytes()


def open_rgba(path):
    with Image.open(path) as img:
        return img.convert("RGBA")


def review():
    if PROOF:
        stage = Image.new("RGBA", (1500, 670), PAPER)
        for i, name in enumerate(NAMES):
            plate = open_rgba(OUT / f"{name}-shadow.png")
            plate.alpha_composite(open_rgba(OUT / f"{name}.png"))
            plate.thumbnail((750, 656), Image.Resampling.LANCZOS)
            stage.alpha_composite(plate, (750*i, 8))
        stage.convert("RGB").save(OUT / "proof-pair.jpg", quality=94)
        return
    FIGMA.mkdir(exist_ok=True)
    sheet = Image.new("RGBA", (2040, 944), PAPER)
    draw = ImageDraw.Draw(sheet)
    ink = "#43332A"
    draw.text((42, 35), "Tangi · Bowl finishes", fill=ink, font_size=39)
    draw.text((42, 90), "Same five fruits, camera, and light · Shown at the same scene scale", fill=ink, font_size=24)
    for i, name in enumerate(NAMES):
        art = open_rgba(OUT / f"{name}.png")
        sh = open_rgba(OUT / f"{name}-shadow.png")
        for suffix, img in (("", art), ("-shadow", sh)):
            img.resize((2700, 2362), Image.Resampling.LANCZOS).save(FIGMA / f"{name}{suffix}.png", optimize=True)
        crop = (2230, 2130, 4330, 4310)
        cx, cy, ex, ey = crop
        crop_path = OUT / f"{name}-closeup.png"
        cmd = ["ffmpeg", "-v", "error", "-y", "-i", str(OUT / f"{name}.png"),
               "-vf", f"crop={ex-cx}:{ey-cy}:{cx}:{cy}:exact=1", "-frames:v", "1",
               "-pix_fmt", "rgba64be", str(crop_path)]
        subprocess.run(cmd, check=True)
        assert png_header(crop_path) == (ex-cx, ey-cy, 16, 6)
        cutout = open_rgba(crop_path)
        matte = Image.new("RGBA", cutout.size, PAPER)
        matte.alpha_composite(cutout)
        matte.convert("RGB").save(FIGMA / crop_path.name, optimize=True)
        sh.alpha_composite(art)
        label = ("Plain cream", "Hand-painted lilac check")[i]
        draw.text((43 + i*800, 158), label, fill=ink, font_size=28)
        sheet.alpha_composite(sh.resize((800, 700), Image.Resampling.LANCZOS), (0 + i*800, 187))
    source = HERE.parent / "soft-a/masters"
    obj = open_rgba(source / "tangerine-a-shadow.png")
    obj.alpha_composite(open_rgba(source / "tangerine-a.png"))
    draw.text((1620, 158), "Tangerine A · round 3", fill=ink, font_size=28)
    obj = obj.crop((700, 1160, 4230, 4160)).resize((471, 400), Image.Resampling.LANCZOS)
    sheet.alpha_composite(obj, (1565, 474))
    sheet.convert("RGB").save(OUT / "bowl-round3-compare.png", optimize=True)


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for stem in NAMES:
        beauty(stem)
    shadow()
    review()

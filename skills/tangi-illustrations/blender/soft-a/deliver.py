import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw

from export_passes import png_header, shadow_only
from finish_sunny import grade_peel


ROOT = Path(__file__).parent
V1 = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "sunny-a"
V2 = ROOT.parent / "textured-a"
MASTER = ROOT / "masters"
FIGMA = ROOT / "figma"
NAME = "tangerine-a"
FRUIT, SHADOW, CLOSE, COMPARE = (f"{NAME}{end}.png" for end in ("", "-shadow", "-closeup", "-compare"))
ALIGNED = (0, 1160, 4680, 4160)
CROP = (2336, 1416, 4064, 2388)
PAPER = "#FFFAF2"
INK = "#43332A"


def proof(pictures):
    canvas = Image.new("RGBA", (1440, 850), PAPER)
    draw = ImageDraw.Draw(canvas)
    draw.text((36, 24), "Tangerine A · Peel and leaf", fill=INK, font_size=32)
    draw.text((36, 67), "400 px cutouts above · Identical unscaled detail crops below", fill=INK, font_size=19)
    for i, (label, pic) in enumerate(zip(("V1", "ROUND 2", "ROUND 3"), pictures, strict=True)):
        x = i * 480 + 40
        draw.text((x, 119), label, fill=INK, font_size=22)
        obj = pic.crop((1970, 1400, 4070, 3505))
        obj = obj.resize((400, round(obj.height * 400 / obj.width)), Image.Resampling.LANCZOS)
        canvas.alpha_composite(obj, (x, 162))
        draw.line((x, 587, x + 400, 587), fill="#E8D9CA", width=1)
        canvas.alpha_composite(pic.crop((2965, 1940, 3365, 2155)), (x, 607))
    canvas.convert("RGB").save(MASTER / COMPARE, optimize=True)


def main():
    MASTER.mkdir(exist_ok=True)
    FIGMA.mkdir(exist_ok=True)
    if not (MASTER / FRUIT).exists():
        grade_peel(ROOT / f"{NAME}-ungraded.png", MASTER / FRUIT)
    if not (MASTER / SHADOW).exists():
        shadow_only(ROOT / SHADOW, MASTER / SHADOW)
    for name in (FRUIT, SHADOW):
        assert png_header(MASTER / name) == (6000, 5250, 16, 6), name
        with Image.open(MASTER / name) as src:
            im = src.convert("RGBA")
        x0, y0, x1, y1 = im.getbbox()
        assert ALIGNED[0] < x0 < x1 < ALIGNED[2] and ALIGNED[1] < y0 < y1 < ALIGNED[3], name
        if name == SHADOW:
            assert all(hi == 0 for lo, hi in im.getextrema()[:3])
        im.crop(ALIGNED).resize((2340, 1500), Image.Resampling.LANCZOS).save(FIGMA / name, optimize=True)
        print(name, "RGBA16 alpha bounds", im.getbbox())
    x0, y0, x1, y1 = CROP
    w, h = x1 - x0, y1 - y0
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(MASTER / FRUIT),
                    "-vf", f"crop={w}:{h}:{x0}:{y0}:exact=1", "-frames:v", "1",
                    "-pix_fmt", "rgba64be", str(MASTER / CLOSE)], check=True)
    assert png_header(MASTER / CLOSE) == (w, h, 16, 6)
    with Image.open(MASTER / CLOSE) as src:
        cutout = src.convert("RGBA")
    matte = Image.new("RGBA", cutout.size, PAPER)
    matte.alpha_composite(cutout)
    matte.convert("RGB").save(FIGMA / CLOSE, optimize=True)
    pictures = []
    for folder in (V1, V2, MASTER):
        with Image.open(folder / FRUIT) as src:
            pictures.append(src.convert("RGBA"))
    proof(pictures)
    print(CLOSE, "RGBA16", (w, h), "native pixels from", (x0, y0))


if __name__ == "__main__":
    main()

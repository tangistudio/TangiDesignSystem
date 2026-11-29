import filecmp
from pathlib import Path
import shutil
import sys
import tempfile

import numpy as np
from PIL import Image, ImageDraw


HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT / "soft-a"))
from export_passes import png_header, shadow_only
from finish_sunny import grade_peel


DESKTOP = Path.home() / "Desktop/Tangi illustrations/Pastel elements 4K"
COMPARE = "tangerine-abcd-compare.png"
CANVAS = (6000, 5250)
FIGMA_CROP = (0, 1100, 4800, 4100)
PAPER = "#FFFAF2"
INK = "#43332A"


def passes(pose):
    return tuple(f"tangerine-{pose}{suffix}.png" for suffix in ("", "-shadow"))


def rgba(path):
    with Image.open(path) as src:
        return src.convert("RGBA")


def compare(paths, out):
    canvas = Image.new("RGBA", (2600, 695), PAPER)
    text = ImageDraw.Draw(canvas)
    text.text((48, 34), "Tangi | Loose tangerines", fill=INK, font_size=41)
    text.text((49, 88), "The four poses at the same scale", fill=INK, font_size=25)
    for i, (label, (art_path, shadow_path)) in enumerate(zip(
        ("A  /  Approved", "B  /  Sweep left", "C  /  Draped right", "D  /  Lifted left"),
        paths, strict=True,
    )):
        text.text((48+i*650, 144), label, fill=INK, font_size=28)
        art, shadow = rgba(art_path), rgba(shadow_path)
        shadow.alpha_composite(art)
        viewport = (0, 1030, 4520, 4140)
        scaled = tuple(round(v * art.width / CANVAS[0]) for v in viewport)
        panel = shadow.crop(scaled).resize((644,443), Image.Resampling.LANCZOS)
        canvas.alpha_composite(panel, (i*650+3, 188))
        p = np.asarray(art)
        r, g, b, a = p.transpose(2, 0, 1).astype(np.int16)
        yy, xx = np.where((r > 140) & (r - g > 40) & (g - b > 24) & (a > 180))
        print(label, "peel width/height", round((xx.max()-xx.min())/(yy.max()-yy.min()), 3),
              flush=True)
    canvas.convert("RGB").save(out, optimize=True)


def install(sources):
    archive = DESKTOP / "Earlier tangerine poses"
    replaceable = {name for p in "bc" for name in passes(p)}
    for src in sources:
        dst = DESKTOP / src.name
        if dst.exists() and not filecmp.cmp(src, dst, shallow=False):
            if src.name not in replaceable:
                raise FileExistsError(f"Will not overwrite {dst}")
            prior = archive / dst.name
            if prior.exists() and not filecmp.cmp(prior, dst, shallow=False):
                raise FileExistsError(f"Earlier version differs from {prior}")
    for src in sources:
        dst = DESKTOP / src.name
        if dst.exists():
            if filecmp.cmp(src, dst, shallow=False):
                continue
            archive.mkdir(exist_ok=True)
            prior = archive / dst.name
            if not prior.exists():
                shutil.copy2(dst, prior)
            assert filecmp.cmp(prior, dst, shallow=False), prior
        with tempfile.NamedTemporaryFile(dir=DESKTOP, prefix=".tangerine-", delete=False) as tmp:
            staging = Path(tmp.name)
        try:
            shutil.copyfile(src, staging)
            staging.chmod(0o644)
            staging.replace(dst)
        finally:
            staging.unlink(missing_ok=True)
        assert filecmp.cmp(src, dst, shallow=False), dst


def main(proof):
    native = HERE / ("proof" if proof else "native")
    master = HERE / ("proof" if proof else "masters")
    figma = HERE / "figma"
    master.mkdir(exist_ok=True)
    if not proof:
        figma.mkdir(exist_ok=True)
    paths = [tuple(ROOT / "soft-a/masters" / n for n in passes("a"))]
    for pose in "bcd":
        art, shadow = (master / n for n in passes(pose))
        prefix = "proof-" if proof else ""
        if not art.exists():
            grade_peel(native / f"{prefix}tangerine-{pose}-ungraded.png", art)
        if not shadow.exists():
            shadow_only(native / f"{prefix}{shadow.name}", shadow)
        paths.append((art, shadow))
        if proof:
            continue
        for path in (art, shadow):
            assert png_header(path) == (*CANVAS, 16, 6), path
            image = rgba(path)
            x0, y0, x1, y1 = image.getbbox()
            l, t, r, b = FIGMA_CROP
            assert l < x0 < x1 < r and t < y0 < y1 < b, (path, image.getbbox())
            alpha = np.asarray(image.getchannel("A"))
            assert alpha.min() == 0 and alpha.max() > 96
            if path == shadow:
                assert all(hi == 0 for lo, hi in image.getextrema()[:3])
                yy, xx = np.where(alpha > 12)
                assert np.sum(xx < CANVAS[0]//2) > np.sum(xx >= CANVAS[0]//2), path
            image.crop(FIGMA_CROP).resize((2400, 1500), Image.Resampling.LANCZOS).save(
                figma / path.name, optimize=True)
            print(path.name, image.getbbox(), flush=True)
    compare(paths, master / COMPARE)
    if not proof:
        install([path for pair in paths[1:] for path in pair] + [master / COMPARE])


if __name__ == "__main__":
    main("--proof" in sys.argv)

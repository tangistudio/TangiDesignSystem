from pathlib import Path
import shutil
import struct
import subprocess

import numpy as np
from PIL import Image


HERE = Path(__file__).parent
MASTER = HERE / "masters"
DESKTOP = Path.home() / "Desktop/Tangi illustrations/Pastel elements 4K"
NAMES = ("bowl-plain-v2", "bowl-check")


def header(path):
    with path.open("rb") as png:
        data = png.read(29)
    assert data[:8] == b"\x89PNG\r\n\x1a\n"
    return struct.unpack(">IIBB", data[16:26])


def rgba64(path, crop=None):
    filters = ["-vf", crop] if crop else []
    return subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(path), *filters, "-frames:v", "1",
        "-pix_fmt", "rgba64le", "-f", "rawvideo", "pipe:1",
    ])


files = [MASTER / "bowl-round3-compare.png"]
for name in NAMES:
    beauty, shadow, close = (MASTER / (name + suffix) for suffix in (".png", "-shadow.png", "-closeup.png"))
    assert header(beauty) == header(shadow) == (6000, 5250, 16, 6)
    assert header(close) == (2100, 2180, 16, 6)
    assert rgba64(close) == rgba64(beauty, "crop=2100:2180:2230:2130:exact=1")
    for path in (beauty, shadow):
        with Image.open(path) as source:
            rgba = source.convert("RGBA")
        x0, y0, x1, y1 = rgba.getbbox()
        assert 0 < x0 < x1 < 6000 and 0 < y0 < y1 < 5250, path
        if path == shadow:
            assert all(hi == 0 for _, hi in rgba.getextrema()[:3])
        print(path.name, "alpha bounds", (x0, y0, x1, y1))
    files.extend((beauty, shadow, close))

assert (MASTER / "bowl-plain-v2-shadow.png").read_bytes() == (MASTER / "bowl-check-shadow.png").read_bytes()
with Image.open(MASTER / "bowl-plain-v2.png") as plain, Image.open(MASTER / "bowl-check.png") as check:
    mask_p, mask_c = (np.asarray(img.convert("RGBA").getchannel("A")) for img in (plain, check))
    assert np.count_nonzero(np.abs(mask_p.astype(np.int16) - mask_c) > 5) < 4000
assert (DESKTOP / "bowl-plain.png").read_bytes() == (HERE.parent / "v4/bowl-plain.png").read_bytes()
for src in files:
    dest = DESKTOP / src.name
    if dest.exists() and dest.read_bytes() != src.read_bytes():
        raise FileExistsError(dest)
for src in files:
    dest = DESKTOP / src.name
    if not dest.exists():
        with dest.open("xb") as output, src.open("rb") as source:
            shutil.copyfileobj(source, output)
    assert dest.read_bytes() == src.read_bytes(), dest
print("Saved and verified all seven Desktop files; the approved original bowl is unchanged.")

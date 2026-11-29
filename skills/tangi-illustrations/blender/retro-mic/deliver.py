import filecmp
import json
from pathlib import Path
import shutil
import struct
import subprocess
import sys
import tempfile
import zlib

import numpy as np
from PIL import Image


HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "soft-a"))
from export_passes import png_chunk, png_header, smoothstep


NAMES = ("back", "capsule", "front", "preview", "shadow")
DESKTOP = Path.home() / "Desktop/Tangi illustrations/Pastel elements 4K"
SIZE = (6000, 5250)
PIVOT_FILE = "mic-pivot.json"


def shadow_only(src, dest):
    w, h = SIZE
    alpha = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(src), "-vf", "alphaextract",
        "-frames:v", "1", "-c:v", "rawvideo", "-pix_fmt", "gray16le",
        "-f", "rawvideo", "pipe:1",
    ])
    alpha = np.frombuffer(alpha, "<u2").reshape(h, w)
    x = np.linspace(0, 1, w, dtype=np.float32)
    x_weight = smoothstep(x/.145) * smoothstep((1-x)/.035)
    compressor = zlib.compressobj(5)
    rgba = np.zeros((w, 4), dtype=">u2")
    previous = rgba.copy()
    with dest.open("wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n")
        png_chunk(f, b"IHDR", struct.pack(">IIBBBBB", w, h, 16, 6, 0, 0, 0))
        png_chunk(f, b"sRGB", b"\x00")
        for i, line in enumerate(alpha):
            y = i/(h-1)
            y_weight = smoothstep((y-.61)/.055)*smoothstep((.995-y)/.038)
            opacity = line.astype(np.float32)/65535
            opacity *= smoothstep((opacity-.055)/.075)*x_weight*y_weight
            rgba[:, 3] = np.rint(opacity*65535)
            scan = rgba.view(np.uint8)-previous.view(np.uint8)
            data = compressor.compress(b"\x02"+scan.tobytes())
            if data:
                png_chunk(f, b"IDAT", data)
            previous[:, 3] = rgba[:, 3]
        png_chunk(f, b"IDAT", compressor.flush())
        png_chunk(f, b"IEND", b"")


def check_and_proxy(path, dest, coords):
    assert png_header(path) == (*SIZE, 16, 6), path
    with Image.open(path) as src:
        image = src.convert("RGBA")
    l, t, r, b = image.getbbox()
    assert 0 < l < r < SIZE[0] and 0 < t < b < SIZE[1], (path, image.getbbox())
    alpha = np.asarray(image.getchannel("A"))
    assert alpha.min() == 0 and alpha.max() > 200, path
    x, y = map(round, coords["near_knob_px"])
    if path.name == "mic-front.png":
        assert alpha[y, x] == 255, path
    if path.name == "mic-back.png" and "far_knob_px" in coords:
        x, y = map(round, coords["far_knob_px"])
        assert alpha[y, x] == 255, path
    if path.name == "mic-shadow.png":
        assert all(hi == 0 for lo, hi in image.getextrema()[:3])
        assert not alpha[:int(SIZE[1]*.6), :].any()
        yy, xx = np.where(alpha > 24)
        assert np.median(xx) < 3000 and np.min(yy) < SIZE[1]*.80
    image.resize((2640, 2310), Image.Resampling.LANCZOS).save(dest, optimize=True)
    assert dest.stat().st_size < 10_000_000
    print(path.name, image.getbbox(), flush=True)


def install(sources):
    archive = DESKTOP / "Earlier microphone assets"
    for path in sources:
        target = DESKTOP / path.name
        if target.exists() and not filecmp.cmp(target, path, shallow=False):
            if path.name != "mic-capsule.png":
                raise FileExistsError(target)
            previous = archive / target.name
            archive.mkdir(exist_ok=True)
            if previous.exists():
                assert filecmp.cmp(previous, target, shallow=False), previous
            else:
                shutil.copy2(target, previous)
    for path in sources:
        target = DESKTOP / path.name
        if target.exists() and filecmp.cmp(target, path, shallow=False):
            continue
        with tempfile.NamedTemporaryFile(dir=DESKTOP, prefix=".mic-", delete=False) as f:
            staging = Path(f.name)
        try:
            shutil.copyfile(path, staging)
            staging.chmod(0o644)
            staging.replace(target)
        finally:
            staging.unlink(missing_ok=True)
        assert filecmp.cmp(target, path, shallow=False), target


def main():
    native, masters, figma = (HERE / d for d in ("native", "masters", "figma"))
    for folder in (masters, figma):
        folder.mkdir(exist_ok=True)
    coords = json.loads((native/PIVOT_FILE).read_text())
    assert tuple(coords["canvas"]) == SIZE
    x, y = coords["near_knob_px"]
    coords["origin"] = "top-left of the full canvas; x right, y down"
    coords["css_transform_origin"] = f"{x/SIZE[0]*100:.8f}% {y/SIZE[1]*100:.8f}%"
    coords["stack_back_to_front"] = [f"mic-{part}.png" for part in ("shadow", "back", "capsule", "front")]
    coords["animation"] = "Rotate only mic-capsule.png about near_knob_px. Stack full uncropped canvases."
    (masters/PIVOT_FILE).write_text(json.dumps(coords, indent=2)+"\n")
    outputs = []
    for part in NAMES:
        name = f"mic-{part}.png"
        src, path = native/name, masters/name
        assert png_header(src) == (*SIZE, 16, 6), src
        if part == "shadow":
            shadow_only(src, path)
        else:
            shutil.copyfile(src, path)
        check_and_proxy(path, figma/name, coords)
        outputs.append(path)
    install(outputs + [masters/PIVOT_FILE])


if __name__ == "__main__":
    main()

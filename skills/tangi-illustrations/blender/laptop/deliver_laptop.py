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

DESKTOP = Path.home() / "Desktop/Tangi illustrations/Pastel elements 4K"
SIZE = (6000, 5250)
SCREEN = (1368, 1908, 4632, 3948)
GREEN = (0, 65535, 0, 65535)


def decode(path, w, h, pix_fmt, channels, options=()):
    data = subprocess.check_output([
        "ffmpeg", "-v", "error", *options, "-i", str(path),
        "-frames:v", "1", "-threads", "1", "-c:v", "rawvideo",
        "-pix_fmt", pix_fmt, "-f", "rawvideo", "pipe:1",
    ])
    return np.frombuffer(data, dtype="<u2").reshape(h, w, channels)


def rows_png(path, w, h, rows):
    compressor = zlib.compressobj(5)
    previous = np.zeros(8 * w, dtype=np.uint8)
    with path.open("wb") as file:
        file.write(b"\x89PNG\r\n\x1a\n")
        png_chunk(file, b"IHDR", struct.pack(">IIBBBBB", w, h, 16, 6, 0, 0, 0))
        png_chunk(file, b"sRGB", b"\x00")
        for line in rows:
            current = line.astype(">u2", copy=False).view(np.uint8).ravel()
            payload = compressor.compress(b"\x02" + (current-previous).tobytes())
            if payload:
                png_chunk(file, b"IDAT", payload)
            previous = current
        png_chunk(file, b"IDAT", compressor.flush())
        png_chunk(file, b"IEND", b"")
    assert png_header(path) == (w, h, 16, 6)


def beauty(source, dest):
    w, h, bits, color = png_header(source / "beauty.png")
    assert (bits, color) == (16, 6)
    rgba = decode(source / "beauty.png", w, h, "rgba64le", 4)
    mask = decode(source / "coverage.exr", w, h, "rgb48le", 3, ("-layer", "Coverage"))
    assert mask[h*355//1000, w//2, 0] > 60000 and mask[h*89//100, w//2, 0] < 1000
    divisible = (w, h) == SIZE
    l, t, r, b = [v if divisible else round(v*w/SIZE[0]) for v in SCREEN]

    def scanlines():
        for y in range(h):
            char = np.clip(mask[y,:,0] / np.maximum(rgba[y,:,3], 1), 0, 1)[:,None]
            row = rgba[y].copy()
            rgb = row[:,:3].astype(np.float32)/257
            lift = (1 - smoothstep((rgb.mean(axis=1)-188)/90) * .60)[:,None]
            cream = lift * np.array([38,44,47])
            charcoal = np.array([-22,-7,5])
            rgb += (1-char)*cream + char*charcoal
            row[:,:3] = np.where(row[:,3,None] > 0, np.rint(np.clip(rgb,0,255)*257), 0)
            if t <= y < b:
                assert (row[l+2:r-2,3] == 65535).all()
                row[l:r] = GREEN
            yield row

    rows_png(dest, w, h, scanlines())


def shadow(source, dest):
    w, h, bits, color = png_header(source)
    assert (bits, color) == (16, 6)
    rgba = decode(source, w, h, "rgba64le", 4)
    x = np.arange(w, dtype=np.float32)/w
    taper = smoothstep((x-.009)/.155) * smoothstep((.982-x)/.065)

    def scanlines():
        for y in range(h):
            raw = rgba[y,:,3].astype(np.float32)/65535
            opacity = raw * smoothstep((raw-.047)/.115)
            contact = smoothstep((y/h-.805)/.16)
            opacity *= (.40 + .36*contact) * taper
            line = np.zeros((w,4), dtype=np.uint16)
            line[:,3] = np.rint(np.clip(opacity,0,1)*65535)
            yield line

    rows_png(dest, w, h, scanlines())


def replace(src, dest):
    with tempfile.NamedTemporaryFile(dir=dest.parent, prefix=".laptop-", delete=False) as file:
        staged = Path(file.name)
    try:
        shutil.copyfile(src, staged)
        staged.chmod(0o644)
        staged.replace(dest)
    finally:
        staged.unlink(missing_ok=True)
    assert filecmp.cmp(src, dest, shallow=False)


def proxies(masters):
    dest = HERE / "figma"
    dest.mkdir(exist_ok=True)
    w, h = SIZE
    l, t, r, b = SCREEN
    path = masters / "laptop.png"
    raw = decode(path, w, h, "rgba64le", 4)
    assert (raw[t:b,l:r] == np.array(GREEN, dtype=np.uint16)).all()
    rgb = raw[:,:,:3]
    for band in (rgb[:t],rgb[b:],rgb[t:b,:l],rgb[t:b,r:]):
        assert not ((band[:,:,0] == 0) & (band[:,:,1] == 65535) & (band[:,:,2] == 0)).any()
    del raw, rgb, band
    shadow_path = masters / "laptop-shadow.png"
    s = Image.open(shadow_path).convert("RGBA")
    assert s.getextrema()[:3] == ((0,0),)*3
    a = np.asarray(s.getchannel("A"))
    yy, xx = np.where(a > 20)
    assert 0 < xx.min() < 875 and xx.max() < w-1
    assert 0 < yy.min() < 4000 and yy.max() < h-1 and a.max() > 150
    for src, name in ((path, "laptop.png"), (shadow_path, "laptop-shadow.png")):
        image = Image.open(src).convert("RGBA")
        x0,y0,x1,y1 = image.getbbox()
        assert 0 < x0 < x1 < w-1 and 0 < y0 < y1 < h-1, (name,image.getbbox())
        if src == path:
            # Figma gets an editable color/image-fill rectangle over the dark display.
            image.paste((39,34,29,255), SCREEN)
        image.resize((2640,2310), Image.Resampling.LANCZOS).save(dest/name,optimize=True)
        assert (dest/name).stat().st_size < 10_000_000
        print(name, image.getbbox(), flush=True)


def main():
    proof = "--proof" in sys.argv
    source = HERE / ("proof" if proof else "native")
    masters = HERE / ("proof" if proof else "masters")
    masters.mkdir(exist_ok=True)
    beauty(source, masters / "laptop.png")
    shadow(source / "catcher.png", masters / "laptop-shadow.png")
    if proof:
        b = Image.open(masters/"laptop.png").convert("RGBA")
        s = Image.open(masters/"laptop-shadow.png").convert("RGBA")
        review = Image.new("RGBA", b.size, "#faf5ee")
        review.alpha_composite(s)
        review.alpha_composite(b)
        review.crop((5,315,1065,1020)).save(masters/"review.png")
        return
    proxies(masters)
    l, t, r, b = SCREEN
    (masters / "laptop-screen-corners.json").write_text(json.dumps({
        "canvas_px": SIZE,
        "origin": "upper left; x right, y down; coordinates are pixel edges",
        "screen_size_px": [r-l,b-t],
        "aspect_ratio": "16:10",
        "color_srgb": "#00FF00",
        "top_left": [l,t], "top_right": [r,t],
        "bottom_right": [r,b], "bottom_left": [l,b],
        "bounds_note": "Right and bottom edges are exclusive, as in a crop rectangle.",
    }, indent=2)+"\n")
    old, archive = DESKTOP/"laptop.png", DESKTOP/"laptop-previous.png"
    if old.exists() and not filecmp.cmp(old, masters/"laptop.png", shallow=False):
        if archive.exists() and not filecmp.cmp(old, archive, shallow=False):
            raise FileExistsError(archive)
        if not archive.exists():
            replace(old, archive)
    for name in ("laptop-shadow.png", "laptop-screen-corners.json", "laptop.png"):
        replace(masters/name, DESKTOP/name)


if __name__ == "__main__":
    main()

import argparse
import struct
import subprocess
import zlib
from pathlib import Path
from shutil import copyfile

import numpy as np
from PIL import Image, ImageDraw

WORK = Path(__file__).parent
SIZE = (6000, 5250)


def png_header(path):
    with path.open("rb") as f:
        head = f.read(29)
    if head[:8] != b"\x89PNG\r\n\x1a\n" or head[12:16] != b"IHDR":
        raise ValueError(f"Not a PNG: {path}")
    return struct.unpack(">IIBB", head[16:26])


def smoothstep(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def png_chunk(file, name, data):
    file.write(struct.pack(">I", len(data)))
    file.write(name)
    file.write(data)
    file.write(struct.pack(">I", zlib.crc32(data, zlib.crc32(name))))


def shadow_only(source, dest):
    width, height, depth, color = png_header(source)
    if (depth, color) != (16, 6):
        raise ValueError(f"Expected 16-bit RGBA Cycles output: {source}")
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(source), "-vf", "alphaextract",
        "-frames:v", "1", "-c:v", "rawvideo", "-pix_fmt", "gray16le",
        "-f", "rawvideo", "pipe:1",
    ])
    src = np.frombuffer(raw, dtype="<u2").reshape(height, width)
    x = np.linspace(0, 1, width)
    x_gate = smoothstep((x-.008)/.047) * smoothstep((.760-x)/.055)
    compressor = zlib.compressobj(6)
    rgba = np.zeros((width, 4), dtype=np.uint16)
    previous = rgba.copy()
    with dest.open("xb") as f:
        f.write(b"\x89PNG\r\n\x1a\n")
        png_chunk(f, b"IHDR", struct.pack(">IIBBBBB", width, height, 16, 6, 0, 0, 0))
        png_chunk(f, b"sRGB", b"\x00")
        for i, row in enumerate(src):
            y = i / (height - 1)
            y_gate = smoothstep((y-.485)/.048) * smoothstep((.776-y)/.046)
            opacity = row.astype(np.float32) / 65535
            # Remove the shadow catcher's low-opacity floor haze while retaining the penumbra.
            opacity *= smoothstep((opacity-.04)/.065) * x_gate * y_gate
            rgba[:, 3] = np.rint(opacity*65535).astype(np.uint16)
            filtered = rgba.astype(">u2").view(np.uint8) - previous.astype(">u2").view(np.uint8)
            block = compressor.compress(b"\x02" + filtered.tobytes())
            if block:
                png_chunk(f, b"IDAT", block)
            previous[:, 3] = rgba[:, 3]
        png_chunk(f, b"IDAT", compressor.flush())
        png_chunk(f, b"IEND", b"")


def make_outputs():
    master = WORK/"masters"
    proxies = WORK/"figma"
    master.mkdir()
    proxies.mkdir()
    remote_crop = (0, 1160, 4680, 4160)
    display = (2340, 1500)
    proof = Image.new("RGBA", (1500, 400), "#fbf5ea")
    labels = ImageDraw.Draw(proof)
    for i, pose in enumerate("abc"):
        beauty = f"tangerine-{pose}.png"
        shadow = f"tangerine-{pose}-shadow.png"
        copyfile(WORK/beauty, master/beauty)
        shadow_only(WORK/shadow, master/shadow)
        for name in (shadow, beauty):
            path = master/name
            if png_header(path) != (*SIZE, 16, 6):
                raise ValueError(f"Unexpected dimensions or sample depth in {path}")
            with Image.open(path) as im:
                image = im.convert("RGBA")
            box = image.getbbox()
            x0,y0,x1,y1 = remote_crop
            if not box or not (x0 < box[0] < box[2] < x1 and y0 < box[1] < box[3] < y1):
                raise ValueError(f"Clipped or empty Figma crop for {name}: {box}")
            image = image.crop(remote_crop).resize(display, Image.Resampling.LANCZOS)
            image.save(proxies/name, optimize=True)
            proof.alpha_composite(image.resize((500, 321), Image.Resampling.LANCZOS), (i*500, 54))
            print(f"{name} | 6000x5250 RGBA16 | alpha bounds {box} | Figma bytes {(proxies/name).stat().st_size}", flush=True)
        labels.text((i*500+247,28), pose.upper(), fill="#32251e", anchor="mm", font_size=22)
    proof.convert("RGB").save(WORK/"final-proof.png")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--shadow", nargs=2, type=Path)
    args = parser.parse_args()
    if args.shadow:
        shadow_only(*args.shadow)
    else:
        make_outputs()

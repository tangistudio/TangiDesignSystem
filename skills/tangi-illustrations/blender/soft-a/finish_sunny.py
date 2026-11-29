import struct
import subprocess
import zlib
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from export_passes import png_chunk, png_header, shadow_only, smoothstep

HERE = Path(__file__).parent
PALETTE = (
    (0, (0, 0, 0)),
    (64, (127, 48, 4)),
    (100, (199, 80, 9)),
    (129, (233, 118, 29)),
    (151, (251, 164, 63)),
    (178, (255, 201, 111)),
    (215, (255, 235, 190)),
    (255, (255, 255, 255)),
)


def grade_peel(src, target):
    width, height, depth, color = png_header(src)
    if (depth, color) != (16, 6):
        raise ValueError(f"{src.name} is not RGBA16")
    points = np.array([x for x, _ in PALETTE])
    rgb = np.array([y for _, y in PALETTE])
    step = np.arange(65536) / 257
    table = np.stack([np.interp(step, points, channel)*257 for channel in rgb.T], axis=1)
    nominal = np.stack([
        np.interp(step, points, channel)*257 for channel in (
            (0, 137, 190, 214, 224, 240, 250, 255), points,
            (0, 20, 42, 77, 105, 142, 194, 255),
        )
    ], axis=1)
    decoder = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-i", str(src), "-frames:v", "1",
         "-c:v", "rawvideo", "-pix_fmt", "rgba64le", "-f", "rawvideo", "pipe:1"],
        stdout=subprocess.PIPE,
    )
    compressor = zlib.compressobj(5)
    previous = np.zeros(width*8, dtype=np.uint8)
    assert decoder.stdout is not None
    try:
        with target.open("xb") as f:
            f.write(b"\x89PNG\r\n\x1a\n")
            png_chunk(f, b"IHDR", struct.pack(">IIBBBBB", width, height, 16, 6, 0, 0, 0))
            png_chunk(f, b"sRGB", b"\x00")
            for _ in range(height):
                decoded = decoder.stdout.read(width*8)
                if len(decoded) != width*8:
                    raise ValueError("Incomplete RGBA16 frame from FFmpeg")
                row = np.frombuffer(decoded, dtype="<u2").reshape(width, 4)
                colors = row[:, :3].astype(np.float32)
                red, green, blue = colors.T / 257
                key = smoothstep((red-green-16)/38)*smoothstep((green-blue-14)/27)
                residual = np.clip(colors - nominal[row[:, 1]], -18*257, 18*257)
                desired = table[row[:, 1]] + .38 * residual
                result = np.clip(colors + key[:, None]*(desired-colors), 0, 65535)
                row_out = np.concatenate((np.rint(result).astype(np.uint16), row[:, 3:]), axis=1)
                scanline = row_out.astype(">u2").view(np.uint8).ravel()
                block = compressor.compress(b"\x02"+(scanline-previous).tobytes())
                if block:
                    png_chunk(f, b"IDAT", block)
                previous = scanline
            png_chunk(f, b"IDAT", compressor.flush())
            png_chunk(f, b"IEND", b"")
    finally:
        decoder.stdout.close()
        if decoder.wait() != 0:
            raise RuntimeError("FFmpeg PNG decode failed")


def preview(fruit, shadow):
    box = (0, 1160, 4680, 4160)
    for path in (fruit, shadow):
        assert png_header(path) == (6000, 5250, 16, 6)
        with Image.open(path) as im:
            rgba = im.convert("RGBA")
            x0,y0,x1,y1 = rgba.getbbox()
            assert box[0] < x0 < x1 < box[2] and box[1] < y0 < y1 < box[3]
            rgba.crop(box).resize((2340,1500),Image.Resampling.LANCZOS).save(HERE/"figma"/path.name)
    background = "#fcf8f0"
    canvas = Image.new("RGBA", (1840,840), background)
    labels = ImageDraw.Draw(canvas)
    labels.text((300,57), "POSE A / BLENDER", anchor="mm", fill="#32251c", font_size=26)
    labels.text((1220,57), "FIGMA COLOR REFERENCE", anchor="mm", fill="#32251c", font_size=26)
    source = Image.open(fruit).convert("RGBA")
    sample = source.crop(source.getbbox())
    sample.thumbnail((520,530), Image.Resampling.LANCZOS)
    canvas.alpha_composite(sample,(300-sample.width//2,120))
    with Image.open(HERE/"reference.png") as original:
        reference = original.convert("RGBA")
        reference.thumbnail((1140,596), Image.Resampling.LANCZOS)
        canvas.alpha_composite(reference,(665,100))
    for i, (name, value) in enumerate((
        ("Lit peel","#FBA43F"), ("Mid peel","#E9761D"), ("Shadow peel","#C75009"),
        ("Lit leaf","#AAAC77"), ("Mid leaf","#949762"), ("Shadow leaf","#858854"),
    )):
        x=60+i*295
        labels.rounded_rectangle((x,753,x+43,796),radius=7,fill=value)
        labels.text((x+58,775), f"{name}  {value}", anchor="lm", fill="#32251c", font_size=19)
    canvas.convert("RGB").save(HERE/"tangerine-a-compare.png", optimize=True)


if __name__ == "__main__":
    import sys

    if len(sys.argv) == 3:
        grade_peel(Path(sys.argv[1]), Path(sys.argv[2]))
    else:
        (HERE/"figma").mkdir()
        fruit = HERE/"tangerine-a.png"
        shadow = HERE/"shadow-clean"/"tangerine-a-shadow.png"
        shadow.parent.mkdir()
        grade_peel(HERE/"tangerine-a-ungraded.png", fruit)
        shadow_only(HERE/"tangerine-a-shadow.png", shadow)
        preview(fruit, shadow)

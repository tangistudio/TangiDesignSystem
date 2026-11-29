import filecmp
from pathlib import Path
import shutil
import sys
import tempfile

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "bowls-r3"))
from export_bowls import decode, encode, grade_peel, png_header, smoothstep

DEST = Path.home() / "Desktop/Tangi illustrations/Pastel elements 4K/Open source box"
SIZE = (6000, 5250)
CREAM, ESPRESSO = "#FFFBF5", "#1B0A01"
FONT = Path("/System/Library/Fonts/Supplemental")
NAMES = ("box.png", "box-shadow.png", "box-checks.png", "box-closeup.png")


def rgba(path):
    with Image.open(path) as image:
        return image.convert("RGBA")


def inside(box, size):
    if not box or not (0 < box[0] < box[2] < size[0] and 0 < box[1] < box[3] < size[1]):
        raise ValueError(f"Empty or clipped alpha bounds: {box}")


def beauty(prefix, directory):
    original = HERE / f"{prefix}-ungraded.png"
    w, h, depth, color = png_header(original)
    if (depth, color) != (16, 6):
        raise ValueError(f"Expected RGBA16: {original}")
    with tempfile.TemporaryDirectory(dir=HERE) as scratch:
        grade = Path(scratch) / "grade.png"
        grade_peel(original, grade)
        graded = decode(grade, w, h)
    pixels = decode(original, w, h).copy()
    coverage = decode(HERE / f"{prefix}-peel-mask.exr", w, h, layer="Peel")
    if not 0 < np.count_nonzero(coverage[:, :, 0] > 60000) < w * h // 3:
        raise ValueError("Unexpected peel coverage")
    for start in range(0, h, 128):
        s = slice(start, start + 128)
        original = pixels[s, :, :3]
        weight = np.clip(coverage[s, :, :1].astype(np.float32) / np.maximum(pixels[s, :, 3:], 1), 0, 1)
        original[:] = np.rint(original + weight * (graded[s, :, :3].astype(np.float32) - original))
    encode(pixels, directory / NAMES[0])
    return pixels


def shadow(prefix, directory, dims):
    w, h = dims
    catcher = HERE / f"{prefix}-catcher.png"
    if png_header(catcher) != (w, h, 16, 6):
        raise ValueError(f"Unmatched caster dimensions in {catcher}")
    opacity = decode(catcher, w, h)[:, :, 3].astype(np.float32) / 65535
    x = np.linspace(0, 1, w, dtype=np.float32)
    y = np.linspace(0, 1, h, dtype=np.float32)
    opacity *= smoothstep((opacity-.036)/.084)
    opacity *= smoothstep((x-.138)/.238) * smoothstep((.994-x)/.065)
    opacity *= (smoothstep((y-.462)/.100)*smoothstep((.990-y)/.055))[:, None]
    pixels = np.zeros((h,w,4), dtype=np.uint16)
    pixels[:, :, 3] = np.rint(opacity*65535)
    encode(pixels, directory / NAMES[1])


def checks(directory):
    art, shade = (rgba(directory / name) for name in NAMES[:2])
    a = art.getchannel("A")
    b = a.point(lambda v: 255 if v >= 128 else 0).getbbox()
    sb = shade.getchannel("A").getbbox()
    inside(b, art.size)
    inside(sb, art.size)
    if a.getextrema() != (0,255) or shade.getextrema()[:3] != ((0,0),)*3:
        raise ValueError("Beauty or catcher alpha/colour invalid")
    comp = shade.copy()
    comp.alpha_composite(art)
    # Offset the shadow/box composite so each panel measures exactly the box width.
    x0,y0,x1,y1 = comp.getbbox()
    native = comp.crop((x0,y0,x1,y1))
    delta = (b[0]-x0)+(b[2]-x0)
    row_width = 1556
    board = Image.new("RGB",(row_width*2,1854),CREAM)
    d = ImageDraw.Draw(board)
    d.rectangle((row_width,0,row_width*2,1854),fill=ESPRESSO)

    def words(x,y,txt,sz,fg,bold=False):
        face = FONT / ("Arial Bold.ttf" if bold else "Arial.ttf")
        d.text((x,y),txt,fill=fg,font=ImageFont.truetype(str(face),sz),anchor="lt")

    for i, (name,fg) in enumerate((("Cream",ESPRESSO),("Espresso",CREAM))):
        base = i * row_width
        words(base+50,48,"TANGI VOICE  /  OPEN SOURCE BOX",21,fg,True)
        words(base+50,85,f"{name}  ·  1200 px",41,fg,True)
        d.line((base+50,148,base+row_width-50,148),fill=fg,width=1)
        for width,cx,top in ((1200,row_width/2+54,180),(300,535,1478),(96,1125,1478)):
            k = width / (b[2]-b[0])
            sample = native.resize((round(native.width*k),round(native.height*k)),Image.Resampling.LANCZOS)
            if width != 1200:
                words(base+cx-width/2,1426,f"{width} px",25,fg,True)
            left = base + round(cx-delta*k/2)
            assert base <= left and left+sample.width <= base+row_width, (width,left,sample.size)
            assert top+sample.height <= board.height
            board.paste(sample,(left,top),sample)
    board.save(directory / NAMES[2],optimize=True)
    print("Artwork alpha:",b,"shadow alpha:",sb,flush=True)
    ink = Image.new("RGBA",(292,140), CREAM)
    small = art.crop(b)
    small = small.resize((96,round(small.height*96/small.width)),Image.Resampling.LANCZOS)
    dark = Image.new("RGBA",(146,140),ESPRESSO)
    ink.alpha_composite(dark,(146,0))
    ink.alpha_composite(small,(25,15))
    ink.alpha_composite(small,(171,15))
    ink.convert("RGB").save(directory / "96px.jpg",quality=96)
    return b


def deliver(pixels, directory):
    w,h = SIZE
    for name in NAMES[:2]:
        assert png_header(directory / name) == (w,h,16,6)
    # 1:1 crop of the folded edge, torn tape and OSS heart.
    closeup = pixels[970:3500, 1765:3465]
    encode(closeup, directory / NAMES[3])
    proxies = HERE / "figma"
    proxies.mkdir(exist_ok=True)
    for name,limit in zip(NAMES,(2320,2320,2090,1460),strict=True):
        art = rgba(directory / name)
        art.thumbnail((limit,limit),Image.Resampling.LANCZOS)
        art.save(proxies / name,optimize=True)
        if (proxies/name).stat().st_size >= 10_000_000:
            raise ValueError(f"Figma upload is too large: {name}")
    for name in NAMES:
        src, dest = directory/name, DEST/name
        if dest.exists() and not filecmp.cmp(src,dest,shallow=False):
            raise FileExistsError(f"Would overwrite a different file: {dest}")
    for name in NAMES:
        src, dest = directory/name, DEST/name
        if not dest.exists():
            with dest.open("xb") as target, src.open("rb") as source:
                shutil.copyfileobj(source,target)
        assert filecmp.cmp(src,dest,shallow=False)
    print("Saved Finder files and Figma previews",flush=True)


def main():
    prefix = "proof" if "--proof" in sys.argv else "native"
    directory = HERE / prefix
    directory.mkdir(exist_ok=True)
    pixels = beauty(prefix,directory)
    shadow(prefix,directory,pixels.shape[1::-1])
    checks(directory)
    if prefix == "native":
        deliver(pixels,directory)


if __name__ == "__main__":
    main()

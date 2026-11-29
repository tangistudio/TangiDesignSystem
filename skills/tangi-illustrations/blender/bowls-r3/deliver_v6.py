import filecmp
from pathlib import Path
import shutil
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFont

import export_bowls as exporter


RUN = Path(__file__).parent / "check-v6"
DESK = Path.home() / "Desktop/Tangi illustrations/Pastel elements 4K"
NAME = "bowl-check-v6"
PAPER = "#FAF6EF"
INK = "#30241B"
MUTED = "#715C49"
FONT = "/System/Library/Fonts/Supplemental/Arial.ttf"
BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"


def load(path):
    with Image.open(path) as source:
        return source.convert("RGBA")


def bounds(image):
    return image.getchannel("A").point(lambda x: 255 if x >= 128 else 0).getbbox()


def fitted(img, w, h):
    img.thumbnail((w, h), Image.Resampling.LANCZOS)
    return img


def comparison(art, dst):
    originals = [load(DESK / name) for name in (
        "bowl-check-v5.png", "bowl-check-v5-cream.png", "laptop-v2.png")]
    v5, edit, laptop = originals
    print("Visible bounds:", *(bounds(img) for img in (v5, edit, art, laptop)), flush=True)
    assert max(abs(a-b) for a,b in zip(bounds(v5), bounds(art), strict=True)) <= 2
    assert bounds(art) not in (None, (0,0,6000,5250))

    mask = Image.open(DESK / "bowl-check-v5-lines.png")
    lit, mid, shade = ((4000, 3000), (3120, 4080), (3250, 4500))
    for (x,y), label, target in zip((lit,mid,shade), ("Light","Midtone","Shade"),
                                    [(239,229,210),(230,217,194),(216,200,174)], strict=True):
        area = (x-42,y-42,x+42,y+42)
        clear = np.asarray(mask.crop(area))[:, :, 0] < 5
        samples = [np.rint(np.median(np.asarray(img.crop(area))[clear, :3], axis=0)).astype(int)
                   for img in (v5,edit,art)]
        print(label, "V5 / cream edit / V6:", *(list(x) for x in samples), flush=True)
        assert np.max(np.abs(samples[-1] - target)) <= 8, samples[-1]
    for a in ((1100,4540,1560,4730), (1228,2340,1242,3350)):
        print("Laptop cream:", np.median(np.asarray(laptop.crop(a))[:, :, :3], axis=(0,1)), flush=True)
    # Neutralize only the laptop's chroma key in the comparison. The master isn't changed.
    ImageDraw.Draw(laptop).rectangle((1368,1908,4631,3947), fill="#49403A")

    sheet = Image.new("RGBA",(2800,1400),PAPER)
    draw = ImageDraw.Draw(sheet)

    def label(x,y,text,size,face=FONT,color=INK):
        draw.text((x,y),text,fill=color,font=ImageFont.truetype(face,size),anchor="lt")

    label(44,40,"TANGI VOICE  /  MATERIAL STUDY 06",25,BOLD,MUTED)
    label(44,90,"Warm cream glaze",66,BOLD)
    label(45,180,"Same bowl, fruit and lighting. Original check mask mixed at 80% in the V6 glaze shader.",30,color=MUTED)
    for i, (img, title, caption) in enumerate((
        (v5,"Bowl V5","Original render"),
        (edit,"Cream edit","Supplied color reference"),
        (art,"Bowl V6","Final Blender render"),
        (laptop,"Laptop V2","Warm cream stoneware"),
    )):
        x = 44 + 687*i
        draw.rounded_rectangle((x,255,x+651,1270), radius=26,
                               fill=("#F5EBDD" if i==2 else "#F7F1E8"),
                               outline=("#D7BFA6" if i==2 else "#E7DBCB"),width=2)
        label(x+30,285,title,39,BOLD)
        label(x+30,347,caption,25,color=MUTED)
        cropped = fitted(img.crop(bounds(img)), 592, 570)
        sheet.alpha_composite(cropped,(x+(651-cropped.width)//2,935-cropped.height))
        detail = img.crop((2410,2750,4190,3450) if i<3 else (1070,4470,2850,5170))
        detail = fitted(detail,590,225)
        sheet.alpha_composite(detail,(x+(651-detail.width)//2,992))
    label(45,1312,"The laptop screen is shown neutral here so the green placeholder doesn't skew the cream comparison.",
          25,color=MUTED)
    sheet.convert("RGB").save(dst,optimize=True)


def main():
    exporter.HERE, exporter.OUT = RUN, RUN/"masters"
    exporter.OUT.mkdir(exist_ok=True)
    out = exporter.OUT
    if not (out/f"{NAME}.png").exists():
        exporter.beauty(NAME)
    filenames = [f"{NAME}{suffix}.png" for suffix in ("", "-shadow", "-compare")]
    beauty, shadow, compare = (out/name for name in filenames)
    shutil.copyfile(DESK/"bowl-check-v5-shadow.png", shadow)
    assert all(exporter.png_header(f) == (6000,5250,16,6) for f in (beauty,shadow))
    art = load(beauty)
    comparison(art,compare)
    figma = RUN/"figma"
    figma.mkdir(exist_ok=True)
    for img, filename in ((art,filenames[0]),(load(shadow),filenames[1])):
        img.resize((2704,2366),Image.Resampling.LANCZOS).save(figma/filename,optimize=True)
    assert all((figma/name).stat().st_size < 10_000_000 for name in filenames[:2])
    assert compare.stat().st_size < 10_000_000
    for name in filenames:
        src, dst = out/name, DESK/name
        if dst.exists() and not filecmp.cmp(src,dst,shallow=False):
            raise FileExistsError(f"Will not overwrite {dst}")
    for name in filenames:
        src, dst = out/name, DESK/name
        if not dst.exists():
            shutil.copyfile(src,dst)
        assert filecmp.cmp(src,dst,shallow=False)
    subprocess.run(["open","-R",str(DESK/filenames[0])],check=True)


if __name__ == "__main__":
    main()

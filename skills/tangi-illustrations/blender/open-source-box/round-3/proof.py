import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
DESKTOP = Path.home() / "Desktop/Tangi illustrations/Pastel elements 4K/Open source box"
STICKERS = DESKTOP / "stickers"
NAMES = ("oss-heart","star","code-tag","tangerine")
OVERSCAN = 1.275
FONT = Path("/System/Library/Fonts/Supplemental")


def contour(mask):
    a = np.pad(np.asarray(mask) >= 153, 1)
    s = a[1:-1,1:-1]
    edges = {}
    for nearby,start,end in (
        (a[:-2,1:-1],(0,0),(1,0)),(a[1:-1,2:],(1,0),(1,1)),
        (a[2:,1:-1],(1,1),(0,1)),(a[1:-1,:-2],(0,1),(0,0)),
    ):
        for y,x in zip(*np.nonzero(s & ~nearby),strict=True):
            edges.setdefault((int(x)+start[0],int(y)+start[1]),[]).append(
                (int(x)+end[0],int(y)+end[1]))
    loops = []
    while edges:
        start = p = next(iter(edges))
        loop = []
        while p in edges:
            loop.append(p)
            dest = edges[p].pop()
            if not edges[p]:
                del edges[p]
            p = dest
            if p == start:
                loops.append(loop)
                break
    p = np.asarray(max(loops,key=len),dtype=float)
    p = sum(np.roll(p,i,axis=0) for i in range(-2,3))/5
    return (p[::4]/(mask.width,mask.height)).tolist()


def trace():
    shapes = {}
    for name in NAMES:
        path = STICKERS/f"sticker-{name}.png"
        with Image.open(path) as art:
            assert art.mode == "RGBA", path
            mask = art.getchannel("A")
            bounds = mask.point(lambda v: 255 if v >= 153 else 0).getbbox()
            mask.thumbnail((480,480),Image.Resampling.LANCZOS)
            shapes[name] = {"bounds":[v/art.size[i%2] for i,v in enumerate(bounds)],
                            "uv":contour(mask)}
    (HERE/"sticker-contours.json").write_text(json.dumps(shapes))


def export():
    sys.path.insert(0,str(HERE.parent))
    import export_box as base
    base.HERE = HERE
    stage = HERE/"staging"
    stage.mkdir(exist_ok=True)
    base.beauty("preview",stage)
    with Image.open(stage/"box.png") as im:
        preview = im.convert("RGBA")
    assert preview.size == (1200,1200)
    x0,y0,x1,y1 = preview.getchannel("A").getbbox()
    assert 0 < x0 < x1 < 1200 and 0 < y0 < y1 < 1200
    preview.save(HERE/"box-v3-preview.png")
    target = Image.open(DESKTOP/"box-target.png").convert("RGB")
    backdrop = target.getpixel((0,0))
    flat = Image.new("RGBA",preview.size,backdrop)
    flat.alpha_composite(preview)
    w, y = 566,84
    panel = Image.new("RGB",(w,w),backdrop)
    reference = round(w/OVERSCAN)
    xy = ((w-reference)//2,)*2
    panel.paste(target.resize((reference,reference),Image.Resampling.LANCZOS),xy)
    sheet = Image.new("RGB",(1200,671),"#fffdf8")
    d = ImageDraw.Draw(sheet)
    heading = ImageFont.truetype(str(FONT/"Arial Bold.ttf"),21)
    small = ImageFont.truetype(str(FONT/"Arial.ttf"),14)
    for x,label,desc in ((22,"TARGET","box-target.png"),(612,"ROUND 3  /  CYCLES PREVIEW",
                         "Full-length flaps · supplied vinyl artwork")):
        d.text((x,25),label,fill="#362719",font=heading)
        d.text((x,56),desc,fill="#6c5b4b",font=small)
    sheet.paste(panel,(22,y))
    sheet.paste(flat.convert("RGB").resize((w,w),Image.Resampling.LANCZOS),(612,y))
    sheet.save(HERE/"box-v3-comparison.png",optimize=True)
    with Image.open(HERE/"detail-ungraded.png") as im:
        detail = im.convert("RGBA")
    detail_bg = Image.new("RGBA",detail.size,backdrop)
    detail_bg.alpha_composite(detail)
    detail_bg.convert("RGB").save(HERE/"box-v3-detail.png",optimize=True)


if __name__ == "__main__":
    trace() if "--trace" in sys.argv else export()

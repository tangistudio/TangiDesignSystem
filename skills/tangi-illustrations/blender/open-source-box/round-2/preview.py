from pathlib import Path
from random import Random
import json
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
DEST = Path.home() / "Desktop/Tangi illustrations/Pastel elements 4K/Open source box"
FONT = Path("/System/Library/Fonts/Supplemental")
sys.path.insert(0,str(HERE.parent))
import make_stickers as base
import export_box as export


def stickers():
    palettes = {
        "heart": ("#fdfff6","#af330b","#ffd7a4"),
        "star": ("#fffaf4","#ee4d08","#fff0d2"),
        "code": ("#fffdf5","#bd3710","#ffe2b6"),
        "smile": ("#fffdf6","#ce3803","#ff8608"),
    }
    for name,outline in base.OUTLINES.items():
        white,ink,fill = palettes[name]
        size = 1200
        img = Image.new("RGB",(size,size),white)
        d = ImageDraw.Draw(img)
        p = lambda points: [(round(x*size),round(y*size)) for x,y in points]

        def ellipse(x,y,sx,sy,color):
            d.ellipse((*p([(x-sx,y-sy)])[0],*p([(x+sx,y+sy)])[0]),fill=color)

        def inset(r,color):
            d.polygon(p([(.5+(x-.5)*r,.54+(y-.54)*r) for x,y in outline]),fill=color)

        def line(points,color,width):
            coords = p(points)
            r = round(width*size)
            d.line(coords,fill=color,width=r,joint="curve")
            for x,y in coords:
                d.ellipse((x-r/2,y-r/2,x+r/2,y+r/2),fill=color)

        if name == "heart":
            inset(.944,ink)
            inset(.776,fill)
            face = ImageFont.truetype(str(FONT/"Arial Rounded Bold.ttf"),354)
            d.text((.5*size,.486*size),"OSS",font=face,anchor="mm",fill=ink,stroke_width=5)
        elif name == "star":
            inset(.976,ink)
            inset(.667,fill)
        elif name == "code":
            inset(.905,ink)
            inset(.743,fill)
            line([(.368,.356),(.245,.496),(.364,.644)],ink,.078)
            line([(.543,.302),(.452,.705)],ink,.074)
            line([(.634,.356),(.756,.496),(.64,.643)],ink,.078)
        else:
            ellipse(.496,.619,.403,.351,ink)
            ellipse(.496,.619,.355,.312,fill)
            rng = Random(413)
            for _ in range(140):
                x,y = rng.uniform(.17,.82),rng.uniform(.34,.90)
                if ((x-.496)/.331)**2+((y-.619)/.295)**2 < .94:
                    r = rng.uniform(.002,.018)
                    ellipse(x,y,r,r*rng.uniform(.7,1.15),rng.choice(("#f68817","#ffa52b","#f47e13")))
            ellipse(.382,.600,.027,.036,ink)
            ellipse(.625,.581,.027,.036,ink)
            line([(.459,.656),(.486,.679),(.52,.679),(.549,.662),(.566,.634)],ink,.033)
            leaf = base.curve((43,35),[
                ((51,19),(68,8),(88,11)),((85,27),(69,40),(52,41)),
                ((47,42),(43,39),(43,35)),
            ])
            d.polygon(p(leaf),fill="#7f8b50")
            line([(.448,.403),(.433,.323),(.461,.259)],"#677744",.048)
            line([(.507,.362),(.639,.253),(.814,.142)],"#98a065",.009)
        img.save(HERE/f"sticker-{name}.png")
    (HERE/"sticker-outlines.json").write_text(json.dumps(base.OUTLINES))


def comparison():
    export.HERE = HERE
    staging = HERE/"staging"
    staging.mkdir(exist_ok=True)
    data = export.beauty("preview",staging)
    preview = Image.open(staging/"box.png").convert("RGBA")
    target = Image.open(DEST/"box-target.png").convert("RGB")
    assert preview.width == preview.height
    assert data.shape[:2] == (preview.height,preview.width)
    assert preview.getchannel("A").getbbox() and preview.getpixel((0,0))[3] == 0
    flat = Image.new("RGBA",preview.size,(*target.getpixel((0,0)),255))
    flat.alpha_composite(preview)
    if preview.width == 1200:
        preview.save(HERE/"box-v2-preview.png")
    w = 568
    sheet = Image.new("RGB",(1200,654),"#fffdf8")
    d = ImageDraw.Draw(sheet)
    title = ImageFont.truetype(str(FONT/"Arial Bold.ttf"),21)
    small = ImageFont.truetype(str(FONT/"Arial.ttf"),14)
    d.text((21,23),"TARGET",fill="#362719",font=title)
    d.text((611,23),"ROUND 2  /  CYCLES PREVIEW",fill="#362719",font=title)
    d.text((21,57),"box-target.png",fill="#6c5b4b",font=small)
    d.text((611,57),"Caramel kraft · flat paper tape · glossy vinyl",fill="#6c5b4b",font=small)
    sheet.paste(target.resize((w,w),Image.Resampling.LANCZOS),(21,77))
    sheet.paste(flat.convert("RGB").resize((w,w),Image.Resampling.LANCZOS),(611,77))
    sheet.save(HERE/"box-v2-comparison.png",optimize=True)
    flat.convert("RGB").save(HERE/"preview-on-cream.jpg",quality=95)


if __name__ == "__main__":
    stickers() if "--stickers" in sys.argv else comparison()

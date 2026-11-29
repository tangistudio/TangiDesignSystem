from pathlib import Path
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
TARGET = Path.home()/"Desktop/Tangi illustrations/Pastel elements 4K/Open source box/box-target-v2.png"
FONT = Path("/System/Library/Fonts/Supplemental")
sys.path.insert(0,str(HERE.parent))
import export_box as base


def composite(path, background):
    with Image.open(path) as im:
        art = im.convert("RGBA")
    flat = Image.new("RGBA",art.size,background)
    flat.alpha_composite(art)
    return flat.convert("RGB")


def main():
    base.HERE = HERE
    staging = HERE/"staging"
    staging.mkdir(exist_ok=True)
    base.beauty("preview",staging)
    with Image.open(staging/"box.png") as im:
        art = im.convert("RGBA")
    assert art.size == (1200,1200)
    x0,y0,x1,y1 = art.getchannel("A").getbbox()
    assert 0 < x0 < x1 < 1200 and 0 < y0 < y1 < 1200
    art.save(HERE/"box-v4-preview.png")
    with Image.open(TARGET) as im:
        target = im.convert("RGB")
    bg = target.getpixel((0,0))
    header = ImageFont.truetype(str(FONT/"Arial Bold.ttf"),21)
    subtitle = ImageFont.truetype(str(FONT/"Arial.ttf"),14)
    sheet = Image.new("RGB",(1200,668),"#fffdf8")
    d = ImageDraw.Draw(sheet)
    for x,label,desc,im in (
        (22,"TARGET","box-target-v2.png",target),
        (612,"ROUND 4  /  CYCLES PREVIEW","Wrapped code tag and lifted vinyl edges",
         composite(HERE/"box-v4-preview.png",bg)),
    ):
        d.text((x,25),label,fill="#362719",font=header)
        d.text((x,54),desc,fill="#6c5b4b",font=subtitle)
        sheet.paste(im.resize((566,566),Image.Resampling.LANCZOS),(x,82))
    sheet.save(HERE/"box-v4-comparison.png",optimize=True)
    details = Image.new("RGB",(1200,730),"#fffdf8")
    d = ImageDraw.Draw(details)
    for x,label,key in ((22,"CODE TAG / CORNER FOLD","corner"),(612,"TANGERINE / LIFTED VINYL EDGE","peel")):
        d.text((x,24),label,fill="#362719",font=header)
        crop = composite(HERE/f"{key}-ungraded.png",bg)
        crop.thumbnail((566,652),Image.Resampling.LANCZOS)
        details.paste(crop,(x+(566-crop.width)//2,59+(652-crop.height)//2))
    details.save(HERE/"box-v4-details.png",optimize=True)


if __name__ == "__main__":
    main()

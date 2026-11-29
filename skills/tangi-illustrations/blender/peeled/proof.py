from pathlib import Path
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
DEST = Path.home()/"Desktop/Tangi illustrations/Pastel elements 4K"
FONT = Path("/System/Library/Fonts/Supplemental")
sys.path.insert(0,str(HERE.parent/"open-source-box"))
import export_box as base


def main():
    base.HERE = HERE
    staging = HERE/"staging"
    staging.mkdir(exist_ok=True)
    base.beauty("preview",staging)
    preview = Image.open(staging/"box.png").convert("RGBA")
    assert preview.size == (1200,1200)
    bounds = preview.getchannel("A").getbbox()
    assert 0<bounds[0]<bounds[2]<1200 and 0<bounds[1]<bounds[3]<1200
    preview.save(HERE/"peeled-preview.png")
    ref = Image.open(DEST/"Peeled tangerine/peeled-reference.png").convert("RGBA")
    ref = ref.crop((111,32,606,770))
    whole = Image.open(DEST/"tangerine-a.png").convert("RGBA")
    background = "#fff8ef"
    canvas = Image.new("RGB",(1200,577),"#fffdfa")
    draw = ImageDraw.Draw(canvas)
    title = ImageFont.truetype(str(FONT/"Arial Bold.ttf"),21)
    small = ImageFont.truetype(str(FONT/"Arial.ttf"),14)
    for i,(label,note,image) in enumerate((
        ("POSE REFERENCE","peeled-reference.png",ref),
        ("PEELED TANGERINE","Blender · Cycles preview",preview.crop(bounds)),
        ("APPROVED ROUND 3","tangerine-a.png",whole.crop(whole.getbbox())),
    )):
        x = 20+396*i
        draw.text((x,25),label,font=title,fill="#362719")
        draw.text((x,54),note,font=small,fill="#6c5b4b")
        panel = Image.new("RGB",(368,484),background)
        image.thumbnail((354,448),Image.Resampling.LANCZOS)
        where = ((368-image.width)//2,(484-image.height)//2)
        panel.paste(image,where,image if image.mode=="RGBA" else None)
        canvas.paste(panel,(x,77))
    canvas.save(HERE/"peeled-comparison.png",optimize=True)


if __name__ == "__main__":
    main()

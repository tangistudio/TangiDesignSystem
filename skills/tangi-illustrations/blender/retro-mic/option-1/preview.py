import filecmp
from pathlib import Path
import shutil

from PIL import Image, ImageDraw, ImageFont


HERE = Path(__file__).resolve().parent
DEST = Path.home() / "Desktop/Tangi illustrations/Pastel elements 4K/mic options"
PAPER, INK, MUTED = "#FCF8F1", "#36271D", "#715C49"
FONT = "/System/Library/Fonts/Supplemental/Arial.ttf"
BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"


def load(name):
    with Image.open(HERE / "proof" / f"{name}.png") as image:
        return image.convert("RGBA")


def crop_art(image):
    return image.crop(image.getchannel("A").point(lambda a: 255 if a >= 128 else 0).getbbox())


def main():
    sheet = Image.new("RGBA", (1200, 1070), PAPER)
    draw = ImageDraw.Draw(sheet)

    def label(xy, text, size, bold=False, color=INK):
        draw.text(xy, text, fill=color, anchor="lt", font=ImageFont.truetype(BOLD if bold else FONT,size))

    label((33,30), "TANGI VOICE  /  MICROPHONE OPTION 01", 15, True, MUTED)
    label((31,59), "Satin gold USB desk mic", 46, True)
    label((34,119), "Symmetric U-yoke, brushed antique gold, and a real woven wire grille.", 21, color=MUTED)
    draw.line((33,156,1167,156), fill="#DDCEBB")

    poses = [load(name) for name in ("upright","tilted")]
    boxes = [crop_art(art).getbbox() for art in poses]
    assert abs(boxes[0][2]-boxes[1][2]) <= 1
    union = poses[0].getbbox()
    assert union[1] < poses[1].getbbox()[1]
    for x, (pose, title) in zip((33,405), zip(poses,("Upright","28° forward tilt"),strict=True),strict=True):
        draw.rounded_rectangle((x,175,x+354,1026),radius=20,fill="#F2E9DD")
        label((x+21,194),title,24,True)
        art = pose.crop(union)
        art.thumbnail((320,775),Image.Resampling.LANCZOS)
        sheet.alpha_composite(art,(x+(354-art.width)//2,1007-art.height))

    for name, title, y in (
        ("detail-mesh","Woven wire close-up",175),
        ("detail-brush","Brushed gold close-up",434),
    ):
        draw.rounded_rectangle((782,y,1167,y+245),radius=18,fill="#F2E9DD")
        label((801,y+16),title,21,True)
        detail = crop_art(load(name))
        detail.thumbnail((354,196),Image.Resampling.LANCZOS)
        sheet.alpha_composite(detail,(782+(385-detail.width)//2,y+45+(196-detail.height)//2))

    draw.rounded_rectangle((782,693,1167,1026),radius=18,fill="#F2E9DD")
    label((801,707),"Website scale · 130 px wide",21,True)
    for image,x in zip(poses,(827,992),strict=True):
        sample = crop_art(image)
        sample = sample.resize((130,round(sample.height*130/sample.width)),Image.Resampling.LANCZOS)
        sheet.alpha_composite(sample,(x,1020-sample.height))

    path = HERE / "option-1-preview.png"
    sheet.convert("RGB").save(path,optimize=True)
    target = DEST / path.name
    if target.exists() and not filecmp.cmp(path,target,shallow=False):
        raise FileExistsError(f"Will not overwrite {target}")
    if not target.exists():
        shutil.copyfile(path,target)
    assert filecmp.cmp(path,target,shallow=False)


if __name__ == "__main__":
    main()

import filecmp
from pathlib import Path
import shutil

from PIL import Image, ImageDraw, ImageFont


HERE = Path(__file__).resolve().parent
DEST = Path.home() / "Desktop/Tangi illustrations/Pastel elements 4K/mic options"
PAPER, INK, MUTED, PANEL = "#FCF8F1", "#36271D", "#715C49", "#F2E9DD"
FONTS = Path("/System/Library/Fonts/Supplemental")


def load(name):
    with Image.open(HERE / "proof" / f"{name}.png") as image:
        return image.convert("RGBA")


def bounds(image):
    return image.getchannel("A").point(lambda a: 255 if a >= 128 else 0).getbbox()


def main():
    sheet = Image.new("RGBA", (1200, 1070), PAPER)
    draw = ImageDraw.Draw(sheet)

    def label(x, y, text, size, bold=False, color=INK):
        face = FONTS / ("Arial Bold.ttf" if bold else "Arial.ttf")
        draw.text((x, y), text, fill=color, anchor="lt", font=ImageFont.truetype(str(face), size))

    label(33, 30, "TANGI VOICE  /  MICROPHONE OPTION 02", 15, True, MUTED)
    label(31, 59, "Vintage broadcast mic", 46, True)
    label(34, 119, "Satin antique gold, deep grille slots, and a symmetric hinged bracket.", 21, color=MUTED)
    draw.line((33, 156, 1167, 156), fill="#DDCEBB")
    poses = [load("upright"), load("tilted")]
    boxes = [bounds(art) for art in poses]
    assert boxes[0][0] == boxes[1][0] and boxes[0][2:] == boxes[1][2:]
    assert boxes[1][1] > boxes[0][1]
    for x, pose, title in zip((33,405), poses, ("Upright","28° on the hinge"), strict=True):
        draw.rounded_rectangle((x,175,x+354,1026), radius=20, fill=PANEL)
        label(x+21,194,title,24,True)
        art = pose.crop(boxes[0])
        art.thumbnail((320,775), Image.Resampling.LANCZOS)
        sheet.alpha_composite(art,(x+(354-art.width)//2,1007-art.height))

    for name, title, y in (
        ("detail-grille","Recessed grille",175),
        ("detail-brush","Brushing on the hinge and rod",413),
    ):
        draw.rounded_rectangle((782,y,1167,y+224),radius=18,fill=PANEL)
        label(801,y+16,title,21,True)
        detail = load(name)
        detail = detail.crop(bounds(detail))
        detail.thumbnail((354,174), Image.Resampling.LANCZOS)
        sheet.alpha_composite(detail,(782+(385-detail.width)//2,y+45+(174-detail.height)//2))

    draw.rounded_rectangle((782,651,1167,1026),radius=18,fill=PANEL)
    label(801,669,"Website scale · 130 px wide",21,True)
    for image, box, x, name in zip(poses,boxes,(827,992),("upright","tilted"),strict=True):
        sample = image.crop(box)
        sample = sample.resize((130,round(sample.height*130/sample.width)),Image.Resampling.LANCZOS)
        assert 1020-sample.height >= 704
        sample.save(HERE/"proof"/f"{name}-130px.png")
        sheet.alpha_composite(sample,(x,1020-sample.height))

    path = HERE / "option-2-preview.png"
    target = DEST / path.name
    if target.exists() and (not path.exists() or not filecmp.cmp(path,target,shallow=False)):
        raise FileExistsError(f"Will not overwrite {target}")
    sheet.convert("RGB").save(path,optimize=True)
    shutil.copyfile(path,target)
    assert filecmp.cmp(path,target,shallow=False)


if __name__ == "__main__":
    main()

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
PAPER = "#FAF6EF"
INK = "#30241B"
MUTED = "#715C49"
FONT = "/System/Library/Fonts/Supplemental/Arial.ttf"
BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"


def load(path):
    with Image.open(path) as file:
        return file.convert("RGBA")


def opaque_bounds(image):
    return image.getchannel("A").point(lambda x: 255 if x >= 127 else 0).getbbox()


def review():
    upright, tilted = (load(HERE/f"proof/mic-{name}.png") for name in ("upright", "tilted"))
    bounds = [opaque_bounds(img) for img in (upright, tilted)]
    x0 = min(box[0] for box in bounds) - 8
    y0 = min(box[1] for box in bounds) - 7
    x1 = max(box[2] for box in bounds) + 8
    y1 = max(box[3] for box in bounds) + 8
    pose_width = round((x1-x0)*600/(y1-y0))
    sheet = Image.new("RGBA", (1200, 1100), PAPER)
    draw = ImageDraw.Draw(sheet)

    def label(xy, text, size, color=INK, bold=False, anchor="lt"):
        draw.text(xy, text, fill=color, anchor=anchor,
                  font=ImageFont.truetype(BOLD if bold else FONT, size))

    label((42,33), "TANGI VOICE  /  MATERIAL STUDY 04", 15, MUTED, True)
    label((42,62), "Satin gold microphone", 44, bold=True)
    label((42,120), "Two-part capsule  /  Pivot on the solid lower body", 21, MUTED)
    draw.line((42,160,1158,160), fill="#E0D3C4", width=1)
    for img, center, title in zip((upright,tilted), (244,639), ("Upright","Tilted 28°"), strict=True):
        label((center,187), title, 22, bold=True, anchor="mt")
        rendered = img.crop((x0,y0,x1,y1)).resize((pose_width,600),Image.Resampling.LANCZOS)
        sheet.alpha_composite(rendered,(center-pose_width//2,220))

    draw.rounded_rectangle((900,173,1158,840), radius=22, fill="#F2E9DC")
    label((1029,195), "Website-size check", 19, bold=True, anchor="mt")
    label((1029,223), "130 px wide", 17, MUTED, anchor="mt")
    for img, top in zip((upright,tilted), (250,577), strict=True):
        crop = img.crop(opaque_bounds(img))
        sample = crop.resize((130, round(crop.height*130/crop.width)), Image.Resampling.LANCZOS)
        sheet.alpha_composite(sample,(964,top))
        tag = "upright" if img is upright else "tilted"
        sample.save(HERE/f"proof/mic-{tag}-130px.png")
        assert sample.width == 130
    draw.line((42,855,1158,855), fill="#E0D3C4", width=1)
    for part, title, left in (("knob","Grille seam, knob and body",42),
                              ("base","Post and base",615)):
        label((left,863), title, 20, bold=True)
        detail = load(HERE/f"proof/mic-brush-{part}.png")
        detail.thumbnail((543,188), Image.Resampling.LANCZOS)
        sheet.alpha_composite(detail,(left+(543-detail.width)//2,894))
    sheet.convert("RGB").save(HERE/"mic-round-4-approval.png",optimize=True)

    # Compare local horizontal brush structure at the actual website width.
    # Use a body patch below the grille and clear of the arm in both versions.
    def roughness(img):
        left, top, right, bottom = opaque_bounds(img)
        scale = 130/(right-left)
        small = img.resize((round(img.width*scale),round(img.height*scale)), Image.Resampling.LANCZOS)
        luma = np.asarray(small.convert("L"),dtype=float)
        x_a,x_b = (round(v*scale) for v in (838,861))
        y_a,y_b = (round(v*scale) for v in (692,775))
        patch = luma[y_a:y_b,x_a:x_b]
        # A second derivative filters gradients from the broad light reflection.
        return np.sqrt(np.mean(np.diff(patch,axis=0,n=2)**2))

    r3 = load(HERE.parent/"round-3/proof/mic-upright.png")
    print(f"130 px upright body directional variation: R3 {roughness(r3):.2f}, R4 {roughness(upright):.2f}")


if __name__ == "__main__":
    review()

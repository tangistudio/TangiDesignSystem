import json
import math
from pathlib import Path
import sys

import numpy as np
from PIL import Image, ImageDraw


HERE = Path(__file__).resolve().parent
BLUEPRINT = Path.home() / "Desktop/Tangi illustrations/Pastel elements 4K/mic-blueprint.png"
POSES = ("upright", "tilted")
PAPER = "#FFFAF1"
INK = "#433227"
X0, Y0 = 452, 1879
WORLD_SCALE = .596 / 358
VIEW_SCALE = 6000 / 4.096851825714111
PITCH = math.radians(12.5)
REGISTRATION = (
    3000 + (.24+.0003519654)*VIEW_SCALE,
    2625 + (-9.4729557*math.sin(PITCH)+3.4725227*math.cos(PITCH))*VIEW_SCALE,
)


def register():
    with Image.open(BLUEPRINT) as img:
        blueprint = img.convert("RGB").resize((1812,2000),Image.Resampling.BICUBIC)
    step = 4/(WORLD_SCALE*VIEW_SCALE)
    for pose, shift, bounds in zip(POSES,(0,914.5),((40,98,863,1976),(940,98,1780,1976)),strict=True):
        x0,y0,x1,y1 = bounds
        # One scale and registration for both poses; the right reference is
        # just the same illustration shifted horizontally on the blueprint.
        mapped = blueprint.crop(bounds).transform(
            (1500,1312), Image.Transform.AFFINE,
            (step,0,X0+shift-x0-REGISTRATION[0]/4*step,
             0,step,Y0-y0-REGISTRATION[1]/4*step),
            Image.Resampling.BICUBIC,fillcolor="#F8F6F2")
        mapped.save(HERE/f"camera-{pose}.png",optimize=True)


def overlay(pose, crop):
    with Image.open(HERE/f"camera-{pose}.png") as file:
        ref = file.convert("RGBA")
    with Image.open(HERE/f"proof/mic-{pose}.png") as file:
        art = file.convert("RGBA")
    pixels = np.asarray(ref).astype(np.int16)
    red, green, blue, _ = pixels.transpose(2,0,1)
    mask = ((red-blue > 24) & (red-green > 4)) | ((red<116)&(red-blue>12))
    silhouette = np.asarray(art.getchannel("A")) >= 128
    intersection, union = (mask & silhouette).sum(), (mask | silhouette).sum()
    print(pose, f"blueprint silhouette overlap: {intersection/union:.1%}")
    art.putalpha(art.getchannel("A").point(lambda x: round(x*.5)))
    ref.alpha_composite(art)
    return ref.crop(crop)


def put(sheet, image, box):
    x,y,w,h = box
    image.thumbnail((w,h),Image.Resampling.LANCZOS)
    sheet.alpha_composite(image,(x+(w-image.width)//2,y+(h-image.height)//2))


def review():
    meta = json.loads((HERE/"proof/mic-pivot.json").read_text())
    assert max(abs(a-b) for a,b in zip(meta["blueprint_origin_px"], REGISTRATION)) < .01
    sheet = Image.new("RGBA",(1200,1100),PAPER)
    text = ImageDraw.Draw(sheet)
    text.text((30,22),"Retro microphone / Round 3",fill=INK,font_size=34)
    text.text((31,68),"Blender render at 50% over the supplied blueprint",fill=INK,font_size=19)
    crop = (535,60,1125,1220)
    for i,pose in enumerate(POSES):
        x = i*590+6
        text.text((x+295,114),("Upright","Tilted 28°")[i],
                  fill=INK,font_size=24,anchor="mt")
        put(sheet,overlay(pose,crop),(x,150,590,700))
    text.text((30,865),"Brushing close-up / unblended Cycles render",fill=INK,font_size=23)
    with Image.open(HERE/"proof/mic-brush-arm.png") as img:
        arm = img.convert("RGBA")
    with Image.open(HERE/"proof/mic-brush-base.png") as img:
        base = img.convert("RGBA")
    put(sheet,arm.crop(arm.getbbox()),(27,903,555,171))
    put(sheet,base.crop(base.getbbox()),(617,903,555,171))
    sheet.convert("RGB").save(HERE/"mic-round-3-approval.png",optimize=True)


if __name__ == "__main__":
    {"register":register,"review":review}[sys.argv[1]]()

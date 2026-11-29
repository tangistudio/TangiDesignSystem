import math
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
TARGET = Path.home() / "Desktop/Tangi illustrations/Pastel elements 4K/mic-target.png"
X0, Y0 = 508.5, 1383
SCALE = .596 / 246
PIVOT = (418, 641)
TOP, RING, BOTTOM = 86, 578, 958
PITCH = math.radians(12.5)
PX = 6000 / 4.096851825714111
ORIGIN = (3000+(.24+.0003519654)*PX,
          2625+((-9.4729557+.68)*math.sin(PITCH)+3.4725227*math.cos(PITCH))*PX)
STEP = 4/(SCALE*PX)


def register():
    import numpy as np
    from PIL import Image, ImageDraw

    source = Image.open(TARGET).convert("RGB")
    xy = np.asarray(source).copy()
    gold = (xy[:,:,0].astype(int)-xy[:,:,2]) > 12
    threshold = Image.fromarray((gold*255).astype("uint8"))
    bg = "#ECEBEA"

    def layer(color, mask):
        image = color.convert("RGBA")
        image.putalpha(mask)
        return image

    # Keep the stand in place; only rebuild its occluded part and relocate its knob.
    stand = Image.new("L", source.size)
    draw = ImageDraw.Draw(stand)
    draw.rectangle((0,977,1024,1535), fill=255)
    draw.polygon(((382,641),(457,641),(457,945),(468,977),
                  (385,977),(382,942)), fill=255)
    draw.polygon(((517,900),(591,900),(591,984),(517,1000)),fill=255)
    visible = np.minimum(np.asarray(stand), np.asarray(threshold))
    stand = layer(source,Image.fromarray(visible))
    hidden = ImageDraw.Draw(stand)
    hidden.polygon(((517,919),(529,911),(580,911),(591,921),(591,930),(517,958)),fill="#C2A370")
    front = stand.copy()
    ImageDraw.Draw(front).rectangle((509,898,595,976),fill=(0,0,0,0))
    knob = Image.new("L", source.size)
    ImageDraw.Draw(knob).ellipse((359,457,480,573),fill=255)
    front.alpha_composite(layer(source,knob).crop((359,457,481,574)),(359,583))

    head = Image.new("L",source.size)
    h = ImageDraw.Draw(head)
    h.ellipse((385,86,632,332),fill=255)
    h.rectangle((385,208,632,844),fill=255)
    h.ellipse((385,730,632,958),fill=255)
    xy[458:958, :482] = xy[458:958, 1017:535:-1]
    head = layer(Image.fromarray(xy),head)
    tilted = Image.new("RGBA",source.size,bg)
    tilted.alpha_composite(stand)
    tilted.alpha_composite(head.rotate(-28,Image.Resampling.BICUBIC,center=PIVOT))
    tilted.alpha_composite(front)

    for name, image in (("upright",source), ("tilted",tilted.convert("RGB"))):
        canvas = image.transform(
            (1500,1312),Image.Transform.AFFINE,
            (STEP,0,X0-ORIGIN[0]*STEP/4,0,STEP,Y0-ORIGIN[1]*STEP/4),
            Image.Resampling.BICUBIC,fillcolor=bg)
        canvas.save(HERE/f"target-{name}.png",optimize=True)


def review():
    import numpy as np
    from PIL import Image, ImageDraw, ImageFont

    paper, ink, muted = "#FAF6EF", "#33251B", "#715C49"
    font = "/System/Library/Fonts/Supplemental/Arial.ttf"
    bold = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
    target = Image.open(HERE/"target-upright.png").convert("RGBA")
    upright = Image.open(HERE/"proof/mic-upright.png").convert("RGBA")
    tilted = Image.open(HERE/"proof/mic-tilted.png").convert("RGBA")
    raw = np.asarray(target).astype(np.int16)
    target_silhouette = raw[:,:,0]-raw[:,:,2] > 12
    rendered = np.asarray(upright.getchannel("A")) >= 128
    iou = np.count_nonzero(rendered & target_silhouette)/np.count_nonzero(rendered | target_silhouette)
    print(f"Upright overall silhouette overlap (including the deliberately lowered knob): {iou:.1%}")
    gap_x = round(ORIGIN[0]/4 + (494-X0)/STEP)
    gap_y = round(ORIGIN[1]/4 + (967-Y0)/STEP)
    gap = np.asarray(upright.getchannel("A"))[gap_y-3:gap_y+3,gap_x-8:gap_x+8]
    assert not gap.any(), "The U no longer has the intended see-through opening."

    sheet = Image.new("RGBA",(1200,880),paper)
    draw = ImageDraw.Draw(sheet)

    def label(x,y,text,size,face=font,color=ink,anchor="lt"):
        draw.text((x,y),text,fill=color,font=ImageFont.truetype(face,size),anchor=anchor)

    label(30,26,"TANGI VOICE  /  SHAPE STUDY 05",15,bold,muted)
    label(30,52,"Microphone · long U-yoke",41,bold)
    label(31,107,"50% overlays at the same scale. The tilted guide is built from the upright target.",18,color=muted)
    draw.line((30,144,1170,144),fill="#E1D2C0")
    crop = (558,28,1144,1275)
    views = (
        ("Upright", "50% over original target", upright, target),
        ("Upright", "Blender render", upright, None),
        ("Tilted 28°", "50% over derived guide", tilted,
         Image.open(HERE/"target-tilted.png").convert("RGBA")),
        ("Tilted 28°", "Blender render", tilted, None),
    )
    for i, (title, subtitle, image, ref) in enumerate(views):
        x = 25+i*292
        label(x+137,166,title,22,bold,anchor="mt")
        label(x+137,195,subtitle,16,color=muted,anchor="mt")
        render = image.crop(crop)
        if ref is not None:
            frame = ref.crop(crop)
            render.putalpha(render.getchannel("A").point(lambda a: a//2))
            frame.alpha_composite(render)
        else:
            frame = Image.new("RGBA",render.size,"#F3EADE")
            frame.alpha_composite(render)
        frame.thumbnail((274,621),Image.Resampling.LANCZOS)
        sheet.alpha_composite(frame,(x,225))
    label(30,840,"The upright overlay shows both knob positions: the reference position and the lower mount on the solid body.",16,color=muted)
    sheet.convert("RGB").save(HERE/"mic-round-5-approval.png",optimize=True)


if __name__ == "__main__":
    {"register":register,"review":review}[sys.argv[1]]()

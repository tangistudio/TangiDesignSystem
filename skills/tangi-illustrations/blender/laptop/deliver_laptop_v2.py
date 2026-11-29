import filecmp
import json
import shutil
import sys

import numpy as np
from PIL import Image, ImageFilter

from deliver_laptop import DESKTOP, GREEN, HERE, SCREEN, SIZE, decode, png_header, rows_png

sys.path.insert(0,str(HERE.parent/"room"))
from deliver_wall import install


NAME = "laptop-v2"
DETAIL = (1130,4210,1460,675)
DARK_SCREEN = (39,34,29,255)


def export(source, destination):
    w,h,depth,color = png_header(source/"beauty.png")
    assert (depth,color) == (16,6)
    raw = decode(source/"beauty.png",w,h,"rgba64le",4)
    charcoal = decode(source/"coverage.exr",w,h,"rgb48le",3,("-layer","Coverage"))
    l,t,r,b = (round(edge*w/SIZE[0]) for edge in SCREEN)
    # Map the AgX-lit body to bowl cream without crushing the rendered texture.
    rgb_points = (
        ((0,105,159,175,188,195,205,225,255),(0,164,197,209,221,230,239,247,252)),
        ((0,83,145,159,173,180,194,214,255),(0,146,184,194,206,215,229,240,247)),
        ((0,70,128,142,157,163,182,206,255),(0,129,157,168,181,190,210,226,240)),
    )
    lut = np.array([np.interp(np.arange(65536)/257,x,np.array(y)*257) for x,y in rgb_points])
    charcoal_offset = np.asarray((-22,-7,5))*257

    def scanlines():
        for y in range(h):
            row = raw[y].copy()
            char = np.clip(charcoal[y,:,0]/np.maximum(row[:,3],1),0,1)[:,None]
            cream = lut[np.arange(3)[None,:],row[:,:3]]
            dark = row[:,:3] + charcoal_offset
            row[:,:3] = np.where(row[:,3,None]>0,
                                 np.rint(np.clip(cream*(1-char)+dark*char,0,65535)),0)
            if t <= y < b:
                assert (row[l+2:r-2,3] == 65535).all()
                row[l:r] = GREEN
            yield row

    rows_png(destination,w,h,scanlines())


def web_view(image):
    im = image.copy()
    box = im.getbbox()
    w,h = im.size
    screen = tuple(round(v*w/SIZE[0]) for v in SCREEN)
    im.paste(DARK_SCREEN,screen)
    im = im.crop(box)
    im = im.resize((420,round(im.height*420/im.width)),Image.Resampling.LANCZOS)
    return im


def inspect(image, folder, proof):
    art = web_view(image)
    previous = web_view(Image.open(DESKTOP/"laptop.png").convert("RGBA"))
    a = np.asarray(image)
    w = image.width
    def sample(box):
        x,y,r,b = (round(v*w/SIZE[0]) for v in box)
        return np.median(a[y:b,x:r,:3],axis=(0,1))
    light = sample((1100,4540,1560,4730))
    shade = sample((1228,2340,1242,3350))
    bezel = sample((1305,2140,1349,3600))
    print("Bowl tones — light:",light,"shade:",shade,"charcoal:",bezel,flush=True)
    assert np.abs(light-(240,230,211)).max() <= 8, light
    assert np.abs(shade-(220,205,180)).max() <= 7, shade
    assert bezel[0]>bezel[1]>bezel[2] and 55<bezel[0]<93, bezel

    def texture(im):
        band = im.convert("L")
        preserved = np.asarray(band,dtype=float)-np.asarray(band.filter(ImageFilter.GaussianBlur(2)),dtype=float)
        return preserved[271:286,48:134].std(),preserved[270:285,285:366].std()

    current = np.asarray(texture(art))
    old = np.asarray(texture(previous))
    print("420 px texture RMS (v1 -> v2):",old,current,flush=True)
    if not proof:
        assert np.all(current>old+.25), (current,old)
    compare = Image.new("RGBA",(876,art.height+28),"#f3eadc")
    compare.alpha_composite(previous,(12,14))
    compare.alpha_composite(art,(444,14))
    compare.convert("RGB").save(folder/"texture-at-420.jpg",quality=97)


def main():
    proof = "--proof" in sys.argv
    folder = HERE/("proof-v2" if proof else "masters-v2")
    folder.mkdir(exist_ok=True)
    master = folder/f"{NAME}.png"
    export(HERE/("proof-v2" if proof else "native-v2"),master)
    art = Image.open(master).convert("RGBA")
    inspect(art,folder,proof)
    if proof:
        return
    raw = decode(master,*SIZE,"rgba64le",4)
    prior = decode(DESKTOP/"laptop.png",*SIZE,"rgba64le",4)
    corners = json.loads((DESKTOP/"laptop-screen-corners.json").read_text())
    l,t,r,b = SCREEN
    assert corners["canvas_px"] == list(SIZE)
    assert [corners[k] for k in ("top_left","top_right","bottom_right","bottom_left")] == [
        [l,t],[r,t],[r,b],[l,b]]
    for frame in (raw,prior):
        assert (frame[t:b,l:r] == GREEN).all()
        red,g,b1 = frame[:,:,:3].transpose(2,0,1)
        assert np.count_nonzero((red==0)&(g==65535)&(b1==0)) == (r-l)*(b-t)
    assert art.getbbox() == Image.open(DESKTOP/"laptop.png").convert("RGBA").getbbox()

    shadow = folder/f"{NAME}-shadow.png"
    # Materials changed but no caster geometry or lights moved.
    shutil.copyfile(DESKTOP/"laptop-shadow.png",shadow)
    detail = folder/f"{NAME}-closeup.png"
    x,y,w,h = DETAIL
    pixels = raw[y:y+h,x:x+w]
    rows_png(detail,w,h,pixels)
    assert np.array_equal(decode(detail,w,h,"rgba64le",4),pixels)
    for source in (master,shadow,detail):
        image = Image.open(source).convert("RGBA")
        if source == master:
            image.paste(DARK_SCREEN,SCREEN)
        if source != detail:
            image = image.resize((2640,2310),Image.Resampling.LANCZOS)
        dest = HERE/"figma"/source.name
        image.save(dest,optimize=True)
        assert dest.stat().st_size < 10_000_000, dest
    for source in (master,shadow,detail):
        target = DESKTOP/source.name
        install(source,target)
        assert filecmp.cmp(source,target,shallow=False)


if __name__ == "__main__":
    main()

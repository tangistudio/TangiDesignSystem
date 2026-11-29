import filecmp
import struct
import subprocess

import numpy as np
from PIL import Image, ImageFilter

from deliver_wall import HERE, ROOM, install


SIZE = (6000, 3375)
WEB = (1440, 810)
CROP = (3920, 1030, 1440, 800)
PALETTES = {"cream": ((241,232,214),(226,214,192)), "lilac": ((205,188,221),(182,163,201))}


def header(path):
    with path.open("rb") as file:
        data = file.read(26)
    if data[:16] != b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR":
        raise ValueError(f"{path} is not a PNG")
    return struct.unpack(">IIBB", data[16:])


def crop(source, target):
    x,y,w,h = CROP
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(source),"-vf",
                    f"crop={w}:{h}:{x}:{y}:exact=1","-frames:v","1","-threads","1",
                    "-pix_fmt","rgb48be","-update","1",str(target)], check=True)
    assert header(target) == (w,h,16,2), target
    def pixels(path, region=None):
        filt = ["-vf", region] if region else []
        return subprocess.check_output(["ffmpeg","-v","error","-i",str(path),*filt,
                                        "-frames:v","1","-threads","1","-pix_fmt","rgb48be",
                                        "-f","rawvideo","pipe:1"])
    assert pixels(source,f"crop={w}:{h}:{x}:{y}:exact=1") == pixels(target)


def reduced(path):
    with Image.open(path) as image:
        return image.convert("RGB").resize(WEB, Image.Resampling.LANCZOS)


def coarse(image, radius):
    return np.asarray(
        image.convert("L").filter(ImageFilter.GaussianBlur(radius)), dtype=np.float32
    )


def verify_gobo():
    old = coarse(reduced(ROOM/"wall-cream-plain.png"),9)-coarse(reduced(ROOM/"wall-cream.png"),9)
    with Image.open(HERE/"proof"/"wall-cream-v2-plain-test.png") as plain, \
         Image.open(HERE/"proof"/"wall-cream-v2-lit-test.png") as lit:
        assert plain.size == lit.size == WEB
        shadow = coarse(plain,9)-coarse(lit,9)
    correlation = np.corrcoef(old[:,1050:].ravel(),shadow[:,1050:].ravel())[0,1]
    assert correlation > .97, correlation
    assert np.percentile(abs(shadow[:360,360:1060]),99) < 1
    print(f"Isolated window and foliage shadow correlation: {correlation:.3f}; headline unshadowed")
    return shadow


def verify(name, web, shadow):
    before = reduced(ROOM/f"wall-{name}.png")
    a = np.asarray(web, dtype=np.float32)
    light = np.median(a[:360,360:1060],axis=(0,1))
    shade_area = shadow[95:470,1080:]
    deepest = shade_area >= np.percentile(shade_area,97)
    shade = np.percentile(a[95:470,1080:][deepest],30,axis=0)
    light_target, shade_target = PALETTES[name]
    assert abs(light-light_target).max() < 7 and abs(shade-shade_target).max() < 7, (light,shade)
    layers = coarse(web,7)[:360,360:1060]
    cloudy_span = float(np.diff(np.percentile(layers,[5,95]))[0]/np.median(layers))
    assert .049 <= cloudy_span <= .082, cloudy_span
    high = coarse(web,0)-coarse(web,7)
    old_high = coarse(before,0)-coarse(before,7)
    center = high[:360,360:1060].std()
    right = high[:360,1110:1390].std()
    assert center > old_high[:360,360:1060].std()*2.5 and right > center*1.10, (center,right)
    field = coarse(web,26)
    headline = field[25:345,375:1040]
    assert np.diff(np.percentile(headline,[2,98]))[0] <= 16, "Large shapes in headline"
    print(f"{name}: lit {light}, shade {shade}, cloud contrast {cloudy_span:.1%}, "
          f"1440px relief RMS center/right {center:.2f}/{right:.2f}")


def main():
    masters = HERE/"masters"
    figma = HERE/"figma"
    files = []
    shadow = verify_gobo()
    for name in PALETTES:
        master = masters/f"wall-{name}-v2.png"
        detail = masters/f"wall-{name}-v2-closeup.png"
        assert header(master) == (*SIZE, 16, 2), master
        web = reduced(master)
        verify(name, web, shadow)
        web.save(HERE/"proof"/f"wall-{name}-v2-1440.png")
        crop(master, detail)
        for path, size in ((master,(2880,1620)), (detail,CROP[2:])):
            proxy = figma/path.name
            with Image.open(path) as image:
                proxy_image = image.convert("RGB")
                if size != proxy_image.size:
                    proxy_image = proxy_image.resize(size,Image.Resampling.LANCZOS)
                proxy_image.save(proxy,optimize=True)
            assert proxy.stat().st_size < 10_000_000, proxy
        files.extend((master,detail))
    for path in files:
        destination = ROOM/path.name
        install(path,destination)
        assert filecmp.cmp(path,destination,shallow=False)


if __name__ == "__main__":
    main()

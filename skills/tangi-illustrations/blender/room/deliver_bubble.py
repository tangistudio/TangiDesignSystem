import filecmp
import subprocess
import sys

import numpy as np
from PIL import Image

from deliver_wall import HERE, ROOM, install

sys.path.insert(0, str(HERE.parent / "laptop"))
from deliver_laptop import rows_png, png_header, smoothstep

SIZE = (6000, 5250)


def shadow(catcher, target, strength=.46):
    w, h, depth, color = png_header(catcher)
    if (depth, color) != (16, 6):
        raise ValueError(f"{catcher.name} is not RGBA16")
    data = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(catcher), "-vf", "alphaextract",
        "-frames:v", "1", "-threads", "1", "-pix_fmt", "gray16le",
        "-c:v", "rawvideo", "-f", "rawvideo", "pipe:1",
    ])
    alpha = np.frombuffer(data, "<u2").reshape(h, w)
    x = np.arange(w, dtype=np.float32)/w
    horizontal = smoothstep((x-.048)/.041)*smoothstep((.949-x)/.070)

    def scanlines():
        for y, row in enumerate(alpha):
            v = y/h
            vertical = smoothstep((v-.12)/.045)*smoothstep((.96-v)/.043)
            raw = row.astype(np.float32)/65535
            opacity = raw * smoothstep((raw-.075)/.102) * strength * horizontal * vertical
            pixels = np.zeros((w,4),dtype=np.uint16)
            pixels[:,3] = np.rint(opacity*65535)
            yield pixels

    rows_png(target, w, h, scanlines())


def main():
    masters = HERE/"masters"
    figma = HERE/"figma"
    beauty, catcher, cast = (masters/name for name in (
        "bubble.png", "bubble-catcher.png", "bubble-shadow.png"))
    assert png_header(beauty) == (*SIZE, 16, 6)
    assert png_header(catcher) == (*SIZE, 16, 6)
    shadow(catcher, cast)
    b = Image.open(beauty).convert("RGBA")
    s = Image.open(cast).convert("RGBA")
    for path, image in ((beauty,b),(cast,s)):
        l,t,r,d = image.getbbox()
        assert 0 < l < r < SIZE[0] and 0 < t < d < SIZE[1], image.getbbox()
        proxy = figma/path.name
        image.resize((2640,2310),Image.Resampling.LANCZOS).save(proxy,optimize=True)
        assert proxy.stat().st_size < 10_000_000
    assert s.getextrema()[:3] == ((0,0),)*3
    bb, ss = np.asarray(b), np.asarray(s)
    light = np.median(bb[1700:2700,2300:4200,:3],axis=(0,1))
    assert abs(light-(187,166,214)).max() <= 7, light
    y,x = np.where((ss[:,:,3]>28)&(bb[:,:,3]<4))
    assert x.size > 20000 and x.min() < b.getbbox()[0] and y.max() > b.getbbox()[3]
    print("Felt sample RGB:", light, "| Bubble / shadow bounds:", b.getbbox(), s.getbbox())
    scene = HERE/"tangi-room-bubble.blend"
    for path in (beauty,cast,scene):
        destination = ROOM/path.name
        install(path, destination)
        assert filecmp.cmp(path,destination,shallow=False)


if __name__ == "__main__":
    main()

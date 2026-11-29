import filecmp
from pathlib import Path
import sys
import tempfile

import numpy as np
from PIL import Image, ImageOps

from deliver_bubble import SIZE, shadow
from deliver_wall import HERE, ROOM, install
from deliver_laptop import png_header
from finish_sunny import grade_peel


TARGETS = np.array(((157, 176, 138), (242, 238, 229), (240, 138, 42)))
NAMES = ("waveform.png", "waveform-shadow.png")


def verify(art, shade):
    a, s = np.asarray(art), np.asarray(shade)
    opaque = a[:,:,3] > 200
    xs = np.flatnonzero(opaque.any(axis=0))
    runs = np.split(xs, np.where(np.diff(xs)>1)[0]+1)
    assert len(runs) == 11, f"Detected {len(runs)} capsules"
    heights, shades = [], []
    for r in runs:
        x = (int(r[0])+int(r[-1]))//2
        top,bottom = np.flatnonzero(opaque[:,x])[[0,-1]]
        height = int(bottom-top+1)
        heights.append(height)
        mid, dx = (top+bottom)//2, (r[-1]-r[0])//4
        dy = min(height//6, art.width//100)
        shades.append(np.median(a[mid-dy:mid+dy,x-dx:x+dx,:3], axis=(0,1)))
    width = xs[-1]-xs[0]+1
    assert np.argmax(heights) == 5 and .55 < heights[5]/width < .62, heights
    assert max(heights[0],heights[-1]) < min(heights[1:-1]), heights
    lit = np.stack([np.median(shades[i::3],axis=0) for i in range(3)])
    assert np.abs(lit-TARGETS).max() < 15, f"Lit samples: {lit}"
    assert shade.getextrema()[:3] == ((0,0),)*3
    visible_shadow = (s[:,:,3] > 20) & (a[:,:,3] < 4)
    y,x = np.where(visible_shadow)
    l,t,r,b = art.getbbox()
    assert x.size > art.width*art.height*.025 and x.min() < l and y.max() > b
    print(f"11 bars, center height/width {heights[5]/width:.3f}. Lit palette RGB: {lit.tolist()}")
    print(f"Waveform / shadow alpha bounds: {art.getbbox()} / {shade.getbbox()}")


def main(proof):
    folder = HERE/("proof" if proof else "masters")
    beauty, cast = (folder/name for name in NAMES)
    raw = folder/"waveform-ungraded.png"
    catcher = folder/"waveform-catcher.png"
    header = png_header(raw)
    assert header[:2] == png_header(catcher)[:2]
    assert proof or header == (*SIZE, 16, 6)
    with tempfile.TemporaryDirectory(dir=folder) as temp:
        graded = Path(temp)/beauty.name
        grade_peel(raw, graded)
        graded.replace(beauty)
    shadow(catcher, cast, strength=.35)
    assert png_header(beauty) == png_header(cast) == header
    art, shade = (Image.open(p).convert("RGBA") for p in (beauty,cast))
    for image in (art,shade):
        l,t,r,b = image.getbbox()
        assert 0 < l < r < image.width and 0 < t < b < image.height
    verify(art,shade)

    size = (1200,1050)
    wall = ImageOps.fit(Image.open(ROOM/"wall-lilac-plain.png").convert("RGBA"),size)
    for image in (shade,art):
        wall.alpha_composite(image.resize(size,Image.Resampling.LANCZOS))
    wall.crop((52,200,1148,858)).convert("RGB").save(
        HERE/"proof"/("waveform-proof.jpg" if proof else "waveform-on-wall.jpg"), quality=95
    )
    if proof:
        return
    for path, image in ((beauty,art),(cast,shade)):
        proxy = HERE/"figma"/path.name
        image.resize((2640,2310),Image.Resampling.LANCZOS).save(proxy,optimize=True)
        assert proxy.stat().st_size < 10_000_000
    for path in (beauty,cast,HERE/"tangi-room-waveform.blend"):
        dest = ROOM/path.name
        install(path,dest)
        assert filecmp.cmp(path,dest,shallow=False)


if __name__ == "__main__":
    main("--proof" in sys.argv)

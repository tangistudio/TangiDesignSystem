import filecmp
import struct

import numpy as np
from PIL import Image, ImageFilter

from deliver_wall import HERE, ROOM, install


NAMES = ("wall-lilac.png", "wall-lilac-plain.png")


def main():
    figma = HERE / "figma"
    sources = [HERE / "masters" / name for name in NAMES]
    samples = []
    for path in sources:
        with path.open("rb") as f:
            header = f.read(26)
        assert header[:8] == b"\x89PNG\r\n\x1a\n"
        assert struct.unpack(">IIBB", header[16:]) == (6000, 3375, 16, 2), path
        with Image.open(path) as image:
            proxy = image.resize((3008, 1692), Image.Resampling.LANCZOS)
            proxy.save(figma / path.name, optimize=True)
            samples.append(np.asarray(proxy.resize((800, 450), Image.Resampling.LANCZOS),
                                      dtype=np.float32))
        assert (figma/path.name).stat().st_size < 10_000_000
    lilac, plain = samples
    delta = (plain-lilac).mean(axis=-1)
    headline = lilac[:203, 200:600]
    light = np.median(headline, axis=(0, 1))
    right = delta[:270, 600:]
    y,x = np.unravel_index(right.argmax(), right.shape)
    shade = lilac[y, 600+x]
    assert np.abs(light - (205,188,221)).max() <= 5, light
    assert np.abs(shade - (182,163,201)).max() <= 8, shade
    assert headline.std(axis=(0,1)).max() < 3
    assert np.percentile(abs(delta[:,:533]), 99.9) < 1.5

    cream = []
    for name in ("wall-cream.png", "wall-cream-plain.png"):
        with Image.open(figma/name) as image:
            cream.append(np.asarray(image.resize((800,450),Image.Resampling.LANCZOS),
                                   dtype=np.float32))
    cream_delta = (cream[1]-cream[0]).mean(axis=-1)
    # Compare shadow shapes independently of the two plaster colors.
    def field(values):
        mono = Image.fromarray(np.rint(np.clip(values,0,31) * 8).astype(np.uint8))
        return np.asarray(mono.filter(ImageFilter.GaussianBlur(2)))[:,533:].ravel()
    correlation = np.corrcoef(field(cream_delta), field(delta))[0,1]
    assert correlation > .985, correlation
    print("Lilac lit / shade RGB:", light, shade, "| Cream/lilac shadow correlation:", correlation)

    for source in (*sources, HERE / "tangi-room-lilac.blend"):
        target = ROOM/source.name
        install(source, target)
        assert filecmp.cmp(source, target, shallow=False)


if __name__ == "__main__":
    main()

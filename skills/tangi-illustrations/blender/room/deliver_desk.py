import filecmp
import struct
import sys

import numpy as np
from PIL import Image

from deliver_wall import HERE, ROOM, install


def main():
    blush = "--blush" in sys.argv
    variant = "blush" if blush else "sage"
    tone = (230,193,182) if blush else (174,187,158)
    master = HERE / f"masters/desk-{variant}.png"
    with master.open("rb") as file:
        header = file.read(26)
    assert header[:8] == b"\x89PNG\r\n\x1a\n"
    assert struct.unpack(">IIBB", header[16:]) == (7000, 1800, 16, 6)

    with Image.open(master) as image:
        rgba = np.asarray(image)
        alpha = rgba[:,:,3]
        assert not alpha[:34].any() and not alpha[1766:].any()
        assert alpha[44:1754].min() == 255
        edge = (alpha[:60] > 127).argmax(axis=0)
        assert np.all((edge >= 39) & (edge <= 41))
        light = np.median(rgba[430:600,1800:3500,:3], axis=(0,1))
        seam = np.median(rgba[42:50,1800:3500,:3], axis=(0,1))
        front = np.median(rgba[1700:1730,1800:3500,:3], axis=(0,1))
        assert np.max(abs(light-tone)) < 8, light
        assert seam.mean() < light.mean()-5 and front.mean() < light.mean()-12
        if blush:
            with Image.open(ROOM/"desk-sage.png") as sage:
                # Antialiasing can dither partial pixels, but the silhouette must not move.
                sage_alpha = np.asarray(sage.getchannel("A"))
                assert np.array_equal(alpha > 127, sage_alpha > 127)
        proxy = HERE / f"figma/desk-{variant}.png"
        image.resize((3500,900),Image.Resampling.LANCZOS).save(proxy, optimize=True)
        assert proxy.stat().st_size < 10_000_000
    print(f"{variant.title()} sample RGB:", light, "| Back edge row:", int(np.median(edge)))
    scene = HERE / f"tangi-room-desk-{variant}.blend"
    for path in (master, scene):
        target = ROOM/path.name
        install(path, target)
        assert filecmp.cmp(path, target, shallow=False)


if __name__ == "__main__":
    main()

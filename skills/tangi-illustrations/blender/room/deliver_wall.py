import filecmp
from pathlib import Path
import shutil
import struct
import tempfile

import numpy as np
from PIL import Image


HERE = Path(__file__).resolve().parent
ROOM = Path.home() / "Desktop/Tangi illustrations/Pastel elements 4K/Room"
NAMES = ("wall-cream.png", "wall-cream-plain.png")


def install(source, dest):
    if dest.exists():
        if not filecmp.cmp(source, dest, shallow=False):
            raise FileExistsError(dest)
        return
    with tempfile.NamedTemporaryFile(dir=dest.parent, delete=False) as file:
        staged = Path(file.name)
    try:
        shutil.copyfile(source, staged)
        staged.chmod(0o644)
        staged.replace(dest)
    finally:
        staged.unlink(missing_ok=True)


def main():
    figma = HERE / "figma"
    figma.mkdir(exist_ok=True)
    sources = [HERE / "masters" / name for name in NAMES]
    samples = []
    for path in sources:
        with path.open("rb") as f:
            header = f.read(26)
        assert header[:8] == b"\x89PNG\r\n\x1a\n"
        assert struct.unpack(">IIBB", header[16:]) == (6000, 3375, 16, 2), path
        with Image.open(path) as image:
            shrunk = image.resize((3008, 1692), Image.Resampling.LANCZOS)
            shrunk.save(figma / path.name, optimize=True)
            samples.append(np.asarray(shrunk, dtype=np.float32))
        assert (figma/path.name).stat().st_size < 10_000_000

    lit, plain = samples
    h, w, _ = lit.shape
    delta = (plain - lit).mean(axis=-1)
    headline = lit[:int(h*.45), w//4:3*w//4]
    light = np.median(headline, axis=(0,1))
    right = delta[:int(h*.60), 3*w//4:]
    assert np.abs(light - (241,232,214)).max() <= 7, light
    assert headline.std(axis=(0,1)).max() < 3
    assert np.percentile(abs(delta[:,:2*w//3]), 99.9) < 1.5
    assert np.percentile(right, 99) > 8 and right.max() > 13
    print("Headline median RGB:", light, "Quiet area stdev:", headline.std(axis=(0,1)))
    peak = np.unravel_index(right.argmax(), right.shape)
    print("Deepest shadow above desk:", lit[peak[0], peak[1]+3*w//4])

    blend = HERE / "tangi-room-gobo.blend"
    assert blend.stat().st_size > 10000
    for path in [*sources, blend]:
        target = ROOM/path.name
        install(path, target)
        assert filecmp.cmp(path, target, shallow=False)


if __name__ == "__main__":
    main()

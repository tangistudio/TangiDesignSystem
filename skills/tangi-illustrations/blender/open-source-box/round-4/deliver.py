import filecmp
import hashlib
import os
from pathlib import Path
import shutil
import sys
import tempfile

from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent))
import export_box as base


def build():
    base.HERE = HERE
    directory = HERE/"native"
    directory.mkdir(exist_ok=True)
    pixels = base.beauty("native",directory)
    assert pixels.shape == (6000,6000,4)
    base.shadow("native",directory,(6000,6000))
    for name in base.NAMES[:2]:
        assert base.png_header(directory/name) == (6000,6000,16,6)
    base.checks(directory)
    closeup = pixels[2920:4890,2150:4850]
    base.encode(closeup,directory/"box-closeup.png")
    assert base.png_header(directory/"box-closeup.png") == (2700,1970,16,6)
    proxies = HERE/"figma"
    proxies.mkdir(exist_ok=True)
    for name,limits in zip(base.NAMES,((3072,2700,2320),(3072,),
                                       (2600,2090),(2400,2090)),strict=True):
        image = base.rgba(directory/name)
        path = proxies/name
        for size in limits:
            proxy = image.copy()
            proxy.thumbnail((size,size),Image.Resampling.LANCZOS)
            proxy.save(path,optimize=True)
            if path.stat().st_size < 9_900_000:
                break
        else:
            raise ValueError(f"{path.name} exceeds Figma upload limit")
        print(name,proxy.size,path.stat().st_size,hashlib.sha1(path.read_bytes()).hexdigest())


def install():
    directory = HERE/"native"
    original = HERE.parent/"native"
    dest = base.DEST
    pairs = []
    for name in base.NAMES:
        final = dest/name
        fresh = directory/name
        prior = dest/(final.stem+"-v1"+final.suffix)
        if final.exists() and not filecmp.cmp(final,fresh,shallow=False):
            if not filecmp.cmp(final,original/name,shallow=False):
                raise FileExistsError(f"Unrecognized prior export: {final}")
            if prior.exists() and not filecmp.cmp(final,prior,shallow=False):
                raise FileExistsError(f"Archive differs: {prior}")
            pairs.append((final,prior))
    round3 = HERE.parent/"round-3/box-v3-preview.png"
    preview_archive = dest/"box-v3.png"
    if preview_archive.exists() and not filecmp.cmp(round3,preview_archive,shallow=False):
        raise FileExistsError(f"Round 3 archive differs: {preview_archive}")
    with tempfile.TemporaryDirectory(prefix=".box-v4-",dir=dest) as scratch:
        scratch = Path(scratch)
        for name in base.NAMES:
            shutil.copyfile(directory/name,scratch/name)
            assert filecmp.cmp(directory/name,scratch/name,shallow=False)
        if not preview_archive.exists():
            shutil.copyfile(round3,scratch/preview_archive.name)
            assert filecmp.cmp(round3,scratch/preview_archive.name,shallow=False)
            os.link(scratch/preview_archive.name,preview_archive)
        for final,prior in pairs:
            if not prior.exists():
                os.link(final,prior)
        for name in base.NAMES:
            os.replace(scratch/name,dest/name)
            assert filecmp.cmp(directory/name,dest/name,shallow=False)
    print(f"Installed the verified Round 4 files in {dest}")


if __name__ == "__main__":
    install() if "--install" in sys.argv else build()

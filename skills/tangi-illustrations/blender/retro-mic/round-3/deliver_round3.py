import filecmp
import json
from pathlib import Path
import shutil
import sys
import tempfile


HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from deliver import DESKTOP, NAMES, PIVOT_FILE, SIZE, check_and_proxy, png_header, shadow_only


def identical(src, dst):
    return dst.is_file() and filecmp.cmp(src, dst, shallow=False)


def publish(src, dst):
    with tempfile.NamedTemporaryFile(dir=dst.parent, prefix=".mic-", delete=False) as f:
        staged = Path(f.name)
    try:
        shutil.copyfile(src, staged)
        staged.chmod(0o644)
        staged.replace(dst)
    finally:
        staged.unlink(missing_ok=True)
    assert identical(src, dst), dst


def backup(src, version):
    dst = DESKTOP / f"{src.stem}-{version}{src.suffix}"
    if dst.exists() and not identical(src, dst):
        raise FileExistsError(dst)
    if not dst.exists():
        publish(src, dst)


def main():
    native, masters, figma = (HERE / d for d in ("native", "masters", "figma"))
    for folder in (masters, figma):
        folder.mkdir(exist_ok=True)
    coords = json.loads((native / PIVOT_FILE).read_text())
    proof = json.loads((HERE / "proof" / PIVOT_FILE).read_text())
    assert coords == proof and tuple(coords["canvas"]) == SIZE
    x, y = coords["near_knob_px"]
    coords["origin"] = "top-left of the full canvas; x right, y down"
    coords["css_transform_origin"] = f"{x/SIZE[0]*100:.8f}% {y/SIZE[1]*100:.8f}%"
    coords["stack_back_to_front"] = [f"mic-{p}.png" for p in ("shadow", "back", "capsule", "front")]
    coords["animation"] = "Rotate only mic-capsule.png around near_knob_px; keep all layers uncropped."
    (masters / PIVOT_FILE).write_text(json.dumps(coords, indent=2) + "\n")

    sources = []
    for part in NAMES:
        name = f"mic-{part}.png"
        src, path = native / name, masters / name
        assert png_header(src) == (*SIZE, 16, 6), src
        if part == "shadow":
            shadow_only(src, path)
        else:
            shutil.copyfile(src, path)
        check_and_proxy(path, figma / name, coords)
        sources.append(path)
    sources.append(masters / PIVOT_FILE)

    for src in sources:
        dst = DESKTOP / src.name
        previous = HERE.parent / "masters" / src.name
        if dst.exists() and not identical(src, dst) and not identical(previous, dst):
            raise FileExistsError(f"Unrecognized Desktop version: {dst}")
    for src in sources:
        backup(HERE.parent / "masters" / src.name, "v1")
    for name in ("mic-preview.png", "mic-upright.png"):
        backup(HERE.parent / "round-2" / "proof" / name, "v2")
    for src in sources:
        dst = DESKTOP / src.name
        if not identical(src, dst):
            publish(src, dst)


if __name__ == "__main__":
    main()

import filecmp
import json
from pathlib import Path
import shutil
import tempfile

from PIL import Image

from deliver import DESKTOP, SIZE, png_header, shadow_only

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "option-masters"
DEST = DESKTOP / "mic options/6K masters"
OPTIONS = ("USB desk mic", "Vintage broadcast mic", "Slotted desk mic")
POSES = ("upright", "tilted-28deg")


def inspect(path):
    assert png_header(path) == (*SIZE, 16, 6), path
    with Image.open(path) as source:
        image = source.convert("RGBA")
    alpha = image.getchannel("A")
    l, t, r, b = alpha.getbbox()
    assert 0 < l < r < SIZE[0] and 0 < t < b < SIZE[1], (path, alpha.getbbox())
    assert alpha.getextrema() == (0, 255) or path.stem.endswith("-shadow"), path
    return image, alpha


def main():
    assets = []
    options = []
    placement = [json.loads((SOURCE / f"option-{i}-placement.json").read_text()) for i in range(1, 4)]
    first = placement[0]
    for coords in placement:
        for field in ("desk_anchor_px", "orthographic_scale", "camera_matrix"):
            assert coords[field] == first[field], (field, coords[field], first[field])
    anchor_x, anchor_y = map(round, first["desk_anchor_px"])
    sheet = Image.new("RGB", (1260, 735), "#D8C8B4")
    for i, (name, coords) in enumerate(zip(OPTIONS, placement, strict=True), start=1):
        option = {"name": name, "poses": {}}
        for j, pose in enumerate(POSES):
            stem = f"option-{i}-{pose}"
            mic = SOURCE / f"{stem}.png"
            catcher = SOURCE / f"{stem}-catcher.png"
            shadow = SOURCE / f"{stem}-shadow.png"
            assert png_header(catcher) == (*SIZE, 16, 6), catcher
            shadow_only(catcher, shadow)
            mic_image, silhouette = inspect(mic)
            shadow_image, opacity = inspect(shadow)
            assert shadow_image.getextrema()[:3] == ((0, 0),) * 3, shadow
            assert opacity.crop((anchor_x - 220, anchor_y, anchor_x + 220, anchor_y + 190)).getextrema()[1] > 72, shadow
            foot = silhouette.crop((0, anchor_y, SIZE[0], SIZE[1])).point(
                lambda a: 255 if a >= 128 else 0
            ).getbbox()
            assert foot and foot[0] < anchor_x < foot[2], mic
            if j == 0:
                upright_top = silhouette.getbbox()[1]
                upright_foot = foot
            else:
                assert all(abs(a - b) <= 1 for a, b in zip(foot, upright_foot, strict=True)), mic
                assert silhouette.getbbox()[1] > upright_top, mic
            assets.extend((mic, shadow))
            option["poses"][pose] = {"mic": mic.name, "shadow": shadow.name}
            panel = shadow_image.resize((420, 367), Image.Resampling.LANCZOS)
            panel.alpha_composite(mic_image.resize(panel.size, Image.Resampling.LANCZOS))
            sheet.paste(panel, ((i - 1) * 420, j * 367), panel)
            print(mic.name, silhouette.getbbox(), "shadow", opacity.getbbox(), flush=True)
        options.append(option)
    guide = SOURCE / "placement.json"
    guide.write_text(json.dumps({
        "canvas_width_px": SIZE[0],
        "canvas_height_px": SIZE[1],
        "coordinate_origin": "top left of uncropped PNG",
        "desk_anchor_px": first["desk_anchor_px"],
        "placement": "Keep a common scale and canvas position for all three options. Align desk_anchor_px to the desk surface. Place each matching shadow directly underneath its mic on the same canvas.",
        "options": options,
    }, indent=2) + "\n")
    assets.append(guide)
    sheet.save(SOURCE / "native-inspection.jpg", quality=94)
    if DEST.exists():
        for source in assets:
            if not filecmp.cmp(source, DEST / source.name, shallow=False):
                raise FileExistsError(f"Existing delivery differs: {DEST / source.name}")
        return
    with tempfile.TemporaryDirectory(prefix=".mic-delivery-", dir=DEST.parent) as directory:
        stage = Path(directory) / DEST.name
        stage.mkdir()
        for source in assets:
            target = stage / source.name
            shutil.copyfile(source, target)
            assert filecmp.cmp(source, target, shallow=False), target
        stage.rename(DEST)
    print(f"Installed {len(assets)} files in {DEST}")


if __name__ == "__main__":
    main()

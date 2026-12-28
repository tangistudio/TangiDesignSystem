"""Gentle masked colour lift for the easel, the same idea as the peel grade: AgX greys light creams and saturated
colours under this rig, so each part's lit median is matched to the approved picture's colour while the render's
own shading, grain and pencil lines are kept. The mask pass gives each part a flat ID colour.
python3 grade.py OBJECT.png MASK.png OUT.png"""
import sys, numpy as np
from PIL import Image
def load(p):
    a = np.array(Image.open(p)); return a.astype(np.float32) / (65535 if a.dtype == np.uint16 else 255)
o = load(sys.argv[1]); m = load(sys.argv[2])[..., :3]
BOX = len(sys.argv) > 4 and sys.argv[4] == "box"
PARTS = {(1, 1, 0): ((196, 160, 206), .85),   # lilac tool handles and roller
         (1, 0, 1): ((226, 174, 98), .5)} if BOX else {  # mask ID colour: target colour, strength
    (1, 0, 0): ((240, 148, 48), 1.0),    # tangerine sticky note
    (0, 1, 0): ((246, 235, 209), 1.0),   # cream paper card
    (0, 0, 1): ((245, 203, 145), .9),    # light beech wood
    (1, 1, 0): ((209, 166, 219), .85),   # lilac pencil
    (1, 0, 1): ((238, 194, 111), .7),    # satin gold clip and ferrule
}
rgb = o[..., :3].copy()
for idc, (tgt, k) in PARTS.items():
    w = np.clip(1 - np.abs(m - np.array(idc)).max(-1) * 2, 0, 1)
    core = w > .95
    if core.sum() < 50: continue
    lum = o[..., :3][core].sum(-1)
    gain = (np.array(tgt) / 255) / np.median(o[..., :3][core][lum > np.percentile(lum, 40)], 0)
    gain = 1 + (gain - 1) * k
    rgb = rgb * (1 - w[..., None]) + np.clip(o[..., :3] * gain, 0, 1) * w[..., None]
    print(idc, "gain", gain.round(3))
Image.fromarray((np.concatenate([rgb, o[..., 3:]], -1) * 255).round().astype(np.uint8)).save(sys.argv[3])

import filecmp

import numpy as np
from PIL import Image, ImageFilter

from deliver_wall import HERE, ROOM, install
from deliver_walls_v2 import header

import sys
sys.path.insert(0,str(HERE.parent/"laptop"))
from deliver_laptop import decode, rows_png, smoothstep


SIZE = (7000,1800)
WEB = (1440,370)
CROP = (4580,1300,1120,490)
VARIANTS = ("sage","blush")


def tile_rows(raw):
    # Pigment and relief already wrap: ease only the lighting mismatch at the join.
    h,w,_ = raw.shape
    span = round(w*.035)
    strips = raw[:,[0,-1],:3].astype(np.float32)
    difference = strips[:,1]-strips[:,0]
    k = np.hanning(25)
    k /= k.sum()
    broad = np.stack([np.convolve(np.pad(v,12,mode="edge"),k,"valid")
                      for v in difference.T],axis=1)
    taper = 1-smoothstep(np.arange(span)/span)
    touch = 1-smoothstep(np.arange(span)/max(3,round(w*.0025)))
    for y in range(h):
        row = raw[y].copy()
        if 44 <= y < 1754:
            # The solid interior should not inherit isolated compositor alpha noise.
            if row[:,3].min() < 64000:
                raise ValueError(f"Unexpected hole on desk row {y}")
            row[:,3] = 65535
        if row[0,3] > 32767 and row[-1,3] > 32767:
            fix = (taper[:,None]*broad[y]+touch[:,None]*(difference[y]-broad[y]))*.5
            row[:span,:3] = np.rint(np.clip(row[:span,:3]+fix,0,65535))
            row[-span:,:3] = np.rint(np.clip(row[-span:,:3]-fix[::-1],0,65535))
        row[[0,-1]] = np.rint(row[[0,-1]].astype(np.float32).mean(axis=0))
        yield row


def inspect(variant, master):
    prior = ROOM/f"desk-{variant}.png"
    with Image.open(prior) as original, Image.open(master) as image:
        old = np.asarray(original.convert("RGBA"))
        raw = np.asarray(image.convert("RGBA"))
        alpha = raw[:,:,3]
        assert not alpha[:34].any() and not alpha[1766:].any()
        assert alpha[44:1754].min() == 255
        upper = (alpha[:60] > 127).argmax(axis=0)
        lower = SIZE[1]-1-(alpha[::-1] > 127).argmax(axis=0)
        assert np.all(upper==40) and np.all(abs(lower-1759)<=1), (np.unique(upper),np.unique(lower))
        assert (raw[:,0] == raw[:,-1]).all()
        tone = np.median(raw[430:600,1800:3500,:3],axis=(0,1))
        reference = np.median(old[430:600,1800:3500,:3],axis=(0,1))
        assert abs(tone-reference).max() < 5, (tone,reference)
        seam = np.median(raw[42:50,1800:3500,:3],axis=(0,1))
        front = np.median(raw[1700:1730,1800:3500,:3],axis=(0,1))
        assert seam.mean() < tone.mean()-5 and front.mean() < tone.mean()-8
        current = image.convert("RGBA").resize(WEB,Image.Resampling.LANCZOS)
        previous = original.convert("RGBA").resize(WEB,Image.Resampling.LANCZOS)

    def measure(im):
        mono = im.convert("L")
        band = np.asarray(mono,dtype=float)-np.asarray(mono.filter(ImageFilter.GaussianBlur(6)),dtype=float)
        top = band[88:260,190:1200].std()
        roll = band[328:349,190:1200]
        return top, (roll-np.median(roll,axis=1,keepdims=True)).std()

    top,roll = measure(current)
    old_top,old_roll = measure(previous)
    assert top > max(2.2,old_top*2.7) and roll > old_roll*1.35, (top,roll,old_top,old_roll)
    print(f"{variant}: RGB {tone}; back row 40; exact horizontal join; "
          f"1440px texture RMS top {old_top:.2f} -> {top:.2f}, front {old_roll:.2f} -> {roll:.2f}")
    canvas = Image.new("RGBA",WEB,("#f2e8d8" if variant=="sage" else "#cdbcdc"))
    canvas.alpha_composite(current)
    canvas.convert("RGB").save(HERE/"proof"/f"desk-{variant}-v2-1440.jpg",quality=95)
    test = Image.new("RGBA",(640,WEB[1]),"#f2eee5")
    test.alpha_composite(current.crop((WEB[0]-320,0,WEB[0],WEB[1])))
    test.alpha_composite(current.crop((0,0,320,WEB[1])),(320,0))
    test.convert("RGB").save(HERE/"proof"/f"desk-{variant}-v2-join.jpg",quality=95)


def main():
    files = []
    for variant in VARIANTS:
        folder = HERE/"masters"
        stem = f"desk-{variant}-v2"
        render,master,detail = (folder/f"{stem}{suffix}.png" for suffix in ("-render","","-closeup"))
        assert header(render) == (*SIZE,16,6)
        raw = decode(render,*SIZE,"rgba64le",4)
        rows_png(master,*SIZE,tile_rows(raw))
        inspect(variant,master)
        cropped = decode(master,*SIZE,"rgba64le",4)
        x,y,w,h = CROP
        pixels = cropped[y:y+h,x:x+w]
        rows_png(detail,w,h,pixels)
        assert np.array_equal(decode(detail,w,h,"rgba64le",4),pixels)
        for path,size in ((master,(3500,900)),(detail,(w,h))):
            with Image.open(path) as image:
                proxy = HERE/"figma"/path.name
                resized = image.convert("RGBA")
                if size != resized.size:
                    resized = resized.resize(size,Image.Resampling.LANCZOS)
                resized.save(proxy,optimize=True)
            assert proxy.stat().st_size < 10_000_000, proxy
        files.extend((master,detail))
    for path in files:
        target = ROOM/path.name
        install(path,target)
        assert filecmp.cmp(path,target,shallow=False)


if __name__ == "__main__":
    main()

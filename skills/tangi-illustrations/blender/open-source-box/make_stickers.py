import json
from math import cos, pi, sin, tau
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
S = 1200
CREAM, INK, ORANGE, PEACH = "#fff3e2", "#ae482a", "#d9733c", "#f4b481"


def curve(start, segments, steps=18):
    result = [start]
    for a, b, end in segments:
        x, y = result[-1]
        for i in range(1, steps + 1):
            t = i / steps
            k = 1 - t
            result.append((k**3*x + 3*k*k*t*a[0] + 3*k*t*t*b[0] + t**3*end[0],
                           k**3*y + 3*k*k*t*a[1] + 3*k*t*t*b[1] + t**3*end[1]))
    return [(x / 100, y / 100) for x, y in result[:-1]]


def rounded_rect(x0, y0, x1, y1, r):
    return [(cx + r*cos(i*pi/24), cy + r*sin(i*pi/24))
            for cx, cy, first in ((x1-r,y1-r,0),(x0+r,y1-r,12),(x0+r,y0+r,24),(x1-r,y0+r,36))
            for i in range(first, first+13)]


def rounded_star():
    raw = [(.5+r*cos(a),.50+r*sin(a)) for i in range(10)
           for a, r in [(-pi/2+i*pi/5, .46 if i%2 == 0 else .228)]]
    result = []
    for i, v in enumerate(raw):
        before, after = raw[i-1], raw[(i+1)%10]
        a, b = [tuple(.77*x+.23*y for x,y in zip(v,u)) for u in (before,after)]
        for k in range(11):
            t = k / 10
            result.append(tuple((1-t)**2*x+2*(1-t)*t*y+t*t*z for x,y,z in zip(a,v,b)))
    return result


OUTLINES = {
    "heart": curve((50, 92), [
        ((43,92),(6,64),(5,33)), ((2,7),(32,1),(50,22)),
        ((70,1),(97,8),(95,33)), ((96,61),(57,94),(50,92)),
    ]),
    "star": rounded_star(),
    "code": rounded_rect(.035,.09,.965,.91,.125),
    "smile": curve((30,26), [
        ((30,13),(43,12),(49,17)), ((59,4),(78,3),(93,7)),
        ((96,19),(86,33),(77,36)), ((89,46),(93,63),(89,77)),
        ((84,92),(69,99),(47,98)), ((25,98),(11,89),(9,73)),
        ((3,53),(13,35),(30,26)),
    ]),
}


def main():
    for name, outline in OUTLINES.items():
        art = Image.new("RGB", (S, S), CREAM)
        d = ImageDraw.Draw(art)
        p = lambda points: [(round(x*S), round(y*S)) for x,y in points]

        def silhouette(scale, color, center=(.5,.5)):
            cx,cy = center
            d.polygon(p([(cx+(x-cx)*scale,cy+(y-cy)*scale) for x,y in outline]), fill=color)

        def stroke(points, color, width):
            xy = p(points)
            w = round(width*S)
            d.line(xy, fill=color, width=w, joint="curve")
            for x,y in xy:
                d.ellipse((x-w/2,y-w/2,x+w/2,y+w/2), fill=color)

        def ellipse(box, fill):
            d.ellipse(tuple(round(v*S) for v in box), fill=fill)

        if name == "heart":
            silhouette(.902, INK)
            silhouette(.762, PEACH)
            font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf", round(.300*S))
            d.text((.5*S,.455*S), "OSS", font=font, anchor="mm", fill=INK, stroke_width=round(.004*S))
        elif name == "star":
            silhouette(.883, INK)
            silhouette(.698, "#ffe2a8")
        elif name == "code":
            silhouette(.891, INK)
            silhouette(.784, "#ffe3c1")
            stroke([(.36,.35),(.225,.5),(.36,.645)], INK, .064)
            stroke([(.55,.303),(.457,.698)], INK, .062)
            stroke([(.646,.35),(.779,.5),(.646,.645)], INK, .064)
        else:
            ellipse((.128,.274,.869,.950), INK)
            ellipse((.172,.314,.826,.907), "#ec9344")
            for x,y,s in ((.30,.74,.025),(.71,.72,.029),(.37,.79,.014),(.66,.82,.013),(.26,.66,.020)):
                ellipse((x-s,y-s,x+s,y+s),"#d87837")
            for x in (.367,.635):
                ellipse((x-.027,.553,x+.027,.634), INK)
            smile = [(.5 + .079*cos(i*pi/24),.637+.078*sin(i*pi/24)) for i in range(25)]
            stroke(smile, INK, .035)
            leaf = curve((42,35), [
                ((55,13),(70,10),(88,11)), ((83,28),(70,40),(51,41)),
                ((45,42),(42,39),(42,35)),
            ])
            d.polygon(p(leaf), fill="#829657")
            stroke([(.448,.403),(.424,.312),(.453,.245)], "#667745", .05)
            stroke([(.49,.362),(.603,.286),(.743,.198)], "#a2ac73", .012)
        art.save(HERE / f"sticker-{name}.png")
    (HERE / "sticker-outlines.json").write_text(json.dumps(OUTLINES))


if __name__ == "__main__":
    main()

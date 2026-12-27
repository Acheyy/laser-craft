# /// script
# requires-python = ">=3.10"
# dependencies = ["opencv-python-headless", "numpy", "potracer"]
# ///
"""Traces the laser's cut paths from the hero photos (components/LaserStage.tsx).

Run: uv run scripts/trace-cut-paths.py

Each piece gets a mask of its material, which potrace turns into contours on
a 1200-wide canvas with the photo's own 3:4 frame, so they line up with the
photo under object-cover. Order: cut-outs by nearest neighbour, outline last,
as the machine cuts. Output: src/data/cut-paths.gen.json.

It also builds the frontal plaque photo from the owner's own shot, which shows
the plaque turned on white: a perspective correction on a plain wall tone,
nothing generated or retouched. Run `bun run images` after changing it.
"""

import json
import math
from pathlib import Path

import cv2
import numpy as np
import potrace

ROOT = Path(__file__).resolve().parent.parent
ORIGINALS = ROOT / "images/originals/products"
OUT = ROOT / "src/data/cut-paths.gen.json"
# Only /cadouri-personalizate draws this one, so the home page doesn't load it
OUT_KEYCHAIN = ROOT / "src/data/cut-paths-breloc.gen.json"
# The priced pieces drawn to scale on /servicii: the shapes in a file of their
# own, so they don't hold up the text, and their sizes for the layout
OUT_PRICED = ROOT / "src/assets/cut-pieces.svg"
OUT_PRICED_SIZES = ROOT / "src/data/cut-pieces.gen.json"
# One heart, repeated into a series on /despre-noi
OUT_HEART = ROOT / "src/assets/inima.svg"
# The line drawings beside the photos in the first screen of /portofoliu: one
# file per photo, in the photo's own frame
OUT_DRAWINGS = ROOT / "src/assets/contururi"
FRONTAL = "placuta-adresa-plexiglas-negru-auriu-frontal.jpg"
CANVAS = 1200


def ellipse(k):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))


def load(name):
    image = cv2.imread(str(ORIGINALS / name))
    if image is None:
        raise SystemExit(f"Missing original: {name}")
    return image


def biggest(mask):
    _, labels, stats, _ = cv2.connectedComponentsWithStats(mask)
    return (labels == 1 + int(stats[1:, 4].argmax())).astype(np.uint8)


# Black acrylic on a light wall. The shadow along the left edge is nearly as
# dark as the acrylic, so the silhouette takes a lower threshold than the
# cut-outs, whose thin bridges need the higher one.
def floral_number():
    gray = cv2.cvtColor(load("numar-casa-plexiglas-negru-model-floral.jpg"), cv2.COLOR_BGR2GRAY)
    gray = cv2.GaussianBlur(gray, (0, 0), 1.2)

    def below(value):
        mask = cv2.morphologyEx((gray < value).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        return biggest(cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)))

    return below(95) & filled(below(60))


# Salmon acrylic on dark slate; the bokeh is outside the box
def love_cats():
    image = load("decor-love-pisici-plexiglas-roz.jpg")
    h, w = image.shape[:2]
    hue, sat, val = (c.astype(int) for c in cv2.split(cv2.cvtColor(image, cv2.COLOR_BGR2HSV)))
    pink = ((val > 120) & (sat > 40) & ((hue < 14) | (hue > 165))).astype(np.uint8)
    mask = np.zeros_like(pink)
    box = np.s_[int(0.3 * h) : int(0.7 * h), int(0.1 * w) : int(0.95 * w)]
    mask[box] = pink[box]
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    return biggest(cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)))


# The two-layer plaque: straighten it, place it on a plain wall, then take the
# openings of the black layer (gold plus the dark bevel around it).
def frontal_plaque():
    source = load("placuta-adresa-plexiglas-negru-auriu-1.png")
    corners = np.float32([(529.3, 15.1), (1061.0, 664.3), (519.1, 1048.6), (40.3, 248.3)])
    w, h = 1482, 988
    target = np.float32([(-9, -6), (w + 9, -6), (w + 9, h + 6), (-9, h + 6)])
    plaque = cv2.warpPerspective(
        source, cv2.getPerspectiveTransform(corners, target), (w, h), flags=cv2.INTER_CUBIC
    )

    cw, ch, pw = 1792, 2400, 1390
    ph = round(pw * h / w)
    x0, y0 = (cw - pw) // 2, (ch - ph) // 2
    yy, xx = np.mgrid[0:ch, 0:cw].astype(np.float32)
    light = 1 - 0.16 * (yy / ch) - 0.07 * (xx / cw)
    wall = np.stack([light * 206, light * 212, light * 217], -1)
    far = np.zeros((ch, cw), np.float32)
    far[y0 + 22 : y0 + ph + 26, x0 - 14 : x0 + pw - 8] = 1
    near = np.zeros_like(far)
    near[y0 + 8 : y0 + ph + 9, x0 - 6 : x0 + pw - 3] = 1
    shadow = np.maximum(
        cv2.GaussianBlur(far, (0, 0), 26) * 0.55, cv2.GaussianBlur(near, (0, 0), 7) * 0.6
    )
    scene = wall * (1 - shadow[..., None])
    # A little grain, so the smooth wall doesn't band after WebP compression
    scene += np.random.default_rng(1).normal(0, 1.1, scene.shape[:2])[..., None]
    piece = scene.copy()
    piece[y0 : y0 + ph, x0 : x0 + pw] = cv2.resize(plaque, (pw, ph), interpolation=cv2.INTER_AREA)
    edge = np.zeros((ch, cw), np.float32)
    edge[y0 : y0 + ph, x0 : x0 + pw] = 1
    edge = cv2.GaussianBlur(edge, (0, 0), 0.8)[..., None]
    scene = np.clip(scene * (1 - edge) + piece * edge, 0, 255).astype(np.uint8)
    cv2.imwrite(str(ORIGINALS / FRONTAL), scene, [cv2.IMWRITE_JPEG_QUALITY, 92])

    crop = scene[y0 : y0 + ph, x0 : x0 + pw]
    hue, sat, val = (c.astype(int) for c in cv2.split(cv2.cvtColor(crop, cv2.COLOR_BGR2HSV)))
    # The black layer reflects unevenly: fit its brightness, ignoring the text
    y, x = np.mgrid[0:ph, 0:pw].astype(np.float32)
    x, y = x.ravel() / pw, y.ravel() / ph
    terms = np.stack([np.ones_like(x), x, y, x * y, x * x, y * y], 1)
    v = val.ravel().astype(np.float32)
    keep = (v > 20) & (v < 80)
    for _ in range(5):
        fit = terms @ np.linalg.lstsq(terms[keep][::7], v[keep][::7], rcond=None)[0]
        keep = np.abs(v - fit) < 7
    level = fit.reshape(ph, pw)
    gold = (sat > 40) & (hue > 8) & (hue < 36) & (val > 70)
    cut = (gold | (val < level - 13) | (val > level + 45)).astype(np.uint8)
    # The two spacers are screws, not cuts
    band = np.s_[int(0.42 * ph) : int(0.57 * ph)]
    cut[band, : int(0.1 * pw)] = 0
    cut[band, int(0.9 * pw) :] = 0
    cut[:6] = cut[-6:] = 0
    cut[:, :6] = cut[:, -6:] = 0
    cut = cv2.morphologyEx(cut, cv2.MORPH_CLOSE, ellipse(7))
    cut = cv2.morphologyEx(cut, cv2.MORPH_OPEN, ellipse(7))
    for value, limit in ((1, 200), (0, 260)):  # drop specks, fill pinholes
        _, labels, stats, _ = cv2.connectedComponentsWithStats((cut == value).astype(np.uint8))
        for i in range(1, len(stats)):
            if stats[i, 4] < limit:
                cut[labels == i] = 1 - value
    mask = np.zeros((ch, cw), np.uint8)
    mask[y0 : y0 + ph, x0 : x0 + pw] = 1 - cut
    return mask


# White letters on salmon, on dark slate: the silhouette by brightness, the
# letters by how much less red they are than the layer under them
def name_keychain():
    image = load("breloc-nume-plexiglas-doua-straturi.jpg")
    h, w = image.shape[:2]
    light, red, _ = (c.astype(int) for c in cv2.split(cv2.cvtColor(image, cv2.COLOR_BGR2LAB)))
    box = np.s_[int(0.37 * h) : int(0.65 * h), int(0.09 * w) : int(0.88 * w)]
    piece = np.zeros((h, w), np.uint8)
    piece[box] = ((light > 150) & (red > 134))[box]
    piece = biggest(cv2.morphologyEx(piece, cv2.MORPH_OPEN, ellipse(5)))
    # Close the bright line along the lower edge; the only opening is the ring's
    piece = cv2.morphologyEx(piece, cv2.MORPH_CLOSE, ellipse(9))
    solid = filled(piece)
    ring = solid - piece
    ring[:, w // 4 :] = 0  # deep shadows under the letters drop out of the mask too
    hole = biggest(cv2.morphologyEx(ring, cv2.MORPH_OPEN, ellipse(15)))
    letters = ((red < 153) & (cv2.erode(piece, ellipse(15)) > 0)).astype(np.uint8)
    letters = cv2.morphologyEx(letters, cv2.MORPH_OPEN, ellipse(13))
    return filled(biggest(letters)), solid - cv2.morphologyEx(hole, cv2.MORPH_CLOSE, ellipse(31))


# --- Pieces drawn to scale (PriceScale in components/PriceHero.tsx) ---


def lab(name):
    return (c.astype(int) for c in cv2.split(cv2.cvtColor(load(name), cv2.COLOR_BGR2LAB)))


# Fills holes and drops specks smaller than `limit` pixels
def tidy(mask, limit):
    mask = mask.copy()
    for value in (1, 0):
        _, labels, stats, _ = cv2.connectedComponentsWithStats((mask == value).astype(np.uint8), connectivity=4)
        for i in range(1, len(stats)):
            if stats[i, 4] < limit:
                mask[labels == i] = 1 - value
    return mask


# The hanging ring, where the ribbon covers part of it
def ring(mask, center, outer, inner):
    cv2.circle(mask, center, outer, 1, cv2.FILLED)
    cv2.circle(mask, center, inner, 0, cv2.FILLED)
    return mask


# Salmon acrylic on dark slate, hanging by one corner
def hanging_heart():
    light, red, yellow = lab("ornament-craciun-inima-geometrica-roz.jpg")
    h, w = light.shape
    pink = np.zeros((h, w), np.uint8)
    box = np.s_[int(0.3 * h) : int(0.735 * h), int(0.2 * w) : int(0.8 * w)]
    pink[box] = ((light > 105) & (red > 145) & (red - yellow > -4))[box]
    # The left edge is in shadow
    left = np.s_[int(0.33 * h) : int(0.62 * h), int(0.215 * w) : int(0.25 * w)]
    pink[left] |= ((light > 70) & (red > 141) & (red - yellow > -8))[left].astype(np.uint8)
    # The ribbon covers a little of the top edge
    cv2.ellipse(pink, (742, 800), (98, 62), 14, 238, 300, 1, 17)
    return tidy(biggest(cv2.morphologyEx(pink, cv2.MORPH_CLOSE, ellipse(7))), 260)


# For its line drawing, a clean rim: what sticks out of the silhouette (the
# ribbon) goes, and the shaded upper left edge is closed
def drawn_heart():
    pink = hanging_heart()
    solid = filled(pink)
    h, w = solid.shape
    left = np.s_[:, : int(0.34 * w)]
    closed = solid.copy()
    closed[left] = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, ellipse(301))[left]
    clean = cv2.morphologyEx(closed, cv2.MORPH_OPEN, ellipse(111))
    tip = np.s_[int(0.68 * h) :, :]
    clean[tip] = solid[tip]
    rim = clean - cv2.erode(clean, ellipse(23))
    return clean & (pink | rim | (1 - solid))


# The same, turned upright by the line from its tip to its cleft
HEART_TIP, HEART_CLEFT = (642, 1726), (974, 1041)


def upright_turn(mask, scale=1):
    h, w = mask.shape
    tip, cleft = HEART_TIP, HEART_CLEFT
    angle = math.degrees(math.atan2(cleft[0] - tip[0], tip[1] - cleft[1]))
    turn = cv2.getRotationMatrix2D((w / 2, h / 2), angle, 1) * scale
    return turn, (w * scale, h * scale)


def geometric_heart():
    pink = hanging_heart()
    return cv2.warpAffine(pink * 255, *upright_turn(pink), flags=cv2.INTER_LINEAR) // 128


# The same piece redrawn, to be shown large (/despre-noi): tracing blurs its
# straight struts. The joints were measured on the photo, in 0.8 of its pixels
# from (300, 700); letters are joints, pairs are points on the rim or on another
# strut.
JOINTS = {
    "A": (192, 245), "B": (395, 180), "C": (258, 385), "D": (143, 487), "E": (257, 598),
    "F": (290, 478), "G": (390, 445), "H": (512, 330), "I": (440, 580), "J": (525, 515),
    "K": (605, 352), "L": (640, 540), "M": (758, 440), "N": (707, 628), "O": (418, 700),
    "P": (566, 712), "Q": (537, 280), "R": (290, 762), "T": (308, 46), "U": (668, 246),
}
STRUTS = [
    *("AB AD AC AT TB BQ BH CD CF CG FD FG FE FI ED EI ER EO GH GJ GI HJ HK KJ KQ KM KL UM".split()),
    *("ML MN NL NP LJ LP JP JI IP IO OR OP".split()),
    *[("A", p) for p in ((205, 82), (146, 138), (108, 200), (82, 340), (300, 275))],
    *[("B", p) for p in ((448, 98), (526, 200), (375, 270))],
    *[("C", p) for p in ((170, 370), (320, 345))],
    *[("E", p) for p in ((160, 622), (335, 515))],
    *[("H", p) for p in ((420, 308), (573, 412))],
    *[("I", p) for p in ((340, 640), (457, 482))],
    *[("M", p) for p in ((786, 286), (884, 450), (635, 445), (850, 598))],
    *[("N", p) for p in ((856, 588), (816, 530), (684, 748))],
    *[("P", p) for p in ((498, 800), (680, 750))],
    *[("O", p) for p in ((500, 796), (412, 806))],
    *[("R", p) for p in ((172, 632), (470, 812), (275, 820))],
    ("D", (92, 470)), ("G", (372, 360)), ("K", (652, 244)), ("L", (553, 605)),
    ("U", (683, 388)), ("T", (310, 206)), ("J", (450, 402)), ((613, 625), (632, 668)), ((490, 708), (498, 796)),
]


def whole_heart():
    k = 3  # drawn this much larger than the photo, so the edges come out straight
    pink = filled(drawn_heart())
    turn, size = upright_turn(pink, k)
    at = lambda x, y: tuple(int(round(v)) for v in turn @ np.array([x, y, 1.0]))
    joint = lambda p: at(*(v / 0.8 + o for v, o in zip(JOINTS[p] if isinstance(p, str) else p, (300, 700))))

    outer = cv2.warpAffine(pink.astype(np.float32), turn, size, flags=cv2.INTER_LINEAR)
    axis = at(*HEART_TIP)[0]
    side = min(axis, size[0] - axis)
    right = outer[:, axis : axis + side]
    # The left edge is in shadow and under the ribbon: the right one, mirrored
    outer = cv2.GaussianBlur(np.hstack([right[:, ::-1], right]), (0, 0), 14 * k)
    solid = np.zeros((size[1], size[0]), np.uint8)
    solid[:, axis - side : axis + side] = outer > 0.5

    drawn = np.zeros_like(solid)
    for a, b in STRUTS:
        cv2.line(drawn, joint(a), joint(b), 1, 20 * k)
    # The small solid heart hangs straight, as in the photo
    t = np.linspace(0, 2 * np.pi, 180)
    x, y = 16 * np.sin(t) ** 3, 13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)
    shape = [joint((349 + u * 5.25, 306 - v * 5.25)) for u, v in zip(x, y)]
    cv2.fillPoly(drawn, [np.int32(shape)], 1)
    rim = solid - cv2.erode(solid, ellipse(19), iterations=6)
    whole = cv2.resize(solid & (drawn | rim), None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
    return cv2.morphologyEx(whole, cv2.MORPH_CLOSE, ellipse(13))


def red_globe():
    light, red, _ = lab("glob-craciun-cu-nume-personalizat.jpg")
    mask = cv2.morphologyEx(((red > 150) & (light > 45)).astype(np.uint8), cv2.MORPH_CLOSE, ellipse(5))
    mask = biggest(cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)))
    return ring(tidy(mask, 200), (897, 607), 84, 39)


# Light plywood in front of lights of the same hue: the wood is brighter and
# less saturated, except inside the tree, which is in shadow
def plywood_globe():
    name = "glob-craciun-lemn-craiova-brad.jpg"
    light, _, _ = lab(name)
    sat = cv2.cvtColor(load(name), cv2.COLOR_BGR2HSV)[..., 1].astype(int)
    h, w = light.shape
    y, x = np.mgrid[0:h, 0:w]
    aside = abs(x - 0.492 * w)
    tree = (aside < (y - 0.4 * h) * 0.62) & (y > 0.4 * h) & (y < 0.735 * h) & (aside < 0.155 * w)
    wood = np.where(tree, light > 95, (light > 150) & (sat < 130))
    mask = np.zeros((h, w), np.uint8)
    box = np.s_[int(0.25 * h) : int(0.77 * h), int(0.17 * w) : int(0.8 * w)]
    mask[box] = wood[box]
    mask = biggest(cv2.morphologyEx(mask, cv2.MORPH_CLOSE, ellipse(5)))
    return ring(tidy(mask, 260), (876, 706), 88, 48)


# One path per piece, `unit` drawing units to the centimetre, as large as fits
# in its published size with the proportions of the photo: a globe's 9 × 9 cm
# includes its ring. `smooth`: blur in photo pixels before tracing.
def to_scale(mask, width, height, unit=40, smooth=5.0, turdsize=14):
    y, x = np.nonzero(mask)
    crop = mask[y.min() : y.max() + 1, x.min() : x.max() + 1]
    scale = min(width / crop.shape[1], height / crop.shape[0])
    cm = [round(side * scale, 1) for side in (crop.shape[1], crop.shape[0])]
    size = tuple(round(side * unit) for side in cm)
    # Traced at twice the size, on a margin
    crop = cv2.GaussianBlur(np.pad(crop.astype(np.float32), 24, mode="edge"), (0, 0), smooth)[24:-24, 24:-24]
    big = np.pad(cv2.resize(crop, (size[0] * 2, size[1] * 2), interpolation=cv2.INTER_LINEAR), 8)
    traced = potrace.Bitmap(~(big > 0.5)).trace(turdsize=turdsize * 4, alphamax=1.15, opttolerance=0.8)
    at = lambda point: ((point.x - 8) / 2, (point.y - 8) / 2)
    paths = []
    for curve in traced:
        commands = [("M", [at(curve.start_point)])]
        for part in curve.segments:
            if part.is_corner:
                commands += [("L", [at(part.c)]), ("L", [at(part.end_point)])]
            else:
                commands.append(("C", [at(part.c1), at(part.c2), at(part.end_point)]))
        paths.append(relative_path(commands))
    return {"cm": cm, "width": size[0], "height": size[1], "d": "".join(paths)}


def filled(mask):
    outlines, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    return cv2.drawContours(np.zeros_like(mask), outlines, -1, 1, cv2.FILLED)


def contours(mask, min_area):
    h, w = mask.shape
    smooth = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 2.2) > 0.5
    height = round(h * CANVAS / w)
    small = cv2.resize(smooth.astype(np.uint8) * 255, (CANVAS, height), interpolation=cv2.INTER_AREA)
    # potracer traces the False cells of a boolean array
    traced = potrace.Bitmap(~(small > 127)).trace(turdsize=60, alphamax=1.1, opttolerance=0.9)

    result = []
    for curve in traced:
        at = (curve.start_point.x, curve.start_point.y)
        commands, corners, length = [("M", [at])], [at], 0.0
        for segment in curve.segments:
            end = (segment.end_point.x, segment.end_point.y)
            if segment.is_corner:
                for point in ((segment.c.x, segment.c.y), end):
                    commands.append(("L", [point]))
                    length += math.dist(at, point)
                    at = point
                    corners.append(at)
            else:
                p1, p2 = (segment.c1.x, segment.c1.y), (segment.c2.x, segment.c2.y)
                commands.append(("C", [p1, p2, end]))
                previous = at
                for t in np.linspace(0, 1, 17)[1:]:
                    k = ((1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t**3)
                    point = tuple(sum(c * p[i] for c, p in zip(k, (at, p1, p2, end))) for i in (0, 1))
                    length += math.dist(previous, point)
                    previous = point
                at = end
                corners.append(at)
        area = cv2.contourArea(np.float32(corners))
        result.append({"commands": commands, "length": length, "area": area, "start": corners[0]})

    result.sort(key=lambda c: -c["area"])
    outline, rest = result[0], [c for c in result[1:] if c["area"] > min_area]
    order, at = [], (0, 0)
    while rest:
        nearest = min(rest, key=lambda c: math.dist(at, c["start"]))
        rest.remove(nearest)
        order.append(nearest)
        at = nearest["start"]
    order.append(outline)
    return {
        "height": height,
        "paths": [relative_path(c["commands"]) for c in order],
        "lengths": [round(c["length"]) for c in order],
    }


# Whole units (a third of a CSS pixel on the largest stage), relative commands
def relative_path(commands):
    out, cx, cy = "", 0, 0
    for name, points in commands:
        points = [(round(x), round(y)) for x, y in points]
        if name == "M":
            out += f"M{points[0][0]} {points[0][1]}"
        else:
            numbers = [n for x, y in points for n in (x - cx, y - cy)]
            out += name.lower() + str(numbers[0])
            out += "".join(str(n) if n < 0 else f" {n}" for n in numbers[1:])
        cx, cy = points[-1]
    return out + "z"


if __name__ == "__main__":
    pieces = {
        "numar": contours(floral_number(), 150),
        "placuta": contours(frontal_plaque(), 60),
        "love": contours(love_cats(), 150),
    }
    OUT.write_text(json.dumps(pieces, indent=1) + "\n")
    letters, piece = (contours(mask, 400) for mask in name_keychain())
    keychain = {
        "height": piece["height"],
        "paths": letters["paths"] + piece["paths"],
        "lengths": letters["lengths"] + piece["lengths"],
    }
    OUT_KEYCHAIN.write_text(json.dumps(keychain, indent=1) + "\n")
    plaque = frontal_plaque()
    # At this size the thin line between number and street is drawn straight
    y, x = np.nonzero(plaque)
    top, left, h, w = y.min(), x.min(), np.ptp(y), np.ptp(x)
    band = np.s_[top + int(0.6 * h) : top + int(0.69 * h), left + int(0.02 * w) : left + int(0.98 * w)]
    line = np.argwhere(plaque[band] == 0)
    plaque[band] = 1
    y, x = line.mean(0)[0] + top + int(0.6 * h), line[:, 1] + left + int(0.02 * w)
    plaque[round(y) - 5 : round(y) + 5, x.min() : x.max()] = 0
    priced = {
        "placuta": to_scale(plaque, 30, 20, unit=16, smooth=6.0),
        "love": to_scale(love_cats(), 14, 6),
        "inima": to_scale(geometric_heart(), 6, 5, smooth=4.0),
        "glob": to_scale(red_globe(), 9, 9, smooth=4.0),
        "globLemn": to_scale(plywood_globe(), 9, 9, smooth=3.0),
    }
    symbols = "\n".join(
        f'<symbol id="{name}" viewBox="0 0 {piece["width"]} {piece["height"]}" overflow="visible">'
        f'<path pathLength="1" fill-rule="evenodd" d="{piece["d"]}"/></symbol>'
        for name, piece in priced.items()
    )
    OUT_PRICED.write_text(f'<svg xmlns="http://www.w3.org/2000/svg">\n{symbols}\n</svg>\n')
    sizes = {name: {k: piece[k] for k in ("cm", "width", "height")} for name, piece in priced.items()}
    OUT_PRICED_SIZES.write_text(json.dumps(sizes, indent=1) + "\n")
    OUT_DRAWINGS.mkdir(exist_ok=True)
    drawings = {
        "numar": pieces["numar"],
        "breloc": keychain,
        "placuta": pieces["placuta"],
        "love": pieces["love"],
        "inima": contours(drawn_heart(), 150),
        "glob": contours(red_globe(), 100),
    }
    for name, piece in drawings.items():
        (OUT_DRAWINGS / f"{name}.svg").write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {CANVAS} {piece["height"]}" '
            f'width="{CANVAS}" height="{piece["height"]}" fill="none" stroke="#f59e0b" '
            f'stroke-width="7" stroke-linejoin="round"><path d="{"".join(piece["paths"])}"/></svg>\n'
        )
    heart = to_scale(whole_heart(), 6, 5, unit=160, smooth=4.0)
    gap = 56  # around it, so half-way to the next one
    OUT_HEART.write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-gap} {-gap} {heart["width"] + 2 * gap} {heart["height"] + 2 * gap}" '
        f'width="{heart["width"] + 2 * gap}" height="{heart["height"] + 2 * gap}"><path fill="#f29d93" fill-rule="evenodd" '
        f'd="{heart["d"]}"/></svg>\n'
    )
    for name, piece in priced.items():
        print(f"{name}: {piece['cm']} cm, {len(piece['d'])} bytes")
    for name, piece in {**pieces, "breloc": keychain}.items():
        size = sum(len(d) for d in piece["paths"])
        print(f"{name}: {len(piece['paths'])} contours, {size} bytes")

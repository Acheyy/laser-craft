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


# Black acrylic on a light wall
def floral_number():
    gray = cv2.cvtColor(load("numar-casa-plexiglas-negru-model-floral.jpg"), cv2.COLOR_BGR2GRAY)
    mask = (cv2.GaussianBlur(gray, (0, 0), 1.2) < 95).astype(np.uint8)
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    return biggest(cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)))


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
    for name, piece in pieces.items():
        size = sum(len(d) for d in piece["paths"])
        print(f"{name}: {len(piece['paths'])} contours, {size} bytes")

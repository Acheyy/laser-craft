# /// script
# requires-python = ">=3.10"
# dependencies = ["shapely>=2.1"]
# ///
"""Draws the map of Romania on /contact (components/DeliveryMap.tsx).

Run: uv run scripts/romania-map.py [ne_10m_admin_1_states_provinces.geojson]

The borders are Natural Earth's 1:10m counties (public domain); without a file
they are downloaded. Output, 1000 units wide:
- src/assets/romania.svg: the plywood sheet with the counties engraved on it
- src/data/romania.gen.json: the outline and Dolj, which the page animates, and
  where the towns are.
"""

import json
import math
import sys
import urllib.request
from pathlib import Path

import shapely
from shapely.geometry import Polygon, shape
from shapely.ops import linemerge

ROOT = Path(__file__).resolve().parent.parent
SOURCE = (
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/"
    "geojson/ne_10m_admin_1_states_provinces.geojson"
)
WIDTH = 1000
TOLERANCE = 3  # units; about 2 km

# Longitude, latitude. Only Craiova is named on the drawing.
TOWNS = {
    "Craiova": (23.7949, 44.3302),
    "Timișoara": (21.2087, 45.7489),
    "Oradea": (21.9189, 47.0465),
    "Baia Mare": (23.5684, 47.6567),
    "Cluj-Napoca": (23.5914, 46.7712),
    "Suceava": (26.2556, 47.6514),
    "Iași": (27.6014, 47.1585),
    "Brașov": (25.6012, 45.6427),
    "Galați": (28.0575, 45.4353),
    "București": (26.1025, 44.4268),
    "Constanța": (28.6348, 44.1598),
}


def load():
    if len(sys.argv) > 1:
        data = json.loads(Path(sys.argv[1]).read_text())
    else:
        with urllib.request.urlopen(SOURCE) as response:
            data = json.load(response)
    return {
        f["properties"]["iso_3166_2"]: shape(f["geometry"])
        for f in data["features"]
        if f["properties"].get("iso_a2") == "RO"
    }


counties = load()
assert len(counties) == 42, len(counties)
west, south, east, north = shapely.union_all(list(counties.values())).bounds
squeeze = math.cos(math.radians((south + north) / 2))
scale = WIDTH / ((east - west) * squeeze)


def project(points):
    return [((x - west) * squeeze * scale, (north - y) * scale) for x, y in points]


codes = list(counties)
shapes = [shapely.transform(counties[code], project) for code in codes]
# The neighbours keep sharing their borders, so nothing gapes or overlaps
shapes = [shapely.set_precision(g, 1) for g in shapely.coverage_simplify(shapes, TOLERANCE)]
by_code = dict(zip(codes, shapes))
land = shapely.union_all(shapes)
land = max(land.geoms, key=lambda g: g.area) if land.geom_type != "Polygon" else land
# The lagoons by the sea: slits thinner than the laser line are closed
land = Polygon(land.buffer(7).buffer(-14).buffer(7).simplify(0.8).exterior)
height = math.ceil(land.bounds[3])


def path(line, closed=False):
    points = [(round(x), round(y)) for x, y in line.coords]
    if closed:
        points = points[:-1]
    out, last = [], None
    for x, y in points:
        if last is None:
            out.append(f"M{x} {y}l")
        elif (x, y) != last:
            dx, dy = x - last[0], y - last[1]
            out.append(f"{dx if dx < 0 or out[-1].endswith('l') else f' {dx}'}{dy if dy < 0 else f' {dy}'}")
        last = (x, y)
    return "".join(out) + ("z" if closed else "")


# Only the lines two counties share: the coast and the lagoons are no borders
shared = [a.intersection(b) for i, a in enumerate(shapes) for b in shapes[i + 1 :] if a.intersects(b)]
shared = shapely.union_all([line for g in shared for line in getattr(g, "geoms", [g]) if line.geom_type == "LineString"])
borders = linemerge(shared)
engraved = "".join(path(g) for g in getattr(borders, "geoms", [borders]) if g.length > 12)
outline = path(land.exterior, closed=True)
dolj = path(by_code["RO-DJ"].exterior, closed=True)

svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {height}" width="{WIDTH}" height="{height}"><defs><linearGradient id="w" x1="0" y1="0" x2="1" y2=".25"><stop stop-color="#f1d7ab"/><stop offset=".5" stop-color="#e3bf87"/><stop offset="1" stop-color="#eecf9e"/></linearGradient><pattern id="g" width="34" height="{height}" patternUnits="userSpaceOnUse" patternTransform="rotate(1.2)"><path d="M7 0v{height}M16 0v{height}M29 0v{height}" stroke="#b07a3a" stroke-opacity=".16" stroke-width="1.6"/></pattern><clipPath id="c"><path d="{outline}"/></clipPath></defs><path d="{outline}" fill="url(#w)"/><path d="{outline}" fill="url(#g)"/><g clip-path="url(#c)"><path d="{engraved}" fill="none" stroke="#7a4a1c" stroke-opacity=".55" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="{outline}" fill="none" stroke="#6b3f17" stroke-opacity=".7" stroke-width="7" stroke-linejoin="round"/></g></svg>
"""
(ROOT / "src/assets/romania.svg").write_text(svg)
towns = {name: [round(v) for v in project([point])[0]] for name, point in TOWNS.items()}
(ROOT / "src/data/romania.gen.json").write_text(
    json.dumps({"width": WIDTH, "height": height, "outline": outline, "dolj": dolj, "towns": towns}, ensure_ascii=False)
    + "\n"
)
print(f"{WIDTH}x{height}, outline {len(outline)}, dolj {len(dolj)}, svg {len(svg)} bytes")

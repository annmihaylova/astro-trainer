"""Build src/data/theorySky.json: a small star map for the theory figures.

Figures on /nabla/theory need only bright stars and constellation lines,
so they use this file instead of the full 2 MB catalogue.

Run from the repository root:
    python scripts/build_theory_sky.py
"""

import json
import math
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAGNITUDE_LIMIT = 4.0
MATCH_RADIUS_DEG = 0.3


def separation_deg(first, second):
    ra1, dec1, ra2, dec2 = map(math.radians, (*first, *second))
    cosine = (
        math.sin(dec1) * math.sin(dec2)
        + math.cos(dec1) * math.cos(dec2) * math.cos(ra1 - ra2)
    )
    return math.degrees(math.acos(max(-1.0, min(1.0, cosine))))


def main():
    public = ROOT / "public" / "skycharts"
    catalog = json.loads((public / "stars.json").read_text("utf-8"))
    reference = json.loads(
        (public / "stellarium-modern.json").read_text("utf-8"))

    # Asterism vertices first: line indexes point at them.
    stars = []
    index_by_hip = {}
    used = {
        hip
        for constellation in reference["constellations"]
        for line in constellation["lines"]
        for hip in line
    }
    for hip, ra, dec, magnitude in reference["stars"]:
        if hip in used:
            index_by_hip[hip] = len(stars)
            stars.append([round(ra, 2), round(dec, 2), round(magnitude, 1)])

    # Then bright stars that belong to no figure.
    for star in catalog:
        position = (star["raDeg"], star["decDeg"])
        if star["magnitude"] > MAGNITUDE_LIMIT:
            continue
        if all(separation_deg(position, known[:2]) > MATCH_RADIUS_DEG
               for known in stars):
            stars.append([round(position[0], 2), round(position[1], 2),
                          round(star["magnitude"], 1)])

    lines = {
        constellation["iau"]: [
            [index_by_hip[hip] for hip in line if hip in index_by_hip]
            for line in constellation["lines"]
        ]
        for constellation in reference["constellations"]
    }

    target = ROOT / "src" / "data" / "theorySky.json"
    target.write_text(
        json.dumps({"stars": stars, "lines": lines},
                   separators=(",", ":")) + "\n",
        "utf-8", newline="\n")
    print(len(stars), "stars,", target.stat().st_size, "bytes")


if __name__ == "__main__":
    main()

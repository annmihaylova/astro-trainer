"""Build the static reference data for the sky-chart trainer.

The frontend used to download these files from raw.githubusercontent.com
on every visit (several MB, and nothing worked offline). This script
downloads the same pinned sources once, keeps only what the app needs
and writes compact JSON into public/skycharts/:

* stellarium-modern.json -- constellation figures of the Stellarium
  "modern" sky culture (HIP numbers) plus position and magnitude of
  exactly the HIP stars those figures reference;
* constellation-boundaries.json -- IAU constellation boundaries.

Parsing mirrors the TypeScript parsers that used to run in the browser
(stellariumReference.ts and constellationBoundaries.ts), so the bound
reference the app builds at runtime stays identical.

Usage (stdlib only):

    python scripts/build_skychart_reference.py
    python scripts/build_skychart_reference.py --cache-dir .cache/skycharts
"""

from __future__ import annotations

import argparse
import json
import math
import re
import urllib.request
from pathlib import Path
from typing import Any


# Pinned sources: the constellation figures must not change by themselves
# when upstream is updated. v25.1 is the last release with the familiar
# figures (identical to 24.4, which the owner uses); 25.2 redrew Hya, Mon,
# Ori, Psc and Ser.
STELLARIUM_MODERN_URL = (
    "https://raw.githubusercontent.com/"
    "Stellarium/stellarium/"
    "v25.1/skycultures/modern/index.json"
)
# Newer figures are accepted by the grader as well, but never drawn.
STELLARIUM_ALTERNATIVE_URLS = [
    "https://raw.githubusercontent.com/"
    "Stellarium/stellarium/"
    f"{version}/skycultures/modern/index.json"
    for version in ("v26.2", "v26.3")
]
D3_CELESTIAL_COMMIT = "7e720a3de062059d4c5400a379146a601d9010e0"
HIPPARCOS_STARS_URL = (
    "https://raw.githubusercontent.com/"
    f"ofrohn/d3-celestial/{D3_CELESTIAL_COMMIT}/"
    "data/stars.8.json"
)
CONSTELLATION_BOUNDARIES_URL = (
    "https://raw.githubusercontent.com/"
    f"ofrohn/d3-celestial/{D3_CELESTIAL_COMMIT}/"
    "data/constellations.bounds.json"
)

# Figures of the IAU / Sky & Telescope charts, also accepted by the grader.
CONSTELLATION_LINES_URL = (
    "https://raw.githubusercontent.com/"
    f"ofrohn/d3-celestial/{D3_CELESTIAL_COMMIT}/"
    "data/constellations.lines.json"
)

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUTPUT_DIR = PROJECT_ROOT / "public" / "skycharts"

IAU_ID_PATTERN = re.compile(r"CON\s+\S+\s+([A-Za-z0-9]{3})")


def download_json(url: str, cache_dir: Path | None) -> Any:
    # The whole URL: different Stellarium versions share the file name.
    cache_path = (
        cache_dir / re.sub(r"[^\w.-]+", "_", url)
        if cache_dir is not None
        else None
    )

    if cache_path is not None and cache_path.exists():
        raw = cache_path.read_bytes()
    else:
        print(f"Downloading {url}")
        with urllib.request.urlopen(url, timeout=120) as response:
            raw = response.read()

        if cache_path is not None:
            cache_path.parent.mkdir(parents=True, exist_ok=True)
            cache_path.write_bytes(raw)

    return json.loads(raw.decode("utf-8"))


# --- JS-compatible value checks -------------------------------------------

def finite_number(value: Any) -> float | int | None:
    # typeof value === 'number' && Number.isFinite(value)
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None

    return value if math.isfinite(value) else None


def positive_integer(value: Any) -> int | None:
    number = finite_number(value)

    if not number or not float(number).is_integer() or number <= 0:
        return None

    return int(number)


def js_normalized_ra_deg(value: float) -> float:
    # ((value % 360) + 360) % 360 with JS remainder semantics.
    return math.fmod(math.fmod(value, 360.0) + 360.0, 360.0)


# --- Stellarium modern sky culture ----------------------------------------

def parse_stellarium_lines(value: Any) -> list[list[int]]:
    if not isinstance(value, list):
        return []

    lines: list[list[int]] = []

    for raw_line in value:
        if not isinstance(raw_line, list):
            continue

        # IAU figures use HIP numbers. String Gaia ids that appear in
        # additional asterisms are intentionally skipped.
        hips = [
            hip
            for hip in (positive_integer(item) for item in raw_line)
            if hip is not None
        ]

        if len(hips) >= 2:
            lines.append(hips)

    return lines


def parse_iau_code(raw: dict[str, Any]) -> str | None:
    if isinstance(raw.get("iau"), str):
        return raw["iau"]

    raw_id = raw.get("id")

    if not isinstance(raw_id, str):
        return None

    match = IAU_ID_PATTERN.fullmatch(raw_id)
    return match.group(1) if match else None


def parse_constellations(value: Any) -> list[dict[str, Any]]:
    if not isinstance(value, dict) or not isinstance(
        value.get("constellations"), list
    ):
        raise RuntimeError("Stellarium data has no constellation list.")

    constellations: list[dict[str, Any]] = []

    for raw in value["constellations"]:
        if not isinstance(raw, dict):
            continue

        iau = parse_iau_code(raw)
        lines = parse_stellarium_lines(raw.get("lines"))

        if not iau or not lines:
            continue

        common_name = raw.get("common_name")
        common_name = common_name if isinstance(common_name, dict) else {}
        native = common_name.get("native")
        english = common_name.get("english")
        name = (
            native if isinstance(native, str)
            else english if isinstance(english, str)
            else iau
        )

        constellations.append({
            "iau": iau,
            "name": name,
            "lines": lines,
        })

    if not constellations:
        raise RuntimeError("Could not parse Stellarium constellation lines.")

    return constellations


def required_hip_ids(constellations: list[dict[str, Any]]) -> list[int]:
    # Same insertion order as the Set the app builds: the greedy
    # catalogue binding depends on it.
    ordered: dict[int, None] = {}

    for constellation in constellations:
        for line in constellation["lines"]:
            for hip in line:
                ordered.setdefault(hip, None)

    return list(ordered)


def parse_hipparcos_stars(
    value: Any,
    required: set[int],
) -> dict[int, list[float | int]]:
    if not isinstance(value, dict) or not isinstance(
        value.get("features"), list
    ):
        raise RuntimeError("Hipparcos catalogue has no feature list.")

    stars: dict[int, list[float | int]] = {}

    for feature in value["features"]:
        if not isinstance(feature, dict):
            continue

        hip = positive_integer(feature.get("id"))

        if hip is None or hip not in required:
            continue

        geometry = feature.get("geometry")
        coordinates = (
            geometry.get("coordinates")
            if isinstance(geometry, dict)
            else None
        )
        coordinates = coordinates if isinstance(coordinates, list) else []
        longitude = finite_number(
            coordinates[0] if len(coordinates) > 0 else None
        )
        declination = finite_number(
            coordinates[1] if len(coordinates) > 1 else None
        )
        properties = feature.get("properties")
        magnitude = finite_number(
            properties.get("mag")
            if isinstance(properties, dict)
            else None
        )

        if longitude is None or declination is None or magnitude is None:
            continue

        stars[hip] = [
            hip,
            js_normalized_ra_deg(float(longitude)),
            declination,
            magnitude,
        ]

    missing = sorted(required - stars.keys())

    if missing:
        raise RuntimeError(
            f"No coordinates for {len(missing)} constellation vertices: "
            f"{missing[:10]}"
        )

    return stars


def line_segments(lines: list[list[int]]) -> set[frozenset[int]]:
    return {
        frozenset(pair)
        for line in lines
        for pair in zip(line, line[1:])
        if pair[0] != pair[1]
    }


def parse_atlas_figures(
    lines_value: Any,
    stars_value: Any,
) -> list[dict[str, Any]]:
    """Figures given by coordinates, turned into HIP numbers.

    A vertex is the brightest star next to the given point, so that one
    component of a wide pair does not split a figure in two.
    """
    stars = [
        (
            js_normalized_ra_deg(float(star["geometry"]["coordinates"][0])),
            float(star["geometry"]["coordinates"][1]),
            float(star["properties"]["mag"]),
            int(star["id"]),
        )
        for star in stars_value["features"]
        if float(star["properties"]["mag"]) <= 7
    ]

    def nearest_hip(point: list[float]) -> int:
        ra_deg = js_normalized_ra_deg(float(point[0]))
        dec_deg = float(point[1])
        scale = math.cos(math.radians(dec_deg))
        best = min(
            (
                math.hypot(
                    ((star_ra - ra_deg + 540) % 360 - 180) * scale,
                    star_dec - dec_deg,
                ) * 10 + magnitude * 0.2,
                hip,
            )
            for star_ra, star_dec, magnitude, hip in stars
            if abs(star_dec - dec_deg) < 0.5
        )

        return best[1]

    # Serpens comes as two features, the head and the tail: one figure here.
    figures: dict[str, list[list[int]]] = {}
    for feature in lines_value["features"]:
        figures.setdefault(feature["id"].strip(), []).extend(
            [nearest_hip(point) for point in line]
            for line in feature["geometry"]["coordinates"]
        )

    return [{"iau": iau, "lines": lines} for iau, lines in figures.items()]


def build_alternatives(
    constellations: list[dict[str, Any]],
    cache_dir: Path | None,
) -> list[dict[str, Any]]:
    """Other published figures that differ from the main ones."""
    known = {
        item["iau"]: [line_segments(item["lines"])]
        for item in constellations
    }
    alternatives: list[dict[str, Any]] = []

    figure_sets = [
        parse_constellations(download_json(url, cache_dir))
        for url in STELLARIUM_ALTERNATIVE_URLS
    ]
    figure_sets.append(parse_atlas_figures(
        download_json(CONSTELLATION_LINES_URL, cache_dir),
        download_json(HIPPARCOS_STARS_URL, cache_dir),
    ))

    for figures in figure_sets:
        for item in figures:
            segments = line_segments(item["lines"])
            seen = known.setdefault(item["iau"], [])

            if segments not in seen:
                seen.append(segments)
                alternatives.append({
                    "iau": item["iau"],
                    "lines": item["lines"],
                })

    return alternatives


def build_stellarium_reference(cache_dir: Path | None) -> dict[str, Any]:
    constellations = parse_constellations(
        download_json(STELLARIUM_MODERN_URL, cache_dir),
    )
    alternatives = build_alternatives(constellations, cache_dir)
    required = required_hip_ids(constellations + alternatives)
    stars = parse_hipparcos_stars(
        download_json(HIPPARCOS_STARS_URL, cache_dir),
        set(required),
    )

    return {
        "sources": [
            STELLARIUM_MODERN_URL,
            *STELLARIUM_ALTERNATIVE_URLS,
            CONSTELLATION_LINES_URL,
            HIPPARCOS_STARS_URL,
        ],
        "constellations": constellations,
        "alternatives": alternatives,
        # [hip, raDeg, decDeg, magnitude]
        "stars": [stars[hip] for hip in sorted(stars)],
    }


# --- IAU constellation boundaries -----------------------------------------

def parse_boundary_ring(value: Any) -> list[float | int] | None:
    if not isinstance(value, list):
        return None

    flat: list[float | int] = []

    for point in value:
        if not isinstance(point, list):
            continue

        ra_deg = finite_number(point[0] if len(point) > 0 else None)
        dec_deg = finite_number(point[1] if len(point) > 1 else None)

        if ra_deg is None or dec_deg is None:
            continue

        flat.extend((ra_deg, min(90, max(-90, dec_deg))))

    return flat if len(flat) >= 6 else None


def parse_boundary_polygon(value: Any) -> list[list[float | int]] | None:
    if not isinstance(value, list):
        return None

    rings = [
        ring
        for ring in (parse_boundary_ring(item) for item in value)
        if ring is not None
    ]

    return rings or None


def parse_geometry(value: Any) -> list[list[list[float | int]]]:
    if not isinstance(value, dict) or not isinstance(value.get("type"), str):
        return []

    if value["type"] == "Polygon":
        polygon = parse_boundary_polygon(value.get("coordinates"))
        return [polygon] if polygon is not None else []

    if value["type"] == "MultiPolygon" and isinstance(
        value.get("coordinates"), list
    ):
        return [
            polygon
            for polygon in (
                parse_boundary_polygon(item)
                for item in value["coordinates"]
            )
            if polygon is not None
        ]

    return []


def build_constellation_boundaries(cache_dir: Path | None) -> dict[str, Any]:
    value = download_json(CONSTELLATION_BOUNDARIES_URL, cache_dir)

    if not isinstance(value, dict) or not isinstance(
        value.get("features"), list
    ):
        raise RuntimeError("Boundary data has no feature list.")

    boundaries: list[dict[str, Any]] = []

    for feature in value["features"]:
        if not isinstance(feature, dict) or not isinstance(
            feature.get("id"), str
        ):
            continue

        polygons = parse_geometry(feature.get("geometry"))

        if not polygons:
            continue

        boundaries.append({
            "iau": feature["id"].strip().upper(),
            # Each ring is flat: [ra0, dec0, ra1, dec1, ...].
            "polygons": polygons,
        })

    if not boundaries:
        raise RuntimeError("Could not parse IAU constellation boundaries.")

    return {
        "source": CONSTELLATION_BOUNDARIES_URL,
        "boundaries": boundaries,
    }


def write_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(data, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print(f"Saved {path} ({path.stat().st_size / 1024:.1f} KiB)")


def main() -> None:
    parser = argparse.ArgumentParser(
        description=(
            "Download the pinned Stellarium and d3-celestial data and "
            "write compact sky-chart reference JSON for the frontend."
        ),
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=DEFAULT_OUTPUT_DIR,
        help="Where to write the JSON files (default: public/skycharts)",
    )
    parser.add_argument(
        "--cache-dir",
        type=Path,
        default=None,
        help="Optional directory to keep the downloaded source files",
    )
    args = parser.parse_args()

    reference = build_stellarium_reference(args.cache_dir)
    boundaries = build_constellation_boundaries(args.cache_dir)

    write_json(args.output_dir / "stellarium-modern.json", reference)
    write_json(args.output_dir / "constellation-boundaries.json", boundaries)

    print(
        f"{len(reference['constellations'])} constellations, "
        f"{len(reference['stars'])} HIP stars, "
        f"{len(boundaries['boundaries'])} boundaries"
    )


if __name__ == "__main__":
    main()

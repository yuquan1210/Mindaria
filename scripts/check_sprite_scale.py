"""Measure staged pixel world sprites and build an equal-scale review sheet."""

import argparse
from dataclasses import dataclass
from hashlib import sha256
import json
from math import isfinite
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


REPORT_SOURCE = "Mindraft visible-sprite preflight v1"


@dataclass
class Sprite:
    name: str
    image: Image.Image
    visible: tuple[int, int]
    digest: str


def manifest(directory):
    return json.loads((directory / "assets_manifest.json").read_text(encoding="utf-8"))


def read_sprite(directory, name, entry, expected, *, first_frame=False):
    filename = entry["src"]
    if Path(filename).name != filename:
        raise ValueError(f"{name}: expected a local PNG filename")
    path = (directory / filename).resolve(strict=True)
    if not path.is_relative_to(directory):
        raise ValueError(f"{name}: PNG is outside the assets directory")
    data = path.read_bytes()
    with Image.open(path) as source:
        if source.format != "PNG" or source.size != expected:
            raise ValueError(f"{name}: {source.format} {source.size}, expected PNG {expected}")
        image = source.convert("RGBA")
    if first_frame:
        image = image.crop((0, 0, expected[0] // entry["frames"], expected[1]))
    alpha = image.getchannel("A")
    minimum, maximum = alpha.getextrema()
    if minimum != 0 or maximum <= 8:
        raise ValueError(f"{name}: expected clear transparent padding and visible art")
    left, top, right, bottom = alpha.point(lambda value: 255 if value > 8 else 0).getbbox()
    return Sprite(name, image, (right - left, bottom - top), sha256(data).hexdigest())


def load_reference(directory, assets, name):
    scale = assets["sprite_scale"]
    if name == "resident":
        entry = assets["characters"][name]
        return read_sprite(directory, name, entry, (
            entry["frame_width"] * entry["frames"] * scale,
            entry["frame_height"] * scale,
        ), first_frame=True)
    entry = assets["props"][name]
    return read_sprite(directory, name, entry, (entry["width"] * scale, entry["height"] * scale))


def reference_id(limits):
    # Older approved briefs used reference_catalog_id for the same field.
    current = limits.get("reference")
    legacy = limits.get("reference_catalog_id")
    if current is not None and legacy is not None and current != legacy:
        raise ValueError("reference and reference_catalog_id disagree")
    reference = current if current is not None else legacy
    if not isinstance(reference, str) or not reference.strip():
        raise ValueError("approved scale contract requires a nonempty reference catalog ID")
    return reference


def write_sheet(path, rows, scale):
    font = ImageFont.load_default(size=14)
    cell_width = max(160, max(sprite.image.width for row in rows for sprite in row) + 28)
    heading = 35
    row_height = max(sprite.image.height for row in rows for sprite in row) + 64
    sheet = Image.new("RGB", (cell_width * 3, heading + row_height * len(rows)), "#f5eee2")
    draw = ImageDraw.Draw(sheet)
    draw.text((14, 10), f"Pixel world runtime sprites | {scale} PNG px = 1 logical px", font=font, fill="#33271f")
    for index, row in enumerate(rows):
        floor = heading + (index + 1) * row_height - 42
        draw.line((12, floor, sheet.width - 12, floor), fill="#9b8974")
        for column, sprite in enumerate(row):
            middle = column * cell_width + cell_width // 2
            sheet.paste(sprite.image, (middle - sprite.image.width // 2, floor - sprite.image.height),
                        sprite.image)
            width, height = (value / scale for value in sprite.visible)
            label = f"{sprite.name}\n{width:g} x {height:g} visible"
            draw.multiline_text((middle, floor + 4), label, font=font, fill="#33271f", anchor="ma")
    sheet.save(path)


def check_assets(baseline_dir, preview_dir, contract, output):
    baseline = manifest(baseline_dir)
    preview = manifest(preview_dir)
    scale = baseline["sprite_scale"]
    resident = load_reference(baseline_dir, baseline, "resident")
    problems = []
    if (preview["sprite_scale"], preview["version"]) != (scale, baseline["version"]):
        problems.append("Preview sprite scale or manifest compatibility version differs from baseline.")
    if not isinstance(contract, dict) or not contract:
        raise ValueError("Expected a nonempty scale contract keyed by prop ID.")

    rows = []
    report = []
    for prop, limits in contract.items():
        try:
            if not isinstance(limits, dict):
                raise ValueError("each object needs an approved scale contract")
            width, height = limits["canvas"]
            if any(type(value) is not int or value <= 0 for value in (width, height)):
                raise ValueError("approved canvas must be two positive integer dimensions")
            max_width = limits["max_width_ratio"]
            max_height = limits["max_height_ratio"]
            if any(type(value) not in (int, float) or not isfinite(value) or value <= 0
                   for value in (max_width, max_height)):
                raise ValueError("approved ratio limits must be finite positive numbers")
            reference = load_reference(baseline_dir, baseline, reference_id(limits))
            entry = preview["props"][prop]
            staged_canvas = (entry["width"], entry["height"])
            sprite = read_sprite(preview_dir, prop, entry, tuple(value * scale for value in staged_canvas))
        except (KeyError, OSError, TypeError, ValueError) as exc:
            problems.append(f"{prop}: {exc}")
            continue

        width_ratio = sprite.visible[0] / reference.visible[0]
        height_ratio = sprite.visible[1] / reference.visible[1]
        canvas = f"approved {width}×{height}; staged {staged_canvas[0]}×{staged_canvas[1]} logical px"
        report.extend((
            f"{prop}: canvas {canvas}",
            f"  Reference catalog ID {reference.name}; approved maximum width ratio {max_width:g}; "
            f"approved maximum height ratio {max_height:g}",
            f"  PNG {sprite.image.width}×{sprite.image.height}; SHA-256 {sprite.digest}",
            f"  Visible {sprite.visible[0] / scale:g}×{sprite.visible[1] / scale:g} logical px; "
            f"{reference.name} {reference.visible[0] / scale:g}×{reference.visible[1] / scale:g}",
            f"  Visible width ratio {width_ratio:.3f} (max {max_width:g}); "
            f"height ratio {height_ratio:.3f} (max {max_height:g})",
            f"  Maximum visible dimensions {reference.visible[0] * max_width / scale:g}"
            f"×{reference.visible[1] * max_height / scale:g} logical px",
            f"  Reference PNG SHA-256 {reference.digest}",
        ))
        if staged_canvas != (width, height):
            problems.append(f"{prop}: {canvas}")
        if width_ratio > max_width or height_ratio > max_height:
            problems.append(f"{prop}: visible scale exceeds the approved limits against {reference.name}.")
        rows.append((sprite, reference, resident))

    sheet_path = output / "pixel-world-scale.png"
    if rows:
        write_sheet(sheet_path, rows, scale)
    status = "FAIL" if problems else "PASS"
    lines = [
        status, REPORT_SOURCE, f"Sprite scale: {scale}×. Visible alpha threshold: >8/255.",
        f"New objects checked: {', '.join(contract)}",
        *problems, "", *report,
    ]
    (output / "pixel-world-preflight.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))
    return 1 if problems else 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--baseline", type=Path, required=True, help="Approved checkout root")
    parser.add_argument("--preview", type=Path, required=True, help="Isolated staged checkout root")
    parser.add_argument("--contract", type=Path, required=True, help="Approved scale-contract JSON")
    parser.add_argument("--output", type=Path, required=True, help="Review evidence directory")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    (args.output / "pixel-world-scale.png").unlink(missing_ok=True)
    report_path = args.output / "pixel-world-preflight.txt"
    report_path.unlink(missing_ok=True)
    try:
        contract = json.loads(args.contract.read_text(encoding="utf-8"))
        return check_assets(
            (args.baseline / "dashboard/assets").resolve(strict=True),
            (args.preview / "dashboard/assets").resolve(strict=True), contract, args.output,
        )
    except (KeyError, OSError, TypeError, ValueError) as exc:
        message = f"FAIL\n{REPORT_SOURCE}\nPreflight could not measure this batch: {exc}\n"
        report_path.write_text(message, encoding="utf-8")
        print(message, end="")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())

"""Export and verify the synthetic Mindraft thread spool tray handoff."""

import argparse
import hashlib
import json
import struct
from copy import deepcopy
from fractions import Fraction
from pathlib import Path

from jsonschema import validate
from PIL import Image, ImageDraw, ImageFont

from scripts.scene import (
    _fits_slot,
    _mount_slot,
    _resolve_addition,
    _scene_catalog,
    _validate_script,
    _with_added_prop,
)

ROOT = Path(__file__).resolve().parent
DASHBOARD = ROOT / "dashboard"
ASSETS = DASHBOARD / "assets"
SCHEMAS = DASHBOARD / "world" / "schema"
OUTPUT = DASHBOARD / "data" / "thread-spool-tray-preflight"
BASE_SCENE = DASHBOARD / "fixtures" / "studio-furnished-v1.json"
PREVIEW = DASHBOARD / "fixtures" / "studio-thread-spool-tray.json"
ASSET_ID = "thread-spool-tray"
SOURCE = ASSETS / "source" / "thread-spool-tray-src.png"
RUNTIME = ASSETS / "thread-spool-tray.png"
MOUNT_ID = "desk-surface"
REFERENCE = "desk-notebook"
ALTERNATIVES = (REFERENCE, "desk-timer")
CANVAS = (11, 6)
VISIBLE_SIZE = (10, 6)
SPRITE_SCALE = 4
SOURCE_CROP = (248, 162, 1438, 835)
SAMPLING = Image.Resampling.NEAREST


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def report(event, **values):
    print(json.dumps({"event": event, **values}, ensure_ascii=False, sort_keys=True), flush=True)


def alpha_counts(channel):
    return {value: count for value, count in enumerate(channel.histogram()) if count}


def export_images():
    with Image.open(SOURCE) as master:
        assert master.mode == "RGBA"
        sampled = master.crop(SOURCE_CROP).resize(VISIBLE_SIZE, SAMPLING)
    sampled_alpha = alpha_counts(sampled.getchannel("A"))
    sampled.putalpha(sampled.getchannel("A").point([0] * 128 + [255] * 128))
    # Keep the approved canvas and a whole logical pixel of transparent padding.
    logic = Image.new("RGBA", CANVAS)
    logic.paste(sampled, (0, 0))
    runtime = logic.resize(tuple(value * SPRITE_SCALE for value in CANVAS), SAMPLING)
    return logic, runtime, sampled_alpha


def build_previews(base, manifest):
    room = deepcopy(base)
    room["props"].extend([
        {"id": "prop-chair", "slot_id": "west_corner", "asset_id": "reading-chair"},
        {"id": "prop-bookshelf", "slot_id": "east_wall", "asset_id": "bookshelf"},
    ])
    catalog, comparison_walks = _scene_catalog(room, manifest, ASSETS)
    previews = {}
    for asset_id in (ASSET_ID, *ALTERNATIVES):
        location = _resolve_addition({"asset_id": asset_id}, catalog)
        assert location["slot_id"] == MOUNT_ID
        preview = _with_added_prop(room, location)
        interaction = manifest["props"][asset_id]["interactions"][0]
        preview["description"] = f"Synthetic | {asset_id} | {MOUNT_ID} · at_desk"
        preview["bubble"] = "Synthetic tabletop placement."
        preview["script"] = [
            {"action": "walk_to", "station_id": "at_desk"},
            {"action": "interact", "prop_id": "prop-desk-surface",
             "interaction": interaction, "seconds": 6},
        ]
        validate(preview, read_json(SCHEMAS / "scene-v1.json"))
        placed, walks = _scene_catalog(preview, manifest, ASSETS)
        _validate_script(preview["script"], placed, walks)
        assert walks == comparison_walks
        assert preview["room"]["stations"] == base["room"]["stations"]
        assert preview["room"]["grid"] == base["room"]["grid"]
        assert preview["character"] == base["character"]
        report("placement", asset_id=asset_id, resolver=location,
               _mount_slot=preview["room"]["slots"][MOUNT_ID],
               _fits_slot=_fits_slot(manifest["props"][asset_id], location["placement"]["slot"],
                                     manifest["tile_size"]),
               host=placed["props"]["prop-desk"], tile_size=manifest["tile_size"])
        report("reachability", asset_id=asset_id, start=base["character"]["start"],
               station=base["room"]["stations"]["at_desk"],
               walk_tiles=walks["entrance"]["at_desk"], unchanged_walks=walks == comparison_walks,
               _validate_script=True, script=preview["script"])
        assert all(candidate not in placed["candidate_props"] for candidate in (ASSET_ID, *ALTERNATIVES))
        report("occupied_mount", mounted=asset_id,
               alternatives_available=[candidate for candidate in ALTERNATIVES
                                       if candidate in placed["candidate_props"]])
        previews[asset_id] = preview

    occupied = deepcopy(previews[ASSET_ID])
    for asset_id in ALTERNATIVES:
        occupied["props"].append({"id": f"prop-{asset_id}", "slot_id": MOUNT_ID, "asset_id": asset_id})
    try:
        _scene_catalog(occupied, manifest, ASSETS)
    except ValueError as error:
        report("full_slot", assets=[ASSET_ID, *ALTERNATIVES], accepted=False,
               validator="_scene_catalog", error=str(error))
    else:
        raise AssertionError("Multiple props unexpectedly share the tabletop mount")
    return previews, occupied


def verify_scale(manifest, logic, runtime, sampled_alpha):
    raw = RUNTIME.read_bytes()
    assert raw[:8] == b"\x89PNG\r\n\x1a\n" and raw[12:16] == b"IHDR"
    width, height, bit_depth, color_type = struct.unpack(">IIBB", raw[16:26])
    assert (width, height, bit_depth, color_type) == (44, 24, 8, 6)
    with Image.open(RUNTIME) as saved:
        assert saved.mode == "RGBA" and saved.tobytes() == runtime.tobytes()
    alpha = logic.getchannel("A")
    assert alpha.getbbox() == (0, 0, *VISIBLE_SIZE)
    for name, image in (("1x", logic), ("4x", runtime)):
        channel = image.getchannel("A")
        w, h = image.size
        edges = {
            "top": [channel.getpixel((x, 0)) for x in range(w)],
            "bottom": [channel.getpixel((x, h - 1)) for x in range(w)],
            "left": [channel.getpixel((0, y)) for y in range(h)],
            "right": [channel.getpixel((w - 1, y)) for y in range(h)],
        }
        counts = alpha_counts(channel)
        assert set(counts) == {0, 255}
        corners = [channel.getpixel(point) for point in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]]
        assert corners == [0, 0, 0, 0]
        report("alpha", scale=name, size=image.size, mode=image.mode, alpha_counts=counts,
               corners=corners, edges=edges)
    assert runtime.resize(CANVAS, SAMPLING).tobytes() == logic.tobytes()
    assert manifest["sprite_scale"] == SPRITE_SCALE
    assert [manifest["props"][ASSET_ID][dimension] for dimension in ("width", "height")] == list(CANVAS)
    reference = manifest["props"][REFERENCE]
    with Image.open(ASSETS / reference["src"]) as reference_sprite:
        reference_alpha = reference_sprite.getchannel("A").point(lambda value: 255 if value > 8 else 0)
        left, top, right, bottom = reference_alpha.getbbox()
    reference_size = (Fraction(right - left, SPRITE_SCALE), Fraction(bottom - top, SPRITE_SCALE))
    left, top, right, bottom = alpha.getbbox()
    ratios = (right - left) / reference_size[0], (bottom - top) / reference_size[1]
    assert ratios[0] <= Fraction("1.1") and ratios[1] <= Fraction("0.86")
    report("scale_contract", canvas=CANVAS, visible_bounds=alpha.getbbox(),
           reference_catalog_id=REFERENCE, reference_canvas=[reference["width"], reference["height"]],
           reference_visible_size=[float(value) for value in reference_size],
           width_ratio=float(ratios[0]), height_ratio=float(ratios[1]),
           max_width_ratio=1.1, max_height_ratio=0.86,
           resident=[manifest["characters"]["resident"][key] for key in ("frame_width", "frame_height")])
    report("export", source_crop=SOURCE_CROP, sampled_alpha=sampled_alpha, alpha_cutoff=128,
           resampling="nearest both passes", profile_conversion=False, bit_depth=bit_depth,
           png_color_type=color_type, image_sha256=hashlib.sha256(raw).hexdigest(),
           source_sha256=hashlib.sha256(SOURCE.read_bytes()).hexdigest())


def draw_scale_strip(manifest):
    strip = Image.new("RGBA", (590, 218))
    draw = ImageDraw.Draw(strip)
    draw.rounded_rectangle((3, 3, 586, 214), radius=10, fill="#ede9df")
    ink = "#292923"
    title = ImageFont.load_default(size=15)
    label = ImageFont.load_default(size=13)
    draw.text((18, 13), "Mindraft tabletop scale", font=title, fill=ink)
    draw.text((302, 39), "1x logical", font=label, fill=ink)
    draw.text((441, 39), "4x runtime", font=label, fill=ink)
    for row, asset_id in enumerate((REFERENCE, ASSET_ID, "desk-timer")):
        y = 63 + row * 43
        asset = manifest["props"][asset_id]
        size = asset["width"], asset["height"]
        draw.text((18, y + 8), f"{asset_id}  {size[0]}x{size[1]}", font=label, fill=ink)
        with Image.open(ASSETS / asset["src"]) as sprite:
            strip.alpha_composite(sprite.resize(size, SAMPLING), (328 - size[0] // 2, y + 17 - size[1] // 2))
            strip.alpha_composite(sprite, (471 - sprite.width // 2, y + 17 - sprite.height // 2))
    draw.text((18, 190), "Tray visible 10x6 · notebook visible 9.75x7 · mount desk-surface",
              font=label, fill=ink)
    path = OUTPUT / "pixel-world-scale.png"
    strip.save(path)
    report("scale_strip", path=path.name, size=strip.size)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--export", action="store_true", help="Regenerate the runtime PNG and synthetic fixture")
    args = parser.parse_args()
    OUTPUT.mkdir(parents=True, exist_ok=True)
    manifest = read_json(ASSETS / "assets_manifest.json")
    validate(manifest, read_json(SCHEMAS / "assets-manifest-v1.json"))
    base = read_json(BASE_SCENE)
    assert manifest["version"] == base["manifest_version"] == "2.0.0"
    assert manifest["schema_version"] == base["schema_version"] == 1
    assert "footprint" not in manifest["props"][ASSET_ID]
    legacy = {**manifest, "props": {key: value for key, value in manifest["props"].items() if key != ASSET_ID}}
    old_catalog, old_walks = _scene_catalog(base, legacy, ASSETS)
    new_catalog, new_walks = _scene_catalog(base, manifest, ASSETS)
    _validate_script(base["script"], new_catalog, new_walks)
    assert old_catalog["props"] == new_catalog["props"] and old_walks == new_walks
    report("compatibility", room=base["room"]["asset_id"], manifest_version=manifest["version"],
           schema_version=base["schema_version"], existing_fixture_valid=True,
           existing_props_equal=True, existing_walks_equal=True)
    exact_mount = manifest["rooms"][base["room"]["asset_id"]]["mounts"][MOUNT_ID]
    assert _mount_slot(exact_mount) == {
        "x": 0, "y": 0, "width": 1, "height": 1, "type": "tabletop",
        "station_id": "at_desk", "host": "prop-desk", "anchor": [64, 74],
    }
    logic, runtime, sampled_alpha = export_images()
    if args.export:
        runtime.save(RUNTIME)
    verify_scale(manifest, logic, runtime, sampled_alpha)
    previews, occupied = build_previews(base, manifest)
    tray = previews[ASSET_ID]
    if args.export:
        PREVIEW.write_text(json.dumps(tray, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    assert read_json(PREVIEW) == tray
    for name, scene in {**previews, "full-slot-rejected": occupied}.items():
        (OUTPUT / f"{name}-scene.json").write_text(json.dumps(scene, ensure_ascii=False, indent=2) + "\n",
                                                  encoding="utf-8")
    draw_scale_strip(manifest)
    report("result", passed=True, required_fixture=PREVIEW.relative_to(ROOT).as_posix())


if __name__ == "__main__":
    main()

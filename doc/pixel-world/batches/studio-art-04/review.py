"""Run from the repo root with PYTHONPATH=. and an output directory."""
import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

from scripts import scene
from tests.world.studio_review import furnish, capture, sample_server

assets = scene.DASHBOARD_DIR / "assets"
manifest = scene._read_json(assets / "assets_manifest.json")
schema = scene._read_json(scene.DASHBOARD_DIR / "world/schema/scene-v1.json")
fixture = scene._read_json(scene.DASHBOARD_DIR / "fixtures/studio-scene.json")
targets = "guitar-stand keyboard-piano practice-drums cello-stand floor-harp".split()
floor = "writing_desk tea_table reading-chair reading-footstool record-player".split() + targets
views = [("desktop", 1200, 1), ("narrow", 390, 1), ("retina", 390, 2)]


def focus(room, key):
    catalog, walks = scene._scene_catalog(room, manifest, assets)
    prop_id, prop = next((k, p) for k, p in catalog["props"].items() if p["asset_id"] == key)
    station = prop["station_id"]
    room["script"] = [
        {"action": "walk_to", "station_id": station},
        {"action": "interact", "prop_id": prop_id, "interaction": prop["interactions"][0], "seconds": 3},
        {"action": "emote"},
    ]
    room["description"] = "在工作室里度过一个悠闲的下午。"
    scene.validate(room, schema)
    scene._validate_script(room["script"], catalog, walks)
    print(key, station, room["room"]["stations"][station])
    return round(walks["entrance"][station] * scene.WALK_SECONDS_PER_TILE * 1000)


def replay():
    path = Path.home() / "Developer/notes-vault/.mindraft/scene_state.json"
    original = path.read_bytes()
    state = scene._load_state(path, fixture, schema, scene.scene_director_schema(schema))
    room = state["scene"]
    assert room == scene._read_json(scene.DASHBOARD_DIR / "data/scene.json")
    scene._validate_script(room["script"], *scene._scene_catalog(room, manifest, assets, offer=False))
    assert path.read_bytes() == original
    print("vault", state["schema_version"], state["revision"], [p["asset_id"] for p in room["props"]])
    for field in ("bubble", "description"):
        room[field] = re.sub(r"\S", "＊", room[field])
    return room


def main(output):
    output.mkdir(parents=True, exist_ok=True)
    with sample_server(Path("tests/fixtures/vaults/empty").resolve()) as url, sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        room, _ = furnish(floor)
        assert [p["asset_id"] for p in room["props"]] == floor
        focus(room, "writing_desk")
        for view, width, dpr in views:
            capture(browser, url, output, view, room, width, dpr)
        if "--still" not in sys.argv:
            # Put the two fretted/bowed instruments on the same floor line.
            pair = [("cello-stand" if k == "reading-footstool" else
                     "reading-footstool" if k == "cello-stand" else k) for k in floor]
            aligned, _ = furnish(pair)
            assert [p["asset_id"] for p in aligned["props"]] == pair
            focus(aligned, "writing_desk")
            for view, width, dpr in views:
                capture(browser, url, output, f"strings-{view}", aligned, width, dpr)
            dense, _ = furnish(floor + "wall-photo wall-calendar desk-timer bedtime-table laundry-basket photography-kit".split())
            assert len(dense["props"]) == 16
            for view, width, dpr in views:
                capture(browser, url, output, f"dense-{view}", dense, width, dpr)
            for key in targets + ["record-player"]:
                ms = focus(room, key)
                for view, width, dpr in views:
                    name = key if view == "desktop" else f"{key}-{view}"
                    capture(browser, url, output, name, room, width, dpr, walk_ms=ms,
                            approach_ms=ms - round(scene.WALK_SECONDS_PER_TILE * 850))
                    (output / f"{name}-write.png").replace(output / f"{name}-use.png")
            capture(browser, url, output, "vault", replay())
            capture(browser, url, output, "empty", fixture)
        browser.close()


if __name__ == "__main__":
    main(Path(sys.argv[1]))

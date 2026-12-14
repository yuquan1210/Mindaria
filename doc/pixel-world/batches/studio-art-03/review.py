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
floor = "writing_desk tea_table reading-footstool bedtime-table photography-kit pour-over-coffee".split()
rooms = {
    "plant": "wall-bookshelf wall-calendar wall-photo desk-plant".split(),
    "tray": "wall-bookshelf wall-map wall-photo thread-spool-tray".split(),
    "pair": "wall-bookshelf wall-calendar wall-map desk-timer".split(),
    "book": ["desk-notebook"],
    "bare": [],
    "chair": ["reading-chair"],
}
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
        checked = set()
        for name, items in rooms.items():
            if "--chair-only" in sys.argv and name != "chair":
                continue
            room, _ = furnish(floor + items)
            assert [p["asset_id"] for p in room["props"]] == floor + items
            focus(room, "writing_desk")
            for view, width, dpr in views:
                capture(browser, url, output, f"{name}-{view}", room, width, dpr)
            if "--still" in sys.argv or name not in ("plant", "tray"):
                continue
            offered = scene._scene_catalog(room, manifest, assets)[0]["_locations"]
            assert not set(offered).intersection(set(sum(rooms.values(), [])))
            for key in items + ["reading-footstool"]:
                if key in checked:
                    continue
                checked.add(key)
                ms = focus(room, key)
                capture(browser, url, output, key, room, walk_ms=ms,
                        approach_ms=ms - round(scene.WALK_SECONDS_PER_TILE * 850))
                (output / f"{key}-write.png").replace(output / f"{key}-use.png")
        if "--still" not in sys.argv and "--chair-only" not in sys.argv:
            assert len(checked) == 7
            capture(browser, url, output, "vault", replay())
            capture(browser, url, output, "empty", fixture)
        browser.close()


if __name__ == "__main__":
    main(Path(sys.argv[1]))

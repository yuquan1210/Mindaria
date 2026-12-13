"""Run from root with PYTHONPATH=. and --serve or --verify."""
import json
import re
import shutil
import sys
from datetime import datetime, timedelta, timezone
from http.server import ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from unittest.mock import patch

from jsonschema import validate
from playwright.sync_api import sync_playwright, expect
from scripts import scene, utils
from scripts.serve import make_handler
from tests.world.browser_smoke import SAMPLE_DATA

out = Path("doc/screenshots/music-practice")
assets = Path("dashboard/assets")
manifest = json.loads((assets / "assets_manifest.json").read_text())
slots = {"practice-drums": "west_corner", "cello-stand": "back_center", "floor-harp": "east_wall"}


def practice():
    room = json.loads(Path("dashboard/fixtures/studio-scene.json").read_text())
    script = []
    for key, slot in slots.items():
        catalog, _ = scene._scene_catalog(room, manifest, assets)
        assert key in catalog["candidate_props"]
        addition = scene._resolve_addition(dict(asset_id=key, slot_id=slot), catalog)
        room = scene._with_added_prop(room, addition)
        catalog, walks = scene._scene_catalog(room, manifest, assets)
        assert key not in catalog["candidate_props"] and slot not in catalog["available_props"]
        script.extend([dict(action="walk_to", station_id="at_" + slot),
                       dict(action="interact", prop_id="prop-" + slot, interaction="play", seconds=3)])
    room.update(script=script, description="先练架子鼓的节拍，再用大提琴和竖琴练同一段旋律。", bubble="稳住节拍。")
    validate(room, json.loads(Path("dashboard/world/schema/scene-v1.json").read_text()))
    scene._validate_script(script, catalog, walks)
    return room


def saved_scene(root, dashboard):
    config = {"notes_vault_path": str(root / "vault")}
    source = Path.home() / "Developer/notes-vault/.mindraft/scene_state.json"
    state = json.loads(source.read_text())
    copy = utils.get_scene_state_path(config)
    utils.safe_write_json(copy, state)
    with patch.object(scene, "DASHBOARD_DIR", dashboard), patch.object(scene, "get_llm") as factory:
        scene.generate_scene(config, {})
        factory.assert_not_called()
    assert json.loads(copy.read_text()) == state
    room = json.loads((dashboard / "data/scene.json").read_text())
    assert room == state["scene"]
    for field in ("description", "bubble"):
        room[field] = re.sub(r"\S", "●", room[field])
    utils.safe_write_json(dashboard / "data/scene.json", room)
    return room


def capture(browser, url, room, name, width, height, dpi=1):
    page = browser.new_page(viewport=dict(width=width, height=height), device_scale_factor=dpi)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    now = datetime.now(timezone.utc)
    page.clock.install(time=now)
    page.clock.pause_at(now + timedelta(seconds=1))
    page.goto(url)
    canvas = page.locator("#world-room canvas")
    expect(canvas).to_have_attribute("aria-label", room["description"])
    expect(page.locator("#world-playback")).to_be_visible()
    if name == "saved":
        page.clock.run_for(2000)
        page.screenshot(path=out / "saved.png")
    else:
        steps = page.evaluate("""async ([s,m])=>{
          const {compileScene}=await import('/world/scene.mjs');
          return compileScene(s,m).steps;
        }""", [room, manifest])
        for index, key in enumerate(slots):
            walk, play = steps[2*index:2*index+2]
            assert play["animation"] == "interact"
            assert play["point"] == walk["path"][-1] == room["room"]["stations"]["at_"+slots[key]]
            print(name, key, walk["path"], play, flush=True)
            before = canvas.screenshot()
            page.clock.run_for(round(1000*walk["seconds"])+1200)
            assert canvas.screenshot() != before
            page.screenshot(path=out / f"{key}-{name}.png")
            page.clock.run_for(1800)
        assert steps[-1]["path"][-1] == room["room"]["stations"]["entrance"]
    assert not errors, errors
    page.close()


def main():
    serve = sys.argv[1] == "--serve"
    assert serve or sys.argv[1] == "--verify"
    with TemporaryDirectory() as temp:
        root = Path(temp)
        dash = root / "dashboard"
        shutil.copytree("dashboard", dash, ignore=shutil.ignore_patterns("data"))
        data = dash / "data"
        for path, value in SAMPLE_DATA.items():
            utils.safe_write_json(data / Path(path).name, value)
        room = practice()
        utils.safe_write_json(data / "scene.json", room)
        handler = make_handler({"notes_vault_path": str(Path("tests/fixtures/vaults/empty").resolve())}, dash)
        with ThreadingHTTPServer(("127.0.0.1", 8743 if serve else 0), handler) as server:
            url = f"http://127.0.0.1:{server.server_port}/"
            print(url, flush=True)
            if serve:
                server.serve_forever()
                return
            Thread(target=server.serve_forever, daemon=True).start()
            with sync_playwright() as pw:
                browser = pw.chromium.launch(channel="chrome")
                capture(browser, url, room, "desktop", 1200, 900)
                capture(browser, url, room, "narrow", 390, 860)
                capture(browser, url, room, "retina", 390, 860, 2)
                capture(browser, url, saved_scene(root, dash), "saved", 1200, 900)
                browser.close()
            server.shutdown()


if __name__ == "__main__":
    main()

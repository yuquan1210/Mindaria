"""Run with PYTHONPATH=. from the checkout root. Optional --serve empty, shelf or furnished."""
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

from playwright.sync_api import sync_playwright, expect
from scripts import scene, utils
from scripts.serve import make_handler
from tests.test_scene import behavior, memory_for
from tests.world.browser_smoke import SAMPLE_DATA

out = Path("doc/screenshots/empty-studio")
fixture = json.loads(Path("dashboard/fixtures/studio-scene.json").read_text())
source = Path.home() / "Developer/notes-vault/.mindraft/scene_state.json"


def prepare(root, dashboard, name):
    config = {"notes_vault_path": str(root / "private")}
    path = utils.get_scene_state_path(config)
    export = dashboard / "data/scene.json"
    with patch.object(scene, "DASHBOARD_DIR", dashboard), patch.object(scene, "get_llm") as factory:
        if name == "empty":
            scene.generate_scene(config, {})
            factory.assert_not_called()
            assert not export.exists() and not path.exists() and not fixture["props"]
            return fixture
        if name == "furnished":
            # Compare the shelf with familiar wood finishes at their in-room scale.
            room = prepare(root, dashboard, "shelf")
            assets = dashboard / "assets"
            manifest = json.loads((assets / "assets_manifest.json").read_text())
            for key in ("writing_desk", "tea_table"):
                catalog, _ = scene._scene_catalog(room, manifest, assets)
                room = scene._with_added_prop(room, scene._resolve_addition({"asset_id": key}, catalog))
            scene._validate_script(room["script"], *scene._scene_catalog(room, manifest, assets))
            utils.safe_write_json(export, room)
            return room
        if name == "shelf":
            memory = memory_for("wellbeing", "recovery_activities", ["每晚从墙上小书架取书阅读。"])
            factory.return_value.chat_json.return_value = {
                **behavior("resting", [
                    dict(action="walk_to", station_id="at_wall_books"),
                    dict(action="interact", prop_id="prop-wall-books", interaction="read", seconds=6),
                ], "从墙上小书架取一本书，安静地读几页。"),
                "add_prop": {"asset_id": "wall-bookshelf"},
            }
            scene.generate_scene(config, memory)
            scene.generate_scene(config, memory)
            factory.return_value.chat_json.assert_called_once()
            room = json.loads(export.read_text())
            assert [p["asset_id"] for p in room["props"]] == ["wall-bookshelf"]
            return room
        assert name == "saved"
        original = source.read_bytes()
        state = json.loads(original)
        utils.safe_write_json(path, state)
        scene.generate_scene(config, {})
        factory.assert_not_called()
        assert json.loads(path.read_text()) == state and source.read_bytes() == original
        room = json.loads(export.read_text())
        assert room == state["scene"]
        for field in ("description", "bubble"):
            room[field] = re.sub(r"\S", "●", room[field])
        utils.safe_write_json(export, room)
        return room


def capture(browser, url, name, room, label, w, h, dpi=1):
    page = browser.new_page(viewport=dict(width=w, height=h), device_scale_factor=dpi)
    errors, images = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: images.append(r.url.split("/")[-1]) if r.url.endswith(".png") else None)
    now = datetime.now(timezone.utc)
    page.clock.install(time=now)
    page.clock.pause_at(now + timedelta(seconds=1))
    page.goto(url)
    canvas = page.locator("#world-room canvas")
    expect(canvas).to_have_attribute("aria-label", room["description"])
    expect(page.locator("#world-playback")).to_be_visible()
    if name == "empty":
        expect(page.locator("#empty-state")).to_be_visible()
        assert not {"wall-bookshelf.png", "desk.png", "tea.png", "bookshelf.png"}.intersection(images)
    if name in ("shelf", "furnished"):
        assert "wall-bookshelf.png" in images
        assert {"desk.png", "tea.png"}.intersection(images) == (
            {"desk.png", "tea.png"} if name == "furnished" else set()
        )
        steps = page.evaluate("""async room => {
          const {compileScene}=await import('/world/scene.mjs');
          return compileScene(room, await (await fetch('/assets/assets_manifest.json')).json()).steps;
        }""", room)
        assert steps[0]["path"][-1] == steps[1]["point"] == [1,3]
        assert steps[1]["animation"] == "interact" and steps[-1]["path"][-1] == [7,9]
        print(steps, flush=True)
    before = canvas.screenshot()
    page.clock.run_for(4600 if name in ("shelf", "furnished") else 1800)
    if name != "saved":
        assert canvas.screenshot() != before
    page.screenshot(path=out / f"{name}-{label}.png")
    assert not errors, errors
    page.close()


def run(name, port=0, browser=None):
    with TemporaryDirectory() as temp:
        root = Path(temp)
        dash = root / "dashboard"
        shutil.copytree("dashboard", dash, ignore=shutil.ignore_patterns("data"))
        if name != "empty":
            for path, value in SAMPLE_DATA.items():
                utils.safe_write_json(dash / path.lstrip("/"), value)
        room = prepare(root, dash, name)
        handler = make_handler({"notes_vault_path": str(Path("tests/fixtures/vaults/empty").resolve())}, dash)
        with ThreadingHTTPServer(("127.0.0.1", port), handler) as server:
            url = f"http://127.0.0.1:{server.server_port}/"
            print(name, url, flush=True)
            if port:
                server.serve_forever()
                return
            Thread(target=server.serve_forever, daemon=True).start()
            capture(browser, url, name, room, "desktop", 1200, 900)
            if name != "saved":
                capture(browser, url, name, room, "narrow", 390, 860)
                capture(browser, url, name, room, "retina", 390, 860, 2)
            server.shutdown()


if __name__ == "__main__":
    if sys.argv[1:2] == ["--serve"]:
        run(sys.argv[2], {"empty": 8744, "shelf": 8745, "furnished": 8746}[sys.argv[2]])
    else:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel="chrome")
            for name in ("empty", "shelf", "furnished", "saved"):
                run(name, browser=browser)
            browser.close()

"""Verify the served assets and full walk/pack sequence in Chrome."""
import sys
from datetime import datetime, timedelta, timezone

from playwright.sync_api import expect, sync_playwright

from review import assets, manifest, scene, targets


def check(url, expected=targets):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": 1200, "height": 900})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        now = datetime.now(timezone.utc)
        page.clock.install(time=now)
        page.clock.pause_at(now + timedelta(seconds=1))
        page.goto(url)
        expect(page.locator("#world-source")).to_have_text("记忆驱动")
        canvas = page.locator("#world-room canvas")
        expect(canvas).to_be_visible()
        room = page.request.get(url + "/data/scene.json").json()
        catalog, walks = scene._scene_catalog(room, manifest, assets)
        scene._validate_script(room["script"], catalog, walks)
        station = catalog["start_station"]
        frames = set()
        for step in room["script"]:
            if step["action"] == "walk_to":
                dest = step["station_id"]
                travel = round(walks[station][dest] * scene.WALK_SECONDS_PER_TILE * 1000)
                page.clock.run_for(travel // 2)
                moving = canvas.screenshot()
                page.clock.run_for(travel - travel // 2)
                station = dest
            else:
                key = catalog["props"][step["prop_id"]]["asset_id"]
                assert key == expected[len(frames)]
                assert step["interaction"] == manifest["props"][key]["interactions"][0]
                response = page.request.get(url + "/assets/" + key + ".png")
                assert response.body() == (assets / (key + ".png")).read_bytes()
                page.clock.run_for(800)
                frame = canvas.screenshot()
                assert frame != moving and frame not in frames
                frames.add(frame)
                print(key, station)
                page.clock.run_for(step["seconds"] * 1000 - 800)
        assert len(frames) == len(expected) and not errors, errors
        browser.close()


if __name__ == "__main__":
    check(sys.argv[1].rstrip("/"))

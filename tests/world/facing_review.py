"""Capture directional movement in the Dashboard, using sample text and a masked saved scene."""
import json
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from tests.world.browser_smoke import route_sample_data, sample_server
from tests.world.studio_review import BATCH, furnish

OUTPUT = Path("doc/screenshots/resident-facing")


def demo():
    room, _ = furnish(BATCH)
    room["script"] = json.loads(Path("dashboard/fixtures/studio-furnished-v1.json").read_text())["script"]
    room["description"] = "到书桌前写几行笔记，再去泡茶。"
    return room


def capture(browser, url, room, name, width, dpr, moments):
    page = browser.new_page(viewport={"width": width, "height": 900 if width == 1200 else 860},
                            device_scale_factor=dpr)
    route_sample_data(page, url)
    if room:
        page.route("**/data/scene.json", lambda route: route.fulfill(json=room))
    now = datetime.now(timezone.utc)
    page.clock.install(time=now)
    page.clock.pause_at(now + timedelta(seconds=1))
    page.goto(url)
    expect(page.locator("#world-source")).to_have_text("记忆驱动" if room else "离线示例")
    canvas = page.locator("#world-room canvas")
    expect(canvas).to_be_visible()
    previous, last = 0, None
    for ms, label in moments:
        page.clock.run_for(ms - previous)
        current = canvas.screenshot()
        assert current != last, label
        last, previous = current, ms
        page.screenshot(path=OUTPUT / f"{name}-{label}.png")
    page.close()


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    saved = json.loads((Path.home() / "Developer/notes-vault/.mindraft/scene_state.json").read_text())["scene"]
    for key in ("description", "bubble"):
        saved[key] = re.sub(r"\S", "＊", saved[key])
    room = demo()
    with sample_server(Path("tests/fixtures/vaults/empty").resolve()) as url, sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        for name, width, dpr in (("desktop", 1200, 1), ("narrow", 390, 1), ("retina", 390, 2)):
            capture(browser, url, room, name, width, dpr,
                    [(350, "up"), (1150, "left"), (2300, "desk"), (4250, "right"), (11200, "down")])
        capture(browser, url, saved, "vault", 1200, 1, [(1150, "walk"), (2400, "desk")])
        capture(browser, url, None, "empty", 390, 1, [(700, "walk"), (5500, "wait")])
        browser.close()

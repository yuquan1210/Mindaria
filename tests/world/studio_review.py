"""Capture full Dashboard viewports for the studio placement review."""
import argparse
import json
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from scripts import scene
from tests.world.browser_smoke import route_sample_data, sample_server

BATCH = ("writing_desk bookshelf tea_table practice-drums guitar-stand stretching-mat "
         "wall-calendar desk-timer desk-plant").split()
LAMP = ("writing_desk tea_table desk-plant wall-photo wall-calendar bookshelf pour-over-coffee "
        "laptop-dock meditation-cushion bedtime-table laundry-basket").split()


def furnish(keys, *, observation=None):
    assets = scene.DASHBOARD_DIR / "assets"
    manifest = scene._read_json(assets / "assets_manifest.json")
    room = scene._read_json(scene.DASHBOARD_DIR / "fixtures/studio-scene.json")
    schema = scene._read_json(scene.DASHBOARD_DIR / "world/schema/scene-v1.json")
    catalog, walks = scene._scene_catalog(room, manifest, assets)
    active = {"work": {"current_focus": observation or "日常习惯：" + "、".join(keys)}}
    context = scene._director_context(active, None, catalog, manifest, assets)
    result = {
        "activity": "writing", "description": "走到书桌前，写几行笔记。",
        "bubble": "慢慢来。", "emote": "bubble",
        "script": [
            {"action": "use_asset", "asset_id": "writing_desk", "interaction": "write", "seconds": 3},
            {"action": "emote"},
        ],
        "add_props": [{"asset_id": key, "purpose": scene.PURPOSE[key], "evidence": [1]} for key in keys],
    }
    _, room, _ = scene._stage(result, context, room, catalog, walks, manifest, assets, schema)
    catalog, walks = scene._scene_catalog(room, manifest, assets)
    scene._validate_script(room["script"], catalog, walks)
    print([(p["asset_id"], p["slot_id"]) for p in room["props"]])
    return room, round(walks["entrance"]["at_desk"] * scene.WALK_SECONDS_PER_TILE * 1000)


def capture(browser, url, output, name, room, width=1200, dpr=1, walk_ms=None, fallback=False,
            approach_ms=None):
    page = browser.new_page(viewport={"width": width, "height": 900 if width == 1200 else 860},
                            device_scale_factor=dpr)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    route_sample_data(page, url)
    page.route("**/data/scene.json", lambda route: route.fulfill(json=room))
    if fallback:
        page.route("**/assets/bookshelf.png", lambda route: route.abort())
    now = datetime.now(timezone.utc)
    page.clock.install(time=now)
    page.clock.pause_at(now + timedelta(seconds=1))
    page.goto(url)
    expect(page.locator("#world-source")).to_have_text("离线示例" if fallback else "记忆驱动")
    canvas = page.locator("#world-room canvas")
    expect(canvas).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    if walk_ms:
        elapsed = approach_ms if approach_ms is not None else walk_ms // 2
        page.clock.run_for(elapsed)
        walking = canvas.screenshot()
        page.screenshot(path=output / f"{name}-walk.png")
        page.clock.run_for(walk_ms - elapsed + 800)
        assert canvas.screenshot() != walking
        page.screenshot(path=output / f"{name}-write.png")
        page.clock.run_for(2800)
        expect(page.locator("#world-room .world-bubble")).to_be_visible()
    else:
        page.clock.run_for(500)
        page.screenshot(path=output / f"{name}.png")
    assert not errors, errors
    page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--channel", default="chrome")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--before", type=Path, help="Original scene before the isolated run")
    parser.add_argument("--replay", type=Path, help="An isolated scene.json export to mask before display")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    batch, walk_ms = furnish(BATCH)
    assert [p["asset_id"] for p in batch["props"]] == BATCH[:-1]
    lamp, _ = furnish(LAMP)
    assert {p["asset_id"] for p in lamp["props"]} == set(LAMP)
    with sample_server() as url, sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel=args.channel)
        for name, width, dpr in (("desktop", 1200, 1), ("narrow", 390, 1), ("retina", 390, 2)):
            capture(browser, url, args.output, name, batch, width, dpr, walk_ms)
        capture(browser, url, args.output, "desk-lamp", lamp)
        capture(browser, url, args.output, "fallback", batch, fallback=True)
        for path, name in ((args.before, "vault-before"), (args.replay, "vault-replay")):
            if not path:
                continue
            room = json.loads(path.read_text(encoding="utf-8"))
            for field in ("bubble", "description"):
                room[field] = re.sub(r"\S", "＊", room[field])
            capture(browser, url, args.output, name, room)
        browser.close()


if __name__ == "__main__":
    main()

"""Capture the tabletop handoff against the real Dashboard in Chromium."""

from base64 import b64encode
from contextlib import closing
from copy import deepcopy
from datetime import datetime, timedelta, timezone
from io import BytesIO
from math import floor
from urllib.parse import urlsplit

from PIL import Image, ImageChops
from playwright.sync_api import expect, sync_playwright

from pixel_world_preflight import ALTERNATIVES, ASSET_ID, ASSETS, OUTPUT, SAMPLING, read_json, report
from tests.world.browser_smoke import SAMPLE_DATA, sample_server

VIEWPORTS = {
    "desktop": (1200, 900, 1),
    "narrow": (390, 860, 1),
    "high-dpi": (390, 860, 2),
}
POSE_SECONDS = 4


def snapshot(page, base_url, scene, output=None):
    origin = urlsplit(base_url).netloc
    warnings = []
    page.on("pageerror", lambda error: warnings.append(str(error)))
    page.on("console", lambda message: warnings.append(message.text)
            if message.type == "warning" and "Mindaria" in message.text else None)

    def synthetic_only(route):
        url = urlsplit(route.request.url)
        assert url.netloc == origin, url.netloc
        if url.path == "/data/scene.json":
            route.fulfill(json=scene)
        elif url.path in SAMPLE_DATA:
            route.fulfill(json=SAMPLE_DATA[url.path])
        else:
            route.continue_()

    page.route("**/*", synthetic_only)
    now = datetime.now(timezone.utc)
    page.clock.install(time=now)
    page.clock.pause_at(now + timedelta(seconds=1))
    page.add_init_script("localStorage.setItem('mindoria-entered', '1')")
    page.goto(base_url)
    canvas = page.locator("#world-room canvas")
    expect(canvas).to_have_attribute("aria-label", scene["description"])
    expect(canvas).to_have_attribute("width", "1024")
    expect(canvas).to_have_attribute("height", "768")
    expect(page.locator("#world-status")).to_contain_text("循环播放中")
    at_entrance = canvas.screenshot()
    page.clock.run_for(POSE_SECONDS * 1000)
    at_desk = canvas.screenshot()
    assert at_entrance != at_desk
    if output:
        page.locator("#world-section").screenshot(path=output)
    assert not warnings, warnings
    with Image.open(BytesIO(at_desk)) as capture:
        return capture.convert("RGB")


def scenario_trace(page, scene, manifest, occupied):
    return page.evaluate(
        """async ({scene, manifest, occupied, seconds}) => {
            const {compileScene, poseAt} = await import('/world/scene.mjs');
            const plan = compileScene(scene, manifest);
            let fullSlotError;
            try {
                compileScene(occupied, manifest);
            } catch (error) {
                fullSlotError = error.message;
            }
            return {start: plan.start, path: plan.steps[0].path,
                interaction: plan.steps[1], pose: poseAt(plan, seconds), fullSlotError};
        }""",
        {"scene": scene, "manifest": manifest, "occupied": occupied, "seconds": POSE_SECONDS},
    )


def prop_bounds(scene, manifest):
    tile_size = manifest["tile_size"]
    bounds = {}
    feet = {}
    for prop in scene["props"]:
        slot = scene["room"]["slots"][prop["slot_id"]]
        asset = manifest["props"][prop["asset_id"]]
        width, height = asset["width"], asset["height"]
        if "anchor" in slot:
            x, bottom = slot["anchor"]
            left = floor(x - width / 2)
            feet[prop["id"]] = feet[slot["host"]] + 0.1
        else:
            bottom = (slot["y"] + slot["height"]) * tile_size
            left = slot["x"] * tile_size + (slot["width"] * tile_size - width) // 2
            feet[prop["id"]] = bottom
        bounds[prop["id"]] = (left, bottom - height, left + width, bottom)
    return bounds, feet


def intersects(a, b):
    return a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]


def verify_support(bounds, manifest):
    tray_box = bounds["prop-desk-surface"]
    desk_box = bounds["prop-desk"]
    scale = manifest["sprite_scale"]
    with Image.open(ASSETS / manifest["props"][ASSET_ID]["src"]) as tray:
        with Image.open(ASSETS / manifest["props"]["writing_desk"]["src"]) as desk:
            solid = tray.getchannel("A")
            desk_region = tuple((coordinate - desk_box[index % 2]) * scale
                                for index, coordinate in enumerate(tray_box))
            support = desk.getchannel("A").crop(desk_region)
    unsupported = sum(1 for x in range(solid.width) for y in range(solid.height)
                      if solid.getpixel((x, y)) and not support.getpixel((x, y)))
    bottom = solid.height - 1
    contact = [(solid.getpixel((x, bottom)), support.getpixel((x, bottom))) for x in range(solid.width)]
    supported_contact = sum(bool(tray_alpha and desk_alpha) for tray_alpha, desk_alpha in contact)
    report("desk_alpha_support", opaque_tray_pixels=solid.histogram()[255],
           opaque_tray_pixels_over_transparent_desk=unsupported,
           bottom_opaque_pixels=sum(bool(tray_alpha) for tray_alpha, _ in contact),
           bottom_supported_pixels=supported_contact, desk_region=desk_region)
    assert supported_contact == sum(bool(tray_alpha) for tray_alpha, _ in contact)
    return tuple(tray_box[index % 2] + coordinate / scale
                 for index, coordinate in enumerate(solid.getbbox()))


def png_data(image):
    data = BytesIO()
    image.save(data, format="PNG")
    return f"data:image/png;base64,{b64encode(data.getvalue()).decode('ascii')}"


def scale_view(page, manifest, viewport):
    rows = []
    for asset_id in (ALTERNATIVES[0], ASSET_ID, ALTERNATIVES[1]):
        asset = manifest["props"][asset_id]
        w, h = asset["width"], asset["height"]
        with Image.open(ASSETS / asset["src"]) as sprite:
            rows.append(
                f'<tr><th scope="row">{asset_id} <small>{w}×{h}</small></th>'
                f'<td><img src="{png_data(sprite.resize((w, h), SAMPLING))}" width="{w}" height="{h}" alt=""></td>'
                f'<td><img src="{png_data(sprite)}" width="{sprite.width}" height="{sprite.height}" alt=""></td></tr>'
            )
    page.set_content(f"""<!doctype html><meta charset="utf-8">
        <style>
        :root {{ font: 14px system-ui, sans-serif; color: #292923; }}
        body {{ margin: 12px; }}
        main {{ max-width: 510px; margin: auto; background: #ede9df; border-radius: 10px; padding: 16px; }}
        h1 {{ font-size: 18px; margin: 0 0 12px; }}
        table {{ width: 100%; border-collapse: collapse; }}
        th, td {{ padding: 7px 3px; border-bottom: 1px solid #d7d1c5; text-align: center; }}
        tr th:first-child {{ text-align: left; }}
        small {{ color: #5e5549; white-space: nowrap; }}
        img {{ image-rendering: pixelated; vertical-align: middle; }}
        p {{ margin-bottom: 0; }}
        </style>
        <main><h1>Mindraft tabletop scale</h1>
        <table><thead><tr><th scope="col">Prop</th><th scope="col">1×</th><th scope="col">4×</th>
        </tr></thead><tbody>{''.join(rows)}</tbody></table>
        <p>thread-spool-tray | 11×6 canvas, 9×5.75 visible | notebook 10×6.5 visible | desk-surface</p>
        </main>""")
    images = page.locator("tbody tr").nth(1).locator("img")
    sizes = images.evaluate_all("(images) => images.map(image => [image.clientWidth, image.clientHeight])")
    assert sizes == [[11, 6], [44, 24]]
    output = OUTPUT / f"scale-{viewport}.png"
    page.locator("main").screenshot(path=output, omit_background=True)
    report("isolated_browser_scale", viewport=viewport, css_sizes=sizes, file=output.name)


def capture_all(browser, base_url, scenes, occupied, manifest):
    tray_scene = scenes[ASSET_ID]
    tray_bounds, feet = prop_bounds(tray_scene, manifest)
    tray_box = verify_support(tray_bounds, manifest)
    comparison_ids = ("prop-chair", "prop-tea", "prop-bookshelf")
    assert all(not intersects(tray_box, tray_bounds[prop_id]) for prop_id in comparison_ids)
    desk_control = deepcopy(tray_scene)
    desk_control["props"].pop()
    desk_control["script"][1].update(prop_id="prop-desk", interaction="write")
    desk_control["description"] = "Synthetic | desk without mounted prop"
    for viewport, (width, height, dpr) in VIEWPORTS.items():
        context = browser.new_context(viewport={"width": width, "height": height},
                                      device_scale_factor=dpr, color_scheme="light")
        report("browser_viewport", viewport=viewport, css_size=[width, height], dpr=dpr, browser=browser.version)
        with closing(context.new_page()) as page:
            scale_view(page, manifest, viewport)
        with closing(context.new_page()) as page:
            control = snapshot(page, base_url, desk_control)
        for asset_id, scene in scenes.items():
            with closing(context.new_page()) as page:
                path = OUTPUT / f"room-{asset_id}-{viewport}.png"
                capture = snapshot(page, base_url, scene, output=path)
                trace = scenario_trace(page, scene, manifest, occupied)
            assert trace["start"] == [7, 9] and trace["pose"]["point"] == [3, 6] and trace["pose"]["frame"] == 3
            assert trace["interaction"]["animation"] == "interact"
            assert trace["fullSlotError"] == "Prop does not fit slot: prop-desk-notebook"
            report("browser_scene", viewport=viewport, asset_id=asset_id, file=path.name, **trace)
            if asset_id == ASSET_ID:
                changed = ImageChops.difference(capture, control).getbbox()
                scales = capture.width / 256, capture.height / 192
                assert changed and all(
                    abs(value - logical * scales[index % 2]) <= 2
                    for index, (value, logical) in enumerate(zip(changed, tray_box))
                ), (capture.size, changed, tray_box)
                actor_foot = (trace["pose"]["point"][1] + 1) * manifest["tile_size"] - 2
                assert feet["prop-desk"] < feet["prop-desk-surface"] < actor_foot
                report("occlusion", viewport=viewport, canvas_pixels=capture.size,
                       changed_pixels_bbox=changed, tray_logical_bbox=tray_box,
                       layer_sort_feet=[feet["prop-desk"], feet["prop-desk-surface"], actor_foot],
                       comparison_bounds={key: tray_bounds[key] for key in comparison_ids})
        context.close()


def main():
    manifest = read_json(ASSETS / "assets_manifest.json")
    scenes = {asset_id: read_json(OUTPUT / f"{asset_id}-scene.json") for asset_id in (ASSET_ID, *ALTERNATIVES)}
    occupied = read_json(OUTPUT / "full-slot-rejected-scene.json")
    with sample_server() as base_url, sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        capture_all(browser, base_url, scenes, occupied, manifest)
    report("browser_result", passed=True)


if __name__ == "__main__":
    main()

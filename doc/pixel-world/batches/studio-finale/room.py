"""Full-viewport comparisons and isolated live previews, using the sports batch harness."""
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

from check_live import check
from preview import serve
from review import capture, focus, furnish, replay, sample_server, views

ROOMS = {
    "practice": ("baking-station kitchen-prep-cart guitar-stand record-player",
                 "healthy-meal-station vocal-mic headphone-stand"),
    "study": ("hiking-kit keyboard-piano bedtime-table cat-tree",
              "study-station suitcase vanity-table"),
    "rest": ("reading-chair stretching-mat meditation-cushion dog-bed",
             "sofa yoga-kit"),
}
HABITS = ("每周做饭，每周称量食材分装备餐，每晚练唱，每天备考，每天听播客，每周出行打包，"
          "每天练瑜伽，每天护肤，每天在沙发放松，每周拉伸，每周听音乐，每周徒步，每天写作，每天喂猫，每天遛狗。")


def screenshots(output, keys, targets, actions):
    output.mkdir(parents=True, exist_ok=True)
    room, _ = furnish(keys, observation=HABITS)
    assert [p["asset_id"] for p in room["props"]] == keys
    with sample_server(Path("tests/fixtures/vaults/empty").resolve()) as url, sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        focus(room, "writing_desk")
        for view, width, dpr in views:
            capture(browser, url, output, view, room, width, dpr)
        if actions:
            for key in targets:
                ms = focus(room, key)
                for view, width, dpr in views:
                    name = f"{key}-{view}"
                    capture(browser, url, output, name, room, width, dpr, walk_ms=ms, approach_ms=ms - 230)
                    (output / f"{name}-write.png").replace(output / f"{name}-use.png")
            if "sofa" in keys:
                capture(browser, url, output, "vault", replay())
        browser.close()


if __name__ == "__main__":
    mode, name = sys.argv[1:3]
    if name == "dense":
        keys = ["writing_desk", *(key for _, group in ROOMS.values() for key in group.split())]
        keys.extend("reading-chair wall-calendar desk-timer wall-photo guitar-stand kitchen-prep-cart cat-tree".split())
        screenshots(Path(mode) / name, keys, [], False)
        sys.exit()
    peers, additions = ROOMS[name]
    targets = additions.split()
    keys = ["writing_desk", *peers.split()]
    if mode == "serve":
        serve(keys + targets, targets, observation=HABITS)
    elif mode == "check":
        check(sys.argv[3].rstrip("/"), targets)
    else:
        screenshots(Path(mode) / name, keys + targets[:int(sys.argv[3])], targets, "--actions" in sys.argv)

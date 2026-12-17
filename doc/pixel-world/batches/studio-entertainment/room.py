"""Capture or serve the entertainment room using the studio review utilities."""
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

from check_live import check
from preview import serve
from review import capture, focus, furnish, replay, sample_server, views

HABITS = "每周跑步，每周在家看电影，每周玩主机游戏。"

PEERS = "writing_desk laptop-dock record-player tea_table".split()
TARGETS = ["tv-stand", "console-station"]
EXTRAS = "keyboard-piano dumbbell-rack reading-chair".split()
ROOM = PEERS + EXTRAS + TARGETS
PAIRED = PEERS + ["keyboard-piano", "tv-stand", "running-shoes", "console-station"]


def paired(browser, url, output):
    room, _ = furnish(PAIRED, observation=HABITS)
    assert [p["asset_id"] for p in room["props"]] == PAIRED
    ms = focus(room, "console-station")
    for view, width, dpr in views:
        name = f"paired-{view}"
        capture(browser, url, output, name, room, width, dpr, walk_ms=ms)
        (output / f"{name}-write.png").replace(output / f"{name}-use.png")


def screenshots(output, count):
    output.mkdir(parents=True, exist_ok=True)
    with sample_server(Path("tests/fixtures/vaults/empty").resolve()) as url, sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        keys = PEERS + EXTRAS + TARGETS[:count]
        room, _ = furnish(keys, observation=HABITS)
        assert [p["asset_id"] for p in room["props"]] == keys
        for key in ["writing_desk", *TARGETS[:count]]:
            ms = focus(room, key)
            for view, width, dpr in views:
                name = f"{key}-{view}"
                capture(browser, url, output, name, room, width, dpr, walk_ms=ms,
                        approach_ms=500 if key == "writing_desk" else ms - 230)
                if key == "writing_desk":
                    (output / f"{name}-walk.png").replace(output / f"{view}.png")
                    (output / f"{name}-write.png").unlink()
                else:
                    (output / f"{name}-write.png").replace(output / f"{name}-use.png")
        if count == 2:
            paired(browser, url, output)
            capture(browser, url, output, "vault", replay())
            dense, _ = furnish(ROOM + "wall-photo desk-timer wall-calendar running-shoes "
                               "basketball-stand badminton-kit stretching-mat".split(), observation=HABITS)
            assert len(dense["props"]) == 16
            for view, width, dpr in views:
                capture(browser, url, output, f"dense-{view}", dense, width, dpr)
        browser.close()


if __name__ == "__main__":
    if sys.argv[1] == "serve":
        serve(PAIRED if "--paired" in sys.argv else ROOM, TARGETS, observation=HABITS)
    elif sys.argv[1] == "check":
        check(sys.argv[2].rstrip("/"), TARGETS)
    else:
        screenshots(Path(sys.argv[1]), int(sys.argv[2]))

"""Capture redacted vault and blind S1–12 comparisons from replay.py output."""
import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

from review import assets, capture, manifest, sample_server, scene


def capture_samples(source, output):
    output.mkdir(parents=True, exist_ok=True)
    with sample_server(Path("tests/fixtures/vaults/empty").resolve()) as url, sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        for name in [f"S{i}" for i in range(1, 13)] + ["vault"]:
            path = source / (name + ".json")
            if name == "vault" and not path.exists():
                continue
            room = scene._read_json(path)
            for field in ("description", "bubble"):
                room[field] = re.sub(r"\S", "＊", room[field])
            scene._validate_script(room["script"], *scene._scene_catalog(room, manifest, assets))
            capture(browser, url, output, name, room)
        browser.close()


if __name__ == "__main__":
    capture_samples(Path(sys.argv[1]), Path(sys.argv[2]))

"""Serve only the synthetic concept boards and their thumbnails."""
import functools
import shutil
import tempfile
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

# Leave room for parallel module requests when switching preview frames.
class PreviewServer(ThreadingHTTPServer):
    request_queue_size = 64


root = Path(__file__).resolve().parent
screens = root.parents[1] / "screenshots" / root.name
with tempfile.TemporaryDirectory() as folder:
    for name in ("index.html", "design.css", "room.png", "second.css", "second.mjs", "sun.html", "sun.css", "sun.mjs", "meadow.mjs", "logos.html"):
        shutil.copy(root / name, folder)
    shutil.copytree(root / "logos", Path(folder) / "logos")
    shutil.copytree(root / "spirits", Path(folder) / "spirits")
    dashboard = root.parents[2] / "dashboard"
    # The punctuation study reuses only public artwork and the empty shell.
    shutil.copytree(root / "question", Path(folder) / "question")
    for asset in ("style.css", "icons.mjs", "shell.mjs", "garden/meadow.mjs",
                  "garden/weather.mjs", "garden/replies.mjs", "garden/hardware.mjs",
                  "garden/sprout.mjs"):
        target = Path(folder) / "question" / "ui" / asset
        target.parent.mkdir(exist_ok=True, parents=True)
        shutil.copy(dashboard / asset, target)
    for asset in ("assets/assets_manifest.json", "assets/studio.png", "assets/desk.png",
                  "assets/tea.png", "assets/resident.png", "fixtures/studio-furnished-v1.json",
                  "world/stage.css", "world/scene.mjs", "world/sample.mjs",
                  "renderers/pixel_world_renderer.mjs", "vendor/kaplay-3001.0.19/kaplay.mjs"):
        target = Path(folder) / asset
        target.parent.mkdir(exist_ok=True, parents=True)
        shutil.copy(dashboard / asset, target)
    for key in "abcdef":
        if (screens / f"{key}.png").exists():
            shutil.copy(screens / f"{key}.png", folder)
    PreviewServer(("127.0.0.1", 8745), functools.partial(
        SimpleHTTPRequestHandler, directory=folder)).serve_forever()

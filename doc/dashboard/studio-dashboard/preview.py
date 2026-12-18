"""Serve only the synthetic concept boards and their thumbnails."""
import functools
import shutil
import tempfile
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

root = Path(__file__).resolve().parent
screens = root.parents[1] / "screenshots" / root.name
with tempfile.TemporaryDirectory() as folder:
    for name in ("index.html", "design.css", "room.png"):
        shutil.copy(root / name, folder)
    for key in "abc":
        if (screens / f"{key}.png").exists():
            shutil.copy(screens / f"{key}.png", folder)
    ThreadingHTTPServer(("127.0.0.1", 8745), functools.partial(
        SimpleHTTPRequestHandler, directory=folder)).serve_forever()

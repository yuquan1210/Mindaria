"""Serve the synthetic Batch 06 room on loopback until Ctrl-C."""
import json
import shutil
import sys
from http.server import ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory

from scripts.serve import make_handler
from review import floor, focus, furnish, scene, targets, schema, manifest, assets
from tests.world.browser_smoke import SAMPLE_DATA


def serve():
    with TemporaryDirectory() as temp:
        root = Path(temp) / "dashboard"
        shutil.copytree(scene.DASHBOARD_DIR, root, ignore=shutil.ignore_patterns("data"))
        (root / "data").mkdir()
        room, _ = furnish(floor)
        steps = []
        # Seven walks and interactions exceed the twelve-step scene limit.
        group = targets[4:] if "--activity" in sys.argv else targets[:4]
        for target in group:
            focus(room, target)
            steps.extend(room["script"][:2])
        room["script"] = steps
        scene.validate(room, schema)
        scene._validate_script(steps, *scene._scene_catalog(room, manifest, assets))
        for path, data in {**SAMPLE_DATA, "/data/scene.json": room}.items():
            (root / path.lstrip("/")).write_text(json.dumps(data))
        handler = make_handler({"notes_vault_path": temp}, root)
        with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
            print(f"http://127.0.0.1:{server.server_port}", flush=True)
            server.serve_forever()


if __name__ == "__main__":
    serve()

"""Serve the synthetic Batch 03 rooms on loopback until Ctrl-C."""
import json
import shutil
import threading
from contextlib import ExitStack
from http.server import ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory

from scripts.serve import make_handler
from review import floor, focus, furnish, scene, rooms, schema, manifest, assets
from tests.world.browser_smoke import SAMPLE_DATA


def serve():
    with ExitStack() as stack:
        for name in ("plant", "tray", "chair"):
            temp = stack.enter_context(TemporaryDirectory())
            root = Path(temp) / "dashboard"
            shutil.copytree(scene.DASHBOARD_DIR, root, ignore=shutil.ignore_patterns("data"))
            (root / "data").mkdir()
            targets = rooms[name]
            room, _ = furnish(floor + targets)
            steps = []
            sequence = ["reading-footstool", "reading-chair"] if name == "chair" else [targets[-1], *targets[:-1]]
            for target in sequence:
                focus(room, target)
                steps.extend(room["script"][:2])
            room["script"] = steps
            scene.validate(room, schema)
            scene._validate_script(steps, *scene._scene_catalog(room, manifest, assets))
            for path, data in {**SAMPLE_DATA, "/data/scene.json": room}.items():
                (root / path.lstrip("/")).write_text(json.dumps(data))
            handler = make_handler({"notes_vault_path": temp}, root)
            server = stack.enter_context(ThreadingHTTPServer(("127.0.0.1", 0), handler))
            threading.Thread(target=server.serve_forever, daemon=True).start()
            stack.callback(server.shutdown)
            print(name, f"http://127.0.0.1:{server.server_port}", flush=True)
        threading.Event().wait()


if __name__ == "__main__":
    serve()

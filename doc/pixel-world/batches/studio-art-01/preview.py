"""Serve isolated Dashboard copies for the two desk alternatives."""
import json
import shutil
from http.server import ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Event, Thread

from scripts.serve import make_handler
from review import floor, focus, furnish, scene
from tests.world.browser_smoke import SAMPLE_DATA


def serve():
    with TemporaryDirectory() as temp:
        servers = []
        for key in ("desk-timer", "desk-notebook"):
            root = Path(temp) / key
            shutil.copytree(scene.DASHBOARD_DIR, root, ignore=shutil.ignore_patterns("data"))
            (root / "data").mkdir()
            room, _ = furnish(floor + [key])
            steps = []
            for target in [key, "pour-over-coffee", "reading-chair", "tea_table", "reading-footstool"]:
                focus(room, target)
                steps.extend(room["script"][:2])
            room["script"] = steps
            scene.validate(room, scene._read_json(root / "world/schema/scene-v1.json"))
            scene._validate_script(steps, *scene._scene_catalog(
                room, scene._read_json(root / "assets/assets_manifest.json"), root / "assets"))
            for path, data in {**SAMPLE_DATA, "/data/scene.json": room}.items():
                (root / path.lstrip("/")).write_text(json.dumps(data))
            handler = make_handler({"notes_vault_path": temp}, root)
            server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
            servers.append(server)
            Thread(target=server.serve_forever, daemon=True).start()
            print(key, f"http://127.0.0.1:{server.server_port}", flush=True)
        try:
            Event().wait()
        finally:
            for server in servers:
                server.shutdown()
                server.server_close()


if __name__ == "__main__":
    serve()

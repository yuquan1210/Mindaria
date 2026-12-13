"""Check incremental additions and cache reuse on a private copy of the saved scene."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from scripts import scene, utils
from tests.test_scene import behavior, memory_for

source = Path.home() / "Developer/notes-vault/.mindraft/scene_state.json"
original = source.read_bytes()
previous = json.loads(original)
assets = Path("dashboard/assets")
manifest = json.loads((assets / "assets_manifest.json").read_text())
with TemporaryDirectory() as temp, patch.object(scene, "_publish_scene"), patch.object(scene, "get_llm") as factory:
    config = {"notes_vault_path": temp}
    path = utils.get_scene_state_path(config)
    utils.safe_write_json(path, previous)
    for key in ("practice-drums", "cello-stand", "floor-harp"):
        catalog, _ = scene._scene_catalog(previous["scene"], manifest, assets)
        target = catalog["candidate_props"][key]
        response = behavior("resting", [
            dict(action="walk_to", station_id=target["station_id"]),
            dict(action="interact", prop_id=target["prop_id"], interaction="play", seconds=3),
        ], "在家练习一段旋律。")
        factory.return_value.chat_json.return_value = dict(response, add_prop={"asset_id": key})
        memory = memory_for("wellbeing", "recovery_activities", ["练习 " + key])
        factory.reset_mock()
        scene.generate_scene(config, memory)
        scene.generate_scene(config, memory)
        factory.return_value.chat_json.assert_called_once()
        state = json.loads(path.read_text())
        assert state["revision"] == previous["revision"] + 1
        assert state["evolution_log"][:-1] == previous["evolution_log"]
        assert state["scene"]["props"][:-1] == previous["scene"]["props"]
        assert state["scene"]["props"][-1]["asset_id"] == key
        assert state["scene"]["character"] == previous["scene"]["character"]
        print(key, target["station_id"], "PASS")
        previous = state
assert source.read_bytes() == original

"""Opt-in synthetic scene_director verification. Run with PYTHONPATH=. from root."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
from scripts import scene, utils
from tests.test_scene import memory_for

with TemporaryDirectory() as temp:
    config = utils.load_config()
    config["notes_vault_path"] = temp
    client = scene.get_llm(config)
    memory = memory_for("wellbeing", "recovery_activities", ["每晚从左上方的墙上小书架取一本书，安静读几页，再放回墙架。"])
    with patch.object(scene, "_publish_scene"), patch.object(scene, "get_llm", return_value=client), \
            patch.object(client, "chat_json", wraps=client.chat_json) as calls:
        scene.generate_scene(config, memory)
        state = json.loads(utils.get_scene_state_path(config).read_text())
        print(config["llm_provider"], config["llm_model"], calls.call_count, state["evolution_log"])
        count = calls.call_count
        scene.generate_scene(config, memory)
        assert calls.call_count == count

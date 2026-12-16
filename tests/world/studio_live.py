"""Opt-in live director check using a private copy of the configured vault."""
import argparse
import json
import shutil
from pathlib import Path
from unittest.mock import patch

from filelock import FileLock

from scripts import memory as memory_ops, process_notes, scene, utils
from scripts.memory_state import create_initial_memory

SAMPLE = """过去一年直到现在，我每周三次在家练架子鼓，每晚练大提琴，每天睡前在垫子上拉伸，
每天早晨坚持手冲咖啡。这四个习惯都还在继续。朋友在弹竖琴，我想学烘焙，去年已停止练吉他。"""


def check_year(config, llm):
    memory = create_initial_memory()
    life = memory["active_memory"]["life"]
    life["current_routines"] = ["每天晚上固定练习大提琴，这项长期习惯一直持续至今。"] * 100
    life["current_routines"].extend(f"天气样本{i}，晴。" for i in range(101, 366))
    with patch.object(llm, "chat_json", wraps=llm.chat_json) as calls:
        assert memory_ops.compress_memory(memory, llm, config)
        assert "大提琴" in str(memory["active_memory"]["_condensed"])
        assert len(memory["history_archive"]) == 1
        print("compression calls", calls.call_count)
        calls.reset_mock()
        memory["active_memory"]["life"]["interests_observed"] = [
            "想学烘焙。朋友每天弹竖琴。我去年已经停止练吉他。只去过一次茶馆。每天跑步。"]
        scene.generate_scene(config, memory)
        props = scene._read_json(utils.get_scene_state_path(config))["scene"]["props"]
        print("director calls", calls.call_count, "assets", [p["asset_id"] for p in props])
        assert sorted(p["asset_id"] for p in props) == ["cello-stand", "running-shoes"]


def main(root, year):
    config = utils.load_config()
    root.mkdir(mode=0o700)
    vault = root / "vault"
    if not year:
        shutil.copytree(Path(config["notes_vault_path"]), vault, symlinks=True, ignore=shutil.ignore_patterns(".git"))
    config["notes_vault_path"] = str(vault)
    state_path = utils.get_scene_state_path(config)
    assert state_path.resolve().is_relative_to(root.resolve())
    dashboard = root / "dashboard"
    dashboard.mkdir()
    for folder in ("assets", "fixtures", "world"):
        (dashboard / folder).symlink_to(scene.DASHBOARD_DIR / folder)
    llm = scene.get_llm(config)
    if year:
        with (FileLock(root / ".mindraft.lock"), patch.object(scene, "DASHBOARD_DIR", dashboard),
              patch.object(scene, "get_llm", return_value=llm)):
            return check_year(config, llm)
    old = scene._read_json(state_path)
    utils.safe_write_json(root / "before.json", old["scene"])
    memory = scene._read_json(utils.get_memory_path(config))
    sample = {"name": "studio-check.md", "content": SAMPLE}
    result = process_notes._call_with_retry(sample, memory, llm, config)
    process_notes.apply_memory_updates(memory["active_memory"], result["memory_updates"])
    signals = str(memory["active_memory"])
    print("retained signals", [word for word in ("鼓", "大提琴", "拉伸", "手冲") if word in signals])
    print(config["llm_provider"], config["llm_model"], "fragments", len(result["notes"]))
    original = llm.chat_json

    def audited_call(system, user):
        response = original(system=system, user=user)
        observations = json.loads(user)["observations"]
        for item in response.get("add_props", []):
            references = item.get("evidence", [])
            evidence = [row["text"] for row in observations if row["id"] in references]
            words = "架子鼓 大提琴 拉伸 手冲 每天 每周 每晚 长期 坚持 习惯 经常 做饭 洗衣 清扫 手写 电脑".split()
            print(item.get("asset_id"), references, [word for word in words if word in str(evidence)])
        return response

    with (FileLock(root / ".mindraft.lock"), patch.object(scene, "DASHBOARD_DIR", dashboard),
          patch.object(scene, "get_llm", return_value=llm), patch.object(llm, "chat_json", side_effect=audited_call) as calls):
        scene.generate_scene(config, memory)
        new = scene._read_json(state_path)
        assert new["evolution_log"][:-1] == old["evolution_log"]
        assert new["scene"]["props"][:len(old["scene"]["props"])] == old["scene"]["props"]
        added = [item["asset_id"] for item in new["evolution_log"][-1]["changes"]["add_props"]]
        print("director calls", calls.call_count, "revision", new["revision"], "added", added)
        assert {"practice-drums", "cello-stand"} <= set(added)
        assert not {"floor-harp", "baking-station", "guitar-stand"}.intersection(added)
        export = dashboard / "data/scene.json"
        export.unlink()
        calls.reset_mock()
        scene.generate_scene(config, memory)
        calls.assert_not_called()
        assert scene._read_json(export) == new["scene"]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path, help="New private directory for isolated results")
    parser.add_argument("--year", action="store_true", help="Synthetic compression and negative signals only")
    args = parser.parse_args()
    main(args.root, args.year)

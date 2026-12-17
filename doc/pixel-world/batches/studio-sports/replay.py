"""Run the studio coverage observations against an isolated Dashboard and scene store."""
import json
import re
import shutil
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from scripts import scene
from scripts.memory_state import create_initial_memory
from scripts.utils import load_config

SAMPLES = [
    ("电脑工作、力量训练、跑步", "朋友每周骑行"),
    ("电脑工作、听播客、主机游戏、家庭观影", "我已经停止跑步"),
    ("读书、养猫、养鱼", "打算养狗"),
    ("读书、遛狗、跑步", "我从不养猫"),
    ("旅行规划、骑行、露营", "只钓过一次鱼"),
    ("旅行规划、钓鱼、摄影", "计划露营"),
    ("做饭、打篮球、打羽毛球", "只看骑行比赛"),
    ("做饭、桌游、拼图", "只玩过一次棋"),
    ("听音乐、练唱、数字绘画、拼装模型", "我不弹琴"),
    ("听音乐、护肤、冥想、手冲", "同事每周练唱"),
    ("按营养计划称量并分装备餐、手冲", ""),
    ("读书、备考、听播客、频繁出行打包、练瑜伽、在沙发放松", "我没有规划行程"),
]


NEGATIVE = [
    "我想尝试{}，还没开始。",
    "我只试过一次{}。",
    "朋友每周都在{}。",
    "我从不{}。",
    "我已经停止{}。",
]


def run(name, signals=None, verify_assets=("running-shoes", "dumbbell-rack", "badminton-kit"), *, sample=None):
    config = load_config()
    with TemporaryDirectory() as tmp:
        root = Path(tmp)
        dashboard = root / "dashboard"
        dashboard.mkdir()
        for folder in ("assets", "world", "fixtures"):
            (dashboard / folder).symlink_to(scene.DASHBOARD_DIR / folder)
        (dashboard / "data").mkdir()
        original = Path(config["notes_vault_path"]) / ".mindraft"
        config["notes_vault_path"] = str(root)
        state = scene.get_scene_state_path(config)
        state.parent.mkdir(exist_ok=True)
        before = None
        if name in ("vault", "vault3"):
            shutil.copyfile(original / state.name, state)
            before = scene._read_json(state)
            memory = scene._read_json(original / "memory.json")
            observations = ["我连续三个月每周三次做哑铃力量训练，每周两次跑步，每周末打羽毛球。"]
            if name == "vault3":
                observations = ["我连续三个月每周三次做哑铃力量训练。", "我连续三个月每周两次跑步。",
                                "我连续三个月每周末都打羽毛球。"]
        elif signals is not None or sample is not None:
            memory = create_initial_memory()
            observations = []
        elif name.startswith("N"):
            memory = create_initial_memory()
            if name == "N6":
                observations = ["我每周健身，想买跑鞋，只看自行车比赛，只看篮球比赛，每周参加球类活动。"]
            else:
                pattern = NEGATIVE[int(name[1:]) - 1]
                observations = [pattern.format(activity) for activity in ("力量训练", "跑步", "骑行", "打篮球", "打羽毛球")]
        else:
            memory = create_initial_memory()
            habits, noise = SAMPLES[int(name[1:]) - 1]
            observations = [f"我最近连续三周每周都在做的事是{habit}。" for habit in habits.split("、")]
            if noise:
                observations.append(noise)
        if signals is not None:
            observations = signals
        memory["active_memory"]["life"]["current_routines"].extend(observations)
        model = scene.get_llm(config)
        if sample is not None:
            from scripts import process_notes
            with patch.object(model, "chat_json", wraps=model.chat_json) as note_calls:
                result = process_notes._call_with_retry(sample, memory, model, config)
                process_notes.apply_memory_updates(memory["active_memory"], result["memory_updates"])
                print(name, "note calls", note_calls.call_count, result["notes"], result["memory_updates"])
        with patch.object(scene, "DASHBOARD_DIR", dashboard), patch.object(scene, "get_llm", return_value=model), \
                patch.object(model, "chat_json", wraps=model.chat_json) as calls, \
                patch.object(scene, "_stage", wraps=scene._stage) as stage:
            scene.generate_scene(config, memory)
            room = scene._read_json(dashboard / "data/scene.json")
            result = scene._read_json(state)
            assert result["scene"] == room
            if before:
                assert result["revision"] > before["revision"]
                assert result["evolution_log"][:len(before["evolution_log"])] == before["evolution_log"]
                assert room["props"][:len(before["scene"]["props"])] == before["scene"]["props"]
            attempts = calls.call_count
            context = json.loads(calls.call_args.kwargs["user"])
            scene.generate_scene(config, memory)
            assert stage.called and calls.call_count == attempts
            assert scene._read_json(state) == result
            print(name, attempts, len(context["catalog"]["candidate_props"]), len(calls.call_args.kwargs["user"]),
                  [p["asset_id"] for p in room["props"]], room["script"], flush=True)
            proposals = stage.call_args.args[0].get("add_props", [])
            if before:
                for field in ("bubble", "description"):
                    room[field] = re.sub(r"\S", "＊", room[field])
                output = Path(sys.argv[1])
                output.mkdir(parents=True, exist_ok=True)
                filename = "vault.json" if name == "vault3" else "vault-combined.json"
                (output / filename).write_text(json.dumps(room, ensure_ascii=False))
                for proposal in proposals:
                    if proposal["asset_id"] in verify_assets:
                        print(proposal["asset_id"], "uses synthetic signal",
                              any(context["observations"][ref - 1]["text"] in observations
                                  for ref in proposal["evidence"]))
            else:
                output = Path(sys.argv[1])
                output.mkdir(parents=True, exist_ok=True)
                (output / f"{name}.json").write_text(json.dumps(room, ensure_ascii=False))
                print(name, "evidence", [(p["asset_id"], p["evidence"]) for p in proposals], flush=True)


if __name__ == "__main__":
    with ProcessPoolExecutor(max_workers=4) as pool:
        list(pool.map(run, sys.argv[2:] or [f"S{i}" for i in range(1, 13)]))

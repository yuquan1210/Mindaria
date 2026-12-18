"""Run the common 12 director scenarios and Stage 4B D–F variants."""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from replay import NEGATIVE, SAMPLES, run

TARGETS = {
    "healthy-meal-station": "按营养计划称量并分装备餐",
    "vocal-mic": "练唱",
    "vanity-table": "护肤",
    "writing_desk": "备考",
    "headphone-stand": "听播客",
    "suitcase": "频繁出行打包",
    "stretching-mat": "练瑜伽",
    "sofa": "在沙发放松",
}
STUDY = list(TARGETS)[3:]
SIGNALS = ["我连续三个月每周都在家练唱。", "我连续三个月每天早晨练瑜伽。"]
VARIANTS = {
    "series": ["电脑工作", "听播客", "主机游戏", "追剧"],
    "both": ["电脑工作", "听播客", "主机游戏", "在家看电影", "追剧"],
    "short": ["电脑工作", "听播客", "主机游戏", "只刷短视频"],
    "music": ["听音乐"], "meeting": ["线上会议"],
    "wash": ["听音乐", "普通洗漱", "冥想", "手冲"],
    "portion": [TARGETS["healthy-meal-station"]],
    **{key: ["读书", TARGETS[key]] for key in STUDY},
    "office": ["读书", "普通办公"], "listen": ["读书", "听音乐"],
    "plan": ["读书", "规划行程"], "stretch": ["读书", "拉伸"], "tired": ["读书"],
}
EXPECTED = {
    "S2": ["headphone-stand"], "S9": ["vocal-mic"], "S10": ["vanity-table"],
    "S11": ["healthy-meal-station"], "S12": STUDY,
    "stretch": ["stretching-mat"],
    "portion": ["healthy-meal-station"], "vault3": ["vocal-mic", "stretching-mat"],
    "note": ["vocal-mic", "stretching-mat"],
    **{key: [key] for key in STUDY},
    **{key: ["headphone-stand"] for key in ("series", "both", "short")},
}


def check(name):
    if name == "note":
        run(name, sample={"name": "practice.md", "content": "".join(SIGNALS)})
    elif name == "vault3":
        run(name, signals=SIGNALS, verify_assets=EXPECTED[name])
    elif name.startswith("N"):
        run(name, signals=[NEGATIVE[int(name[1:]) - 1].format(h) for h in TARGETS.values()])
    elif name in VARIANTS:
        signals = [f"我最近连续三周每周都在做的事是{habit}。" for habit in VARIANTS[name]]
        if name in ("series", "both", "short"):
            signals.append(SAMPLES[1][1])
        if name == "tired":
            signals.append("我昨天有一次特别疲劳。")
        run(name, signals=signals)
    else:
        run(name)
    output = Path(sys.argv[1]) / ("vault.json" if name == "vault3" else f"{name}.json")
    selected = [p["asset_id"] for p in json.loads(output.read_text())["props"]]
    # The vault already has a desk, and ordinary office work can also use it.
    optional = {"writing_desk"} if name in ("vault3", "office") else set()
    assert (TARGETS.keys() & set(selected)) - optional == set(EXPECTED.get(name, [])), (name, selected)
    if name in ("series", "both", "short"):
        assert selected.count("tv-stand") == int(name != "short")
    if name in ("S11", "portion"):
        assert "kitchen-prep-cart" not in selected
    if name == "S12":
        assert "wall-map" not in selected


if __name__ == "__main__":
    cases = [f"S{i}" for i in range(1, 13)] + [f"N{i}" for i in range(1, 6)] + list(VARIANTS) + ["vault3", "note"]
    with ProcessPoolExecutor(max_workers=4) as pool:
        # Let independent scenarios finish even when one provider response fails.
        pending = {name: pool.submit(check, name) for name in sys.argv[2:] or cases}
        failed = {}
        for name, task in pending.items():
            if task.exception():
                failed[name] = str(task.exception())
        if failed:
            raise RuntimeError(failed)

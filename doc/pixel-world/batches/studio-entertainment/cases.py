"""Entertainment variants of the common studio director replay."""
import json
import sys
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor

from replay import NEGATIVE, SAMPLES, run

TARGETS = ("tv-stand", "console-station")
CASES = {
    "series": ["追剧"],
    "both": ["在家看电影", "追剧"],
    "short": ["只刷短视频"],
    "no-play": ["开发主机游戏", "观看游戏直播", "摘录影评", "去电影院看电影"],
    "generic": ["玩游戏", "玩手机游戏", "用电脑办公"],
    "vault3": ["我连续三个月每周五在家看电影，每晚追剧。", "我连续三个月每周末都用游戏主机玩游戏。"],
}


def generate(name):
    if name == "note":
        return run(name, sample={"name": "entertainment.md", "content": "".join(CASES["vault3"])})
    if name.startswith("S"):
        return run(name)
    if name.startswith("N"):
        signals = [NEGATIVE[int(name[1:]) - 1].format(habit) for habit in ("在家看电影", "追剧", "玩主机游戏")]
    elif name == "vault3":
        signals = CASES[name]
    else:
        habits = CASES[name]
        variant = name in ("series", "both", "short")
        if variant:
            habits = SAMPLES[1][0].split("、")[:-1] + habits
        signals = [f"我最近连续三周每周都在做的事是{habit}。" for habit in habits]
        if variant:
            signals.append(SAMPLES[1][1])
    run(name, signals=signals, verify_assets=TARGETS)


def check(name):
    generate(name)
    output = Path(sys.argv[1]) / ("vault.json" if name == "vault3" else f"{name}.json")
    props = json.loads(output.read_text())["props"]
    selected = sorted(p["asset_id"] for p in props if p["asset_id"] in TARGETS)
    if name in {"S2", "series", "both", "vault3", "note"}:
        expected = sorted(TARGETS)
    elif name == "short":
        expected = ["console-station"]
    else:
        expected = []
    assert selected == expected, (name, selected, expected)


if __name__ == "__main__":
    cases = [f"S{i}" for i in range(1, 13)] + [f"N{i}" for i in range(1, 6)] + list(CASES) + ["note"]
    with ProcessPoolExecutor(max_workers=4) as pool:
        list(pool.map(check, sys.argv[2:] or cases))

"""Pet evidence variants for the shared studio director replay."""
import json
import sys
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor

from replay import NEGATIVE, run

TARGETS = ("cat-tree", "dog-bed")
SIGNALS = ["我连续三个月每天早晚喂猫、清理猫砂。", "我连续三个月每天晚饭后都牵狗出门遛狗。"]


def check(name):
    if name == "note":
        run(name, sample={"name": "pets.md", "content": "".join(SIGNALS)})
    elif name == "vault3":
        run(name, signals=SIGNALS, verify_assets=TARGETS)
    elif name == "passive":
        run(name, signals=["我每晚看猫视频。", "我散步时经常偶遇犬只。"])
    elif name.startswith("N"):
        run(name, signals=[NEGATIVE[int(name[1:]) - 1].format(h) for h in ("养猫", "遛狗")])
    else:
        run(name)
    output = Path(sys.argv[1]) / ("vault.json" if name == "vault3" else f"{name}.json")
    props = json.loads(output.read_text())["props"]
    selected = sorted(p["asset_id"] for p in props if p["asset_id"] in TARGETS)
    expected = {"S3": ["cat-tree"], "S4": ["dog-bed"], "vault3": list(TARGETS), "note": list(TARGETS)}
    assert selected == expected.get(name, []), (name, selected)


if __name__ == "__main__":
    cases = [f"S{i}" for i in range(1, 13)] + [f"N{i}" for i in range(1, 6)] + ["passive", "vault3", "note"]
    with ProcessPoolExecutor(max_workers=4) as pool:
        list(pool.map(check, sys.argv[2:] or cases))

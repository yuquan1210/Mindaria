# 单房间容量检查 · 2026-12-13

[回到首发计划](PLAN.md) · 基线 `397513c` · CPython 3.14.7 · 素材兼容版本 2.0.0

## 摆得下多少

从 v2 空房开始，每步在当前可摆放的候选 ID 中等概率选一件，按正式解析器放入，直到候选为空。随机种子 0–255，每步重算候选和站点可达性。无模型调用，不访问笔记。模拟目的是测试空间，不代表人的兴趣分布，也不保证达到理论最大容量。

| 最终件数 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 房间数 | 2 | 7 | 34 | 89 | 65 | 43 | 15 | 1 |

中位数 18。空房提供 33 个候选，书桌出现后才会解锁四个桌面选项。所有组合最终都不能继续添置。空格往往仍有剩余，下一件需要连续空间、正确挂点和可用站点。

## 某件放不下时还能放别的吗

在同一批模拟的每个阶段，先看还有多少房间有合法候选，再从中筛出尚无架子鼓的房间。用清单中的 `practice-drums`（地面 3×2）作为大件探针，不改变随机选择。

| 已有件数 | 到达该阶段 | 仍有候选 | 仍有候选且尚无鼓 | 其中放不下鼓 |
| --- | ---: | ---: | ---: | ---: |
| 10 | 256 | 256 | 179 | 9 |
| 12 | 256 | 256 | 164 | 34 |
| 15 | 256 | 254 | 147 | 115 |
| 18 | 213 | 124 | 84 | 80 |

15 件时的 115 间中，111 间仍有其他地面候选。种子 3 的第 16 件若指定为鼓会失败，但大提琴架能放在 `floor-5-3`。这只说明几何可行，仍需独立的练琴依据。18 件作为密度样例，不用作停止线。

## 一组候选如何避免争用同一位置

额外用固定顺序试放 `writing_desk bookshelf tea_table practice-drums guitar-stand stretching-mat wall-calendar desk-timer desk-plant`。空房里书柜与吉他都推荐 `east_wall`，鼓和拉伸垫都推荐 `west_corner`，两件桌面物品起初均不可用。若直接复用第一轮的位置就会冲突。

每件之后重算候选，吉他改用 `back_center`，垫子改用 `east_corner`。书桌解锁计时器，计时器占用挂点后跳过桌面盆栽。整批与前四件、后五件两次试放的结果一致，重试同一序列仍为八件。场景 schema、站点和示例剧本校验通过。这是内存中的放置试验，未验证真实模型、批量持久化或所有顺序等价。

## 画面能否看清

按渲染器的底边和水平居中算法放置 4× PNG，取 alpha > 8 的像素，检查两件独立地面物品的交集占较小一件可见面积的比例。只要一对超过 5% 就记录该房间。这个阈值用于筛查，无法判断遮挡的是影子还是关键细节。桌面承托、墙饰、人物与运动未计入。

| 已添置件数（含挂件） | 6 | 8 | 10 | 12 | 15 | 各自停止时 |
| --- | --- | --- | --- | --- | --- | --- |
| 超过 5% 的房间数 / 256 | 3 | 21 | 51 | 99 | 161 | 235 |

[床头桌与书桌](../screenshots/studio-planning/desk-overlap.png)的交集为 1,122 个 4× 像素，约占较小一件的 9.4%。两者各自的地面占地和站点都合法。先把这一场景作为选址回归用例。

### 复现统计

在仓库根目录、已安装项目依赖和 Pillow 的环境运行以下 Python。仅构建内存中的合成场景。基线变化后需重新测量。

```python
from collections import Counter
from functools import lru_cache
from itertools import combinations
import json
from pathlib import Path
import random
from statistics import median
from PIL import Image
from jsonschema import validate
from scripts import scene

assets = Path("dashboard/assets")
manifest = json.loads((assets / "assets_manifest.json").read_text())
empty = json.loads(Path("dashboard/fixtures/studio-scene.json").read_text())
assert manifest["sprite_scale"] == 4 and manifest["tile_size"] == 16

@lru_cache(None)
def mask(key, x, y):
    with Image.open(assets / manifest["props"][key]["src"]) as png:
        alpha = png.convert("RGBA").getchannel("A")
    return {(4*x+i, 4*y+j) for i in range(alpha.width) for j in range(alpha.height)
            if alpha.getpixel((i, j)) > 8}

def overlaps(room):
    masks = []
    for prop in room["props"]:
        slot = room["room"]["slots"][prop["slot_id"]]
        if "anchor" in slot:
            continue
        key = prop["asset_id"]
        art = manifest["props"][key]
        x = 16*slot["x"] + (16*slot["width"] - art["width"]) // 2
        y = 16*(slot["y"] + slot["height"]) - art["height"]
        masks.append(mask(key, x, y))
    return any(len(a & b) > 0.05 * min(len(a), len(b))
               for a, b in combinations(masks, 2))

sizes, flags, probe = [], Counter(), {n: Counter() for n in (10, 12, 15, 18)}
for seed in range(256):
    rng, room = random.Random(seed), empty
    while True:
        catalog, walks = scene._scene_catalog(room, manifest, assets)
        choices = sorted(catalog["candidate_props"])
        n = len(room["props"])
        if n in probe:
            row = probe[n]
            row["reached"] += 1
            row["available"] += bool(choices)
            if choices and all(p["asset_id"] != "practice-drums" for p in room["props"]):
                row["no_drums"] += 1
                if "practice-drums" not in choices:
                    row["blocked"] += 1
                    row["other_floor"] += any(manifest["props"][k]["slot_type"] == "surface"
                                              for k in choices)
        if not choices:
            break
        addition = scene._resolve_addition({"asset_id": rng.choice(choices)}, catalog)
        room = scene._with_added_prop(room, addition)
        count = len(room["props"])
        if count in (6, 8, 10, 12, 15):
            flags[count] += overlaps(room)
    scene._validate_script(room["script"], catalog, walks)
    sizes.append(len(room["props"]))
    flags["end"] += overlaps(room)
print(Counter(sizes), median(sizes), flags, probe)

def place(room, keys):
    for key in keys:
        catalog, _ = scene._scene_catalog(room, manifest, assets)
        if key in catalog["candidate_props"]:
            addition = scene._resolve_addition({"asset_id": key}, catalog)
            room = scene._with_added_prop(room, addition)
    validate(room, json.loads(Path("dashboard/world/schema/scene-v1.json").read_text()))
    scene._validate_script(room["script"], *scene._scene_catalog(room, manifest, assets))
    return room

keys = ("writing_desk bookshelf tea_table practice-drums guitar-stand "
        "stretching-mat wall-calendar desk-timer desk-plant").split()
batch = place(empty, keys)
assert len(batch["props"]) == 8
assert batch == place(place(empty, keys[:4]), keys[4:]) == place(batch, keys)
```

### 浏览器对照

使用 `tests.world.browser_smoke.sample_server` 和 `route_sample_data`。在 Chrome 正常 Dashboard 页面用合成场景响应 `/data/scene.json`，居民在入口等待 5 秒，取开始后 0.5 秒的完整视口。桌面 1200×900、窄屏 390×860，DPR 1。以下是单独选定的对照顺序，与随机分布统计分开。逐个按上方 `_resolve_addition` 加入对应 ID，每次重算目录。

- [8](../screenshots/studio-planning/items-8-mobile.png)、[10](../screenshots/studio-planning/items-10-mobile.png)、[12](../screenshots/studio-planning/items-12-mobile.png)、[18](../screenshots/studio-planning/items-18-mobile.png) 件依次截取同一序列的前 N 件。
  `writing_desk tea_table wall-bookshelf reading-chair desk-notebook guitar-stand stretching-mat wall-calendar plant_stand wall-photo keyboard-piano hiking-kit record-player cleaning-caddy sewing-station kitchen-prep-cart watercolor-set cello-stand`
- [遮挡](../screenshots/studio-planning/desk-overlap.png)用 `writing_desk tea_table desk-plant wall-photo wall-calendar bookshelf pour-over-coffee laptop-dock meditation-cushion bedtime-table laundry-basket`。
- [比例](../screenshots/studio-planning/scale.png)用 `writing_desk tea_table desk-timer wall-map wall-bookshelf record-player kitchen-prep-cart photography-kit baking-station knitting-basket seedling-tray`。
- [细节](../screenshots/studio-planning/detail-mobile.png)用 `writing_desk tea_table thread-spool-tray wall-photo wall-map chess-table reading-footstool practice-drums floor-harp cello-stand sketching-easel`。

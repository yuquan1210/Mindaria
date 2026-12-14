# 工作室美术 02 · 2026-12-14

基线 main@9ae0691（PR #26 已合并），~/Developer/mindraft，codex/studio-art-review-02。复核五件落地物，源图在 source/，成品在 dashboard/assets/，证据在 doc/screenshots/studio-art-02/。已按[固定上限](scale-contract.json)重导，独立复核与回归通过。**等待用户视觉验收**，通过后记录结果并推送开 PR。五件共用书桌的笔尖、桌沿和腿间空隙作边线参照。

| ID | 占地与交互 | 习惯、反例与替代边界 | 同屏目标与辨识点 |
| --- | --- | --- | --- |
| laundry-basket | 2×1 fold | 经常叠衣，偶尔扫地不算，清洁篮缺衣物 | 篮口不超过茶桌宽 3/4，衣堆约茶桌高，保留垂下的紫衣 |
| photography-kit | 2×1 review_photos | 经常拍摄选片，一次出游不算，墙照只展示 | 连相片略窄矮于茶桌，矮座上机身窄于居民头，圆镜头突出 |
| record-player | 3×1 listen | 常听唱片，练琴不算，乐器不能表现聆听 | 含封套约椅宽，木座窄于茶桌，开盖略低于椅背，黑胶和中心标签分开 |
| bedtime-table | 2×1 wind_down | 固定睡前流程，一次疲惫不算，计时器表达专注 | 柜宽约椅宽七成，柜体近茶桌高，含灯约椅高，闹钟与灯罩分离 |
| kitchen-prep-cart | 3×2 cook | 常备餐，单次烘焙不算，烘焙台用途不同 | 工作面宽于茶桌，宽高约书桌七成，切板食材与下层碗分开 |

## 同机位验收

五件同屏，居民从入口走向书桌后 500 ms。左上床头桌，中部备餐车，下面从左到右为唱机、相机和洗衣篮。下表为正常 Dashboard 全视口。

| 状态 | 1200×900 DPR 1 | 390×860 DPR 1 | 390×860 DPR 2 |
| --- | --- | --- | --- |
| 成品 | [桌面](../../../screenshots/studio-art-02/after/desktop.png) | [窄屏](../../../screenshots/studio-art-02/after/narrow.png) | [高密度](../../../screenshots/studio-art-02/after/retina.png) |
| 9ae0691 | [桌面](../../../screenshots/studio-art-02/before/desktop.png) | [窄屏](../../../screenshots/studio-art-02/before/narrow.png) | [高密度](../../../screenshots/studio-art-02/before/retina.png) |
| 加至 16 件 | [桌面](../../../screenshots/studio-art-02/after/dense-desktop.png) | [窄屏](../../../screenshots/studio-art-02/after/dense-narrow.png) | [高密度](../../../screenshots/studio-art-02/after/dense-retina.png) |

原洗衣篮高过居民，相机占满矮台，唱机与床头桌高过书桌，备餐车宽过书桌。第一版重导后比例通过，但相机镜圈在窄屏混成暗块。横查唱片、闹钟、篮口和碗沿，保留四件，仅简化镜圈后重验。书桌直边、笔尖和腿间隙清楚，窄屏茶壶细纹和脚凳缝线减弱，沿用已验收图。

画布与可见尺寸用逻辑像素，PNG 为 4×，可见区域取 alpha >8。制作和独立复核两列分别记录比例、清晰度，均按上表三视口检查。交互图为桌面 DPR 1，距站点约 0.85 格及到站后 800 ms。脚点齐底，抽样未见白边、悬空或深度反转。

| ID、站点 | 画布 / PNG / 可见前 → 后 | 制作结论 | 独立复核 | 接近与使用 |
| --- | --- | --- | --- | --- |
| laundry-basket [13,10] | 24×27 / 96×108 / 24×26.75 → 13×14.5 | 比例通过，堆衣接近茶桌高。清晰通过，桌面及高密度篮纹清楚，窄屏保留紫衣 | 比例通过，宽约茶桌七成。清晰通过，窄屏编纹弱，篮口明确 | [接近](../../../screenshots/studio-art-02/after/laundry-basket-walk.png) · [遮住大半篮身](../../../screenshots/studio-art-02/after/laundry-basket-use.png) |
| photography-kit [10,10] | 30×24 / 120×96 / 30×23.5 → 16×12.75 | 比例通过，矮座低于茶桌。清晰通过，桌面及高密度有高光，窄屏仍见圆环 | 比例通过，机身窄于头部。清晰通过，亮圈可辨，窄屏背带与照片细节合并 | [接近](../../../screenshots/studio-art-02/after/photography-kit-walk.png) · [挡住大部分镜头和照片](../../../screenshots/studio-art-02/after/photography-kit-use.png) |
| record-player [6,9] | 37×40 / 148×160 / 37×40 → 20.75×22.75 | 比例通过，木座窄于茶桌。清晰通过，桌面及高密度双脚分开，窄屏保留开盖与封套 | 比例通过，略低于椅背。清晰通过，窄屏黄心仍在，唱臂变细 | [接近](../../../screenshots/studio-art-02/after/record-player-walk.png) · [遮木座与部分封套](../../../screenshots/studio-art-02/after/record-player-use.png) |
| bedtime-table [1,4] | 24×40 / 96×160 / 24×40 → 15×24.75 | 比例通过，柜身接近茶桌高。清晰通过，桌面及高密度抽屉分明，窄屏灯罩与闹钟分离 | 比例通过，含灯近椅高。清晰通过，窄屏指针难读 | [接近](../../../screenshots/studio-art-02/after/bedtime-table-walk.png) · [仅遮左下角](../../../screenshots/studio-art-02/after/bedtime-table-use.png) |
| kitchen-prep-cart [8,8] | 35×37 / 140×148 / 35×36.75 → 23.5×24.5 | 比例通过，台面比茶桌宽。清晰通过，桌面及高密度台沿连贯，窄屏碗与支架分开 | 比例通过，宽高约书桌七成。清晰通过，斜边明确，窄屏食材细节减少 | [接近](../../../screenshots/studio-art-02/after/kitchen-prep-cart-walk.png) · [挡部分碗和下架](../../../screenshots/studio-art-02/after/kitchen-prep-cart-use.png) |

## 来源与复现

[五张原图](source/)为 Mindraft 的 OpenAI ImageGen 美术，沿用[项目 CC0 1.0](../../../../dashboard/assets/README.md)。旧提示未找回。用原打包脚本从本机生成记录复现了五张基线 PNG，逐字节一致。[导出脚本](export.swift)记录左上角裁切、最近邻采样、底部居中、透明阈值 160、加深明暗、内外边线与相机亮环。原 PNG 逐一复制到 dashboard/assets/placement/，保留旧的避让空间。清单、碰撞、站点和导演输入不变，未调用业务 LLM。

```sh
source .venv/bin/activate
export PYTHONPATH=.
b=doc/pixel-world/batches/studio-art-02
tmp=$(mktemp -d)
git archive 9ae0691 dashboard/assets | tar -x -C "$tmp"
swift "$b/export.swift"
python -m scripts.check_sprite_scale --baseline "$tmp" --preview . --contract "$b/scale-contract.json" --output "$b"
python "$b/placements.py" "$tmp"
python "$b/review.py" doc/screenshots/studio-art-02/after
python -m pytest -q tests/ --ignore=tests/test_llm_real.py
node --test tests/world/*.test.mjs
python -m tests.world.browser_smoke --channel chrome --output "$tmp/smoke"
python "$b/preview.py"
```

[预检 PASS 与哈希](pixel-world-preflight.txt) · [等比例图](pixel-world-scale.png)。种子 0–23 共 464 次候选表一致，另读显示图，涉及保留轮廓物件的非承托交叠均低于 8%。抽样未穷尽全部布局。Python 142、Node 15、Chrome 800/1200 通过。review.py 使用 empty 与示例数据，逐件验证站点、接近、交互和气泡。修改前在基线素材下用同一脚本加 --still 采集。preview.py 在临时目录提供五件连续交互，Ctrl-C 停止。

[空房](../../../screenshots/studio-art-02/after/empty.png) · [真实库逐字脱敏回放](../../../screenshots/studio-art-02/after/vault.png)，均为桌面 DPR 1。只读加载 ~/Developer/notes-vault 的 v1 修订 1，验证历史与 Dashboard 导出一致、文件字节未变。该存档仅含书桌与茶桌，五件改图由合成房间验证。

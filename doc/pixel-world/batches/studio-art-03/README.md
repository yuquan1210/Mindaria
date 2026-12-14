# 工作室美术 03 · 2026-12-14

main@4e543d6，~/Developer/mindraft，codex/studio-art-review-03。25 件中优先处理全部剩余挂件，另 19 件地面物留待后续。沿用清单和交互。输出 dashboard/assets/，证据 doc/screenshots/studio-art-03/。先锁定[比例上限](scale-contract.json)，再采集基线。书桌边、笔尖与腿间隙为清晰度参照。

| ID | 挂点与动作 | 用途与边界 | 同屏目标 |
| --- | --- | --- | --- |
| wall-bookshelf | wall-books read | 持续阅读，购书意向不算，可替代落地柜 | 保留已确认单层宽度，约落地柜九成宽四成高，书脊分开 |
| wall-photo | 通用墙 review_photos | 陈列照片，拍摄不等于展示，相机仅表选片 | 与地图等宽等高，山景横向分层 |
| wall-calendar | 通用墙 plan | 日程规划，旅行不推断日程，地图表达地点 | 约墙架半宽八成高，竖页红顶与格子 |
| wall-map | 通用墙 plan | 常规划路线，一次出差不算，日历缺地点 | 略宽于日历，与照片等高，陆地与水面清楚 |
| thread-spool-tray | desk-surface sew | 经常缝补，编织不算，缝纫台可替代 | 手记九成宽且略矮，双色线轴和木托分开 |
| desk-plant | desk-surface tend | 经常照顾植物，育苗另计，可替代花架 | 约计时器宽，叶冠可高出四像素，盆底与桌垫分开 |

## 同机位验收

**2026-12-14 用户验收通过，视觉版本 `774b782`。** [草稿 PR #28](https://github.com/yuquan1210/mindraft/pull/28) 已创建，待合并。六件挂件和缩小的脚凳全部通过，无延期，验收用时未记录。脚凳已在美术 01 计数。正常 Chrome Dashboard 全视口，入场 500 ms。两个右墙挂点从左到右列出，桌面挂件互斥。前三行左上均有墙架。前为 4e543d6，后为本批成品。

| 右墙与书桌 | 1200×900 DPR 1 | 390×860 DPR 1 | 390×860 DPR 2 |
| --- | --- | --- | --- |
| 日历、照片、盆栽 | [前](../../../screenshots/studio-art-03/before/plant-desktop.png) → [后](../../../screenshots/studio-art-03/after/plant-desktop.png) | [前](../../../screenshots/studio-art-03/before/plant-narrow.png) → [后](../../../screenshots/studio-art-03/after/plant-narrow.png) | [前](../../../screenshots/studio-art-03/before/plant-retina.png) → [后](../../../screenshots/studio-art-03/after/plant-retina.png) |
| 地图、照片、线轴 | [前](../../../screenshots/studio-art-03/before/tray-desktop.png) → [后](../../../screenshots/studio-art-03/after/tray-desktop.png) | [前](../../../screenshots/studio-art-03/before/tray-narrow.png) → [后](../../../screenshots/studio-art-03/after/tray-narrow.png) | [前](../../../screenshots/studio-art-03/before/tray-retina.png) → [后](../../../screenshots/studio-art-03/after/tray-retina.png) |
| 日历、地图、计时器 | [前](../../../screenshots/studio-art-03/before/pair-desktop.png) → [后](../../../screenshots/studio-art-03/after/pair-desktop.png) | [前](../../../screenshots/studio-art-03/before/pair-narrow.png) → [后](../../../screenshots/studio-art-03/after/pair-narrow.png) | [前](../../../screenshots/studio-art-03/before/pair-retina.png) → [后](../../../screenshots/studio-art-03/after/pair-retina.png) |
| 空墙与手记 | [前](../../../screenshots/studio-art-03/before/book-desktop.png) → [后](../../../screenshots/studio-art-03/after/book-desktop.png) | [前](../../../screenshots/studio-art-03/before/book-narrow.png) → [后](../../../screenshots/studio-art-03/after/book-narrow.png) | [前](../../../screenshots/studio-art-03/before/book-retina.png) → [后](../../../screenshots/studio-art-03/after/book-retina.png) |
| 空墙与空挂点 | [前](../../../screenshots/studio-art-03/before/bare-desktop.png) → [后](../../../screenshots/studio-art-03/after/bare-desktop.png) | [前](../../../screenshots/studio-art-03/before/bare-narrow.png) → [后](../../../screenshots/studio-art-03/after/bare-narrow.png) | [前](../../../screenshots/studio-art-03/before/bare-retina.png) → [后](../../../screenshots/studio-art-03/after/bare-retina.png) |

地图和日历补强后横查同类直边，发现照片侧框和盆栽叶缘在窄屏不够连续。四件均用深棕内外描边，日历缩减为四列日期。已验收书桌的笔尖、桌沿与腿间空隙保持分明，手记束带和计时器指针在窄屏较弱。墙架保留原图。

旧托盘先缩至 10×6 再放大，线轴只剩亮点。改用 4× 采样后，独立复核指出浅线芯与斜线像木槌。见[初审桌面](../../../screenshots/studio-art-03/review-1/tray-desktop.png)、[窄屏](../../../screenshots/studio-art-03/review-1/tray-narrow.png)、[高密度](../../../screenshots/studio-art-03/review-1/tray-retina.png)。只修正线轴，保留托盘尺寸和底部支撑。改用浅木端板、粉线和短曲线，重新导出实拍并通过独立复验。复查其他五件，书架垂叶、日历吊环、地图岛屿、照片云层与盆纹均与主体相连。

## 逐件结论

逻辑画布 / PNG / alpha >8 的可见逻辑尺寸，倍率 4×。制作与独立复核分别按上表三视口判断。走动图在离站点约 0.85 格，使用图在到站后 800 ms，均为桌面 DPR 1。

| ID 与站点 | 画布 / PNG / 可见 | 制作 | 独立复核 | 实拍 |
| --- | --- | --- | --- | --- |
| wall-bookshelf [1,3] | 23×15 / 92×60 / 23×15 | 单层略窄于书柜。托架与书脊分明，和帘布有间距 | 比例、清晰度通过。窄屏部分叶片合并 | [接近](../../../screenshots/studio-art-03/after/wall-bookshelf-walk.png) · [使用](../../../screenshots/studio-art-03/after/wall-bookshelf-use.png) |
| wall-photo [11,5] | 14×11 / 56×44 / 14×11 → 12×9.5 | 与同批地图等大。桌面和高密度山景分层，窄屏框线闭合 | 比例、清晰度通过。两框齐平，窄屏山景细节变弱 | [接近](../../../screenshots/studio-art-03/after/wall-photo-walk.png) · [使用](../../../screenshots/studio-art-03/after/wall-photo-use.png) |
| wall-calendar [11,5] | 11×13 / 44×52 / 11×12.25 | 高于两幅横框。红顶双环清楚，窄屏格点可见 | 比例、清晰度通过。比地图窄，红顶与日期分离 | [接近](../../../screenshots/studio-art-03/after/wall-calendar-walk.png) · [使用](../../../screenshots/studio-art-03/after/wall-calendar-use.png) |
| wall-map [11,5] | 12×10 / 48×40 / 12×9.25 → 12×9.5 | 与照片同宽，略宽于日历。窄屏仍见曲折海岸，底框与墙裙分离 | 比例、清晰度通过。区别于横向山景，窄屏小岛变弱 | [接近](../../../screenshots/studio-art-03/after/wall-map-walk.png) · [使用](../../../screenshots/studio-art-03/after/wall-map-use.png) |
| desk-plant [3,6] | 8×11 / 32×44 / 7.5×11 → 7.75×11 | 盆身接近笔筒，叶冠低于灯顶，窄屏浅盆与桌垫分明 | 比例、清晰度通过。盆宽接近计时器，窄屏盆纹弱 | [接近](../../../screenshots/studio-art-03/after/desk-plant-walk.png) · [使用](../../../screenshots/studio-art-03/after/desk-plant-use.png) |
| thread-spool-tray [3,6] | 11×6 / 44×24 / 10×6 → 9×5.75 | 比手记窄一成，浅木底边落在桌上。桌面和高密度双轴分离，窄屏仍见双色，铅笔不被挡 | 比例、清晰度复验通过。窄屏轴孔与绕线纹弱，可能看成两只小罐 | [接近](../../../screenshots/studio-art-03/after/thread-spool-tray-walk.png) · [使用](../../../screenshots/studio-art-03/after/thread-spool-tray-use.png) |

居民经过及到站时未挡住六件挂件。右墙三个 ID 共用 [11,5]，站位靠近脚凳，动作相同，仅凭姿势无法确认朝向哪件。桌面两件共用书桌站点和 [64,74] 挂点，线轴顶端略高于桌后缘，底边落在桌面。墙架 [24,26]，通用墙 [215,32]、[237,32]。未改锚点或交互。

## 来源、兼容与复现

[三张找回的源图](source/)、[地图](../../option-a-prop-pilot/README.md)、[旧线轴](../../thread-spool-tray/README.md)、[新线轴](source/thread-spool-tray.png)及[生成提示](source/thread-spool-tray.txt)与[墙架](../empty-studio/README.md)均为项目 OpenAI ImageGen 美术，沿用[项目 CC0 1.0](../../../../dashboard/assets/README.md)。找回的三张旧提示未找到。新线轴沿用项目许可。[导出脚本](export.swift)记录左上角裁切、底部居中、最近邻、透明阈值 160、轮廓与日期格调整。五张旧图逐字节存入 placement/，清单、碰撞和存档无变动。旧线轴预检的导出入口改用同一 Swift 脚本，比例按美术 01 已验收的手记 10×6.5 重新计算。

在仓库根目录执行。修改前用相同 review.py 与基线素材加 --still 采集 before/。preview.py 启动三套临时 Dashboard，依次使用本组挂件，Ctrl-C 停止。

```sh
source .venv/bin/activate
export PYTHONPATH=.
b=doc/pixel-world/batches/studio-art-03
tmp=$(mktemp -d)
git archive 4e543d6 dashboard/assets | tar -x -C "$tmp"
swift "$b/export.swift"
python -m scripts.check_sprite_scale --baseline "$tmp" --preview . --contract "$b/scale-contract.json" --output "$b"
python "$b/placements.py" "$tmp"
python "$b/review.py" doc/screenshots/studio-art-03/after
python pixel_world_preflight.py --export
python -m tests.world.thread_spool_tray_preview
python -m pytest -q tests/ --ignore=tests/test_llm_real.py
node --test tests/world/*.test.mjs
python -m tests.world.browser_smoke --channel chrome --output "$tmp/smoke"
python "$b/preview.py"
```

[比例 PASS 与 SHA-256](pixel-world-preflight.txt) · [同尺度对照](pixel-world-scale.png)。种子 0–23 逐件填满，464 次位置表一致。单独读取显示图，涉及保留轮廓的非承托交叠均低于 8%，抽样未穷尽所有布局。Python 142、Node 15、Chrome 800/1200 和线轴专项通过。empty 合成库与示例数据验证挂点互斥、寻路、动作、气泡及[空房](../../../screenshots/studio-art-03/after/empty.png)。[真实库逐字脱敏回放](../../../screenshots/studio-art-03/after/vault.png)只读加载 ~/Developer/notes-vault 的 v1 修订 1，历史与现有导出一致，状态字节未变。仅含书桌和茶桌，六件由合成房间覆盖。未改导演输入，未调用业务 LLM。

## fa24a93 用户反馈

重新设计线轴托盘，去掉散线和深色块，双线轴配浅木薄托，宽度不超过手记九成。照片与同批地图等大，目标 12×9.5，对照基线地图 12×9.25。其余四件保持不变。上一版同机位见[桌面](../../../screenshots/studio-art-03/review-2/tray-desktop.png)、[窄屏](../../../screenshots/studio-art-03/review-2/tray-narrow.png)、[高密度](../../../screenshots/studio-art-03/review-2/tray-retina.png)。

桌面挂件同时复查盆栽、计时器和手记，墙面复查地图、日历和墙架。保持锚点、桌垫、笔和四个已通过复核的物件原样。照片和地图最终均为 48×38 可见像素。重跑整批预检、选址、三视口、真实回放、线轴专项、Python 142 和 Node 15 通过。独立复核确认两件通过，用户已认可。

## a814aad 用户反馈

用户认可新托盘与等大墙照，希望脚凳更小。只重开美术 01 的 reading-footstool（2×1，read），保留脚点、蓝垫与木脚。目标宽约阅读椅 56%，高不超过椅高 32%，比相机矮、比茶桌窄。锁定新上限，保存同机位基线 review-3/。

| a814aad → 本次 | 1200×900 DPR 1 | 390×860 DPR 1 | 390×860 DPR 2 |
| --- | --- | --- | --- |
| 同地面阅读椅 | [前](../../../screenshots/studio-art-03/review-3/chair-desktop.png) → [后](../../../screenshots/studio-art-03/after/chair-desktop.png) | [前](../../../screenshots/studio-art-03/review-3/chair-narrow.png) → [后](../../../screenshots/studio-art-03/after/chair-narrow.png) | [前](../../../screenshots/studio-art-03/review-3/chair-retina.png) → [后](../../../screenshots/studio-art-03/after/chair-retina.png) |
| 原验收房间 | [前](../../../screenshots/studio-art-03/review-3/tray-desktop.png) → [后](../../../screenshots/studio-art-03/after/tray-desktop.png) | [前](../../../screenshots/studio-art-03/review-3/tray-narrow.png) → [后](../../../screenshots/studio-art-03/after/tray-narrow.png) | [前](../../../screenshots/studio-art-03/review-3/tray-retina.png) → [后](../../../screenshots/studio-art-03/after/tray-retina.png) |

沿用[美术 01 的源图和许可](../studio-art-01/README.md)，通过本批 export.swift 重采样，保留灰度混合、蓝色对比和双像素轮廓。画布 15×11，PNG 60×44，4× 可见 15×9.75 → 12×7.75，底边居中，透明度仅 0/255。通过 --chair-only --still 可单独拍摄阅读椅组合。六件挂件的图像字节不变，不重复计入目录。

制作复查比例和清晰度通过。蓝垫低于椅面，木脚同地面，和书桌腿一样分离，窄屏缝线较淡。独立复核通过，宽度接近椅内座面，低于相机组合，三视口可见垫、木边和双脚。[接近](../../../screenshots/studio-art-03/after/reading-footstool-walk.png) · [使用](../../../screenshots/studio-art-03/after/reading-footstool-use.png)，east_wall [11,5] 交互时左侧被挡。旧存档其他位置仍可能有正面遮挡。原选址轮廓和站点不变。464 次选址、三视口、真实回放、142 项 Python 和 15 项 Node 通过。用户已确认脚凳。

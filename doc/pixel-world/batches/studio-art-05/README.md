# 工作室美术 05 · 手工、棋桌和工作台

2026-12-15，~/Developer/mindraft，codex/studio-art-review-05，main@9ca73c8。七件已有地面物。先存同机位基线，锁定[比例](scale-contract.json)。输出 dashboard/assets，截图 doc/screenshots/studio-art-05。保留画布、底边、占地和选址，书桌与居民固定。下表最后一列记录重导前的内部比例，按原图等比保留。

| ID | 用途及区分 | 占地与动作 | 目标与辨识点 |
|---|---|---|---|
| sketching-easel | 素描，区别于调色 | 2×1 sketch | 比阅读椅窄，高约 1.05 倍，叶片和三脚，托板约在底部两成 |
| watercolor-set | 水彩，区别于素描 | 2×1 paint | 接近茶桌宽，开盖略高，左半盘右半画纸 |
| sewing-station | 机缝，区别于手织 | 2×2 sew | 略宽于推车，比推车稍低，机臂负空间，台沿在半高附近 |
| knitting-basket | 编织，区别于收衣 | 2×1 knit | 宽高约洗衣篮九成，双针露出约三成 |
| chess-table | 下棋，泛娱乐不触发 | 2×2 play | 接近椅宽，略低，黑白棋子，桌脚约底部一成半 |
| laptop-dock | 电脑工作，泛专注用书桌 | 2×1 work | 略宽于茶桌，屏幕约半高，右侧鼠标 |
| baking-station | 烘焙，区别于日常备餐 | 3×1 bake | 比茶桌宽约两成，搅拌碗和右半烤盘 |

## 5d59916 用户复验

用户指出缝纫台偏大，画架与毛线篮也需略缩。保留[原验收画面](../../../screenshots/studio-art-05/review-2/desktop.png)。从原图分别缩小约 20%、10%、8%，收紧三项上限。机臂开口与红布仍分明，托板仍接近画架底部两成，篮子上段占比从 27/57 变为 25/53。横查水彩台、棋桌、电脑和烘焙台，台面均需容纳左右并列的器具或棋盘，保留原尺寸，四张 PNG 与 5d59916 逐字节一致。

独立复验三件通过。盲看认为缝纫机台面偏紧、棋格和洗衣篮在窄屏细节密。复测机身含手轮横截面由台宽的 68/80 变为 54/64，手轮仍在桌内，右侧最窄留 1 个导出像素。棋桌与已验收洗衣篮未改。下表记录新版限制。

## 验收画面

**2026-12-15 用户验收通过**，[PR #30](https://github.com/yuquan1210/mindraft/pull/30)，视觉版本 feaf450。七件全部通过，无延期，累计 30/37。验收用时未记录。

居民走向书桌，距站点约 1.5 格，七件同时可见。三列为 1200×900 DPR 1 和 390×860 DPR 1、2。

| 房间 | 桌面 | 窄屏 | 高密度 |
|---|---|---|---|
| 原图 | [desktop](../../../screenshots/studio-art-05/before/desktop.png) | [narrow](../../../screenshots/studio-art-05/before/narrow.png) | [retina](../../../screenshots/studio-art-05/before/retina.png) |
| 浅篮 | [desktop](../../../screenshots/studio-art-05/review-1/desktop.png) | [narrow](../../../screenshots/studio-art-05/review-1/narrow.png) | [retina](../../../screenshots/studio-art-05/review-1/retina.png) |
| 用户反馈版 | [desktop](../../../screenshots/studio-art-05/review-2/desktop.png) | [narrow](../../../screenshots/studio-art-05/review-2/narrow.png) | [retina](../../../screenshots/studio-art-05/review-2/retina.png) |
| 复验版 | [desktop](../../../screenshots/studio-art-05/after/desktop.png) | [narrow](../../../screenshots/studio-art-05/after/narrow.png) | [retina](../../../screenshots/studio-art-05/after/retina.png) |
| 18 件 | [desktop](../../../screenshots/studio-art-05/after/dense-desktop.png) | [narrow](../../../screenshots/studio-art-05/after/dense-narrow.png) | [retina](../../../screenshots/studio-art-05/after/dense-retina.png) |

独立盲看先指出右侧和下排排列规整、左中空，毛线篮扁且有散色。房间按测试顺序自动放置，暂不调整布局。首版居民挡住烘焙碗，改在走近书桌时重拍基线和定稿。复核者以两篮、棋桌与水彩桌、电脑与茶桌、画架与画纸、缝纫台与书桌和推车互比。六件直接通过。毛线篮从 13×12.25 改成 13×14.25，保留上方双针和线团比例，篮身加深，提亮篮沿并将针脚合成色带。横查棋格、颜料格和打蛋器，主体可辨。复验通过。

## 逐件复核

尺寸依次为逻辑画布、4× PNG 和可见范围变化。逐件对照书桌的边线、笔尖和脚隙，未发现明显断边或白边。高密度下细节较清楚，限制主要见窄屏 DPR 1。每行末列按桌面、窄屏和高密度排列。

| ID 与站点 | 尺寸 | 制作观察 | 独立复核 | 接近和使用 |
|---|---|---|---|---|
| sketching-easel [13,10] | 28×38 / 112×152 / 27.5×38 → 19×26.25 | 比椅窄约一成，叶片、斜腿和托板清楚，木色与书桌相近 | 复验通过。窄屏叶脉淡，使用挡托板和腿，叶形完整 | [接近](../../../screenshots/studio-art-05/after/sketching-easel-walk.png) [使用](../../../screenshots/studio-art-05/after/sketching-easel-use.png) / [接近](../../../screenshots/studio-art-05/after/sketching-easel-narrow-walk.png) [使用](../../../screenshots/studio-art-05/after/sketching-easel-narrow-use.png) / [接近](../../../screenshots/studio-art-05/after/sketching-easel-retina-walk.png) [使用](../../../screenshots/studio-art-05/after/sketching-easel-retina-use.png) |
| watercolor-set [10,10] | 32×32 / 128×128 / 32×31.75 → 20×20 | 略宽于茶桌，开盖与画纸分明，彩格聚在左侧 | 通过。窄屏笔和花瓣小，使用挡前沿 | [接近](../../../screenshots/studio-art-05/after/watercolor-set-walk.png) [使用](../../../screenshots/studio-art-05/after/watercolor-set-use.png) / [接近](../../../screenshots/studio-art-05/after/watercolor-set-narrow-walk.png) [使用](../../../screenshots/studio-art-05/after/watercolor-set-narrow-use.png) / [接近](../../../screenshots/studio-art-05/after/watercolor-set-retina-walk.png) [使用](../../../screenshots/studio-art-05/after/watercolor-set-retina-use.png) |
| sewing-station [13,5] | 29×40 / 116×160 / 29×39.5 → 16×21.75 | 宽约书桌一半，机臂留空，红布和脚架分开 | 复验通过。略宽于推车，窄屏线轴小，使用遮左下 | [接近](../../../screenshots/studio-art-05/after/sewing-station-walk.png) [使用](../../../screenshots/studio-art-05/after/sewing-station-use.png) / [接近](../../../screenshots/studio-art-05/after/sewing-station-narrow-walk.png) [使用](../../../screenshots/studio-art-05/after/sewing-station-narrow-use.png) / [接近](../../../screenshots/studio-art-05/after/sewing-station-retina-walk.png) [使用](../../../screenshots/studio-art-05/after/sewing-station-retina-use.png) |
| knitting-basket [1,4] | 25×24 / 100×96 / 25×23.75 → 12×13.25 | 宽约洗衣篮九成，红蓝分开，篮沿连贯，双针露出约三成 | 复验通过。接近无遮挡，窄屏双针接近合并，使用挡左下角 | [接近](../../../screenshots/studio-art-05/after/knitting-basket-walk.png) [使用](../../../screenshots/studio-art-05/after/knitting-basket-use.png) / [接近](../../../screenshots/studio-art-05/after/knitting-basket-narrow-walk.png) [使用](../../../screenshots/studio-art-05/after/knitting-basket-narrow-use.png) / [接近](../../../screenshots/studio-art-05/after/knitting-basket-retina-walk.png) [使用](../../../screenshots/studio-art-05/after/knitting-basket-retina-use.png) |
| chess-table [5,10] | 31×34 / 124×136 / 30.75×34 → 21×23.25 | 略窄于椅，桌脚分明，棋格比书桌纹理密 | 通过。近水彩桌宽，窄屏难分棋种，走近和使用挡下角 | [接近](../../../screenshots/studio-art-05/after/chess-table-walk.png) [使用](../../../screenshots/studio-art-05/after/chess-table-use.png) / [接近](../../../screenshots/studio-art-05/after/chess-table-narrow-walk.png) [使用](../../../screenshots/studio-art-05/after/chess-table-narrow-use.png) / [接近](../../../screenshots/studio-art-05/after/chess-table-retina-walk.png) [使用](../../../screenshots/studio-art-05/after/chess-table-retina-use.png) |
| laptop-dock [13,7] | 30×25 / 120×100 / 29.75×25 → 20.5×17.25 | 屏幕近半高，鼠标独立，蓝灰与茶桌暖色分开 | 通过。窄屏键盘成色带，使用保留屏幕 | [接近](../../../screenshots/studio-art-05/after/laptop-dock-walk.png) [使用](../../../screenshots/studio-art-05/after/laptop-dock-use.png) / [接近](../../../screenshots/studio-art-05/after/laptop-dock-narrow-walk.png) [使用](../../../screenshots/studio-art-05/after/laptop-dock-narrow-use.png) / [接近](../../../screenshots/studio-art-05/after/laptop-dock-retina-walk.png) [使用](../../../screenshots/studio-art-05/after/laptop-dock-retina-use.png) |
| baking-station [8,8] | 38×28 / 152×112 / 38×28 → 23×17 | 略宽于电脑桌，左右碗盘平衡，脚隙清楚 | 通过。窄屏打蛋器细线合并，使用遮烤盘左下，碗和右侧面团可见 | [接近](../../../screenshots/studio-art-05/after/baking-station-walk.png) [使用](../../../screenshots/studio-art-05/after/baking-station-use.png) / [接近](../../../screenshots/studio-art-05/after/baking-station-narrow-walk.png) [使用](../../../screenshots/studio-art-05/after/baking-station-narrow-use.png) / [接近](../../../screenshots/studio-art-05/after/baking-station-retina-walk.png) [使用](../../../screenshots/studio-art-05/after/baking-station-retina-use.png) |

## 来源与复现

[七张原图](source/)来自本机 Mindraft OpenAI ImageGen 记录，沿用[项目 CC0 1.0](../../../../dashboard/assets/README.md)，未找到原提示。以 alpha ≥ 96 取框，等比最近邻适配整个画布、底部居中可逐字节复现七张旧图。[Swift 导出](export.swift)记录左上裁框、目标尺寸与毛线篮分段采样。原 PNG 存入 placement，累计 26 张。清单、交互、导演候选、脚点与存档结构未改，无业务 LLM 调用。

[预检与哈希](pixel-world-preflight.txt) PASS · [比例图](pixel-world-scale.png)。24 间房 464 次选址一致，抽样中涉及保留轮廓的非承托物显示交叠均低于 8%。142 项 Python、15 项 Node、Chrome 800/1200 通过。empty 合成库与示例数据覆盖[空房](../../../screenshots/studio-art-05/after/empty.png)、七件接近、交互、气泡和密集场景。[真实库脱敏回放](../../../screenshots/studio-art-05/after/vault.png)只读加载 ~/Developer/notes-vault 的 v1 修订 1，与本地导出一致，状态字节未变，仅书桌和茶桌。七件由合成场景覆盖。

在项目根目录运行。基线截图用归档的 main 脚本和素材，单独指定 PYTHONPATH。预览使用同一房间，12 步上限内分两组，默认四件手工，另开终端加 --tables 看棋桌、电脑与烘焙。

```sh
source .venv/bin/activate
export PYTHONPATH=.
b=doc/pixel-world/batches/studio-art-05
s=doc/screenshots/studio-art-05
tmp=$(mktemp -d)
git archive 9ca73c8 scripts tests dashboard | tar -x -C "$tmp"
PYTHONPATH="$tmp" python "$b/review.py" "$s/before" --still
swift "$b/export.swift"
python -m scripts.check_sprite_scale --baseline "$tmp" --preview . --contract "$b/scale-contract.json" --output "$b"
python "$b/../studio-art-03/placements.py" "$tmp"
python "$b/review.py" "$s/after"
python -m pytest -q tests/ --ignore=tests/test_llm_real.py
node --test tests/world/*.test.mjs
python -m tests.world.browser_smoke --channel chrome --output "$tmp/smoke"
python "$b/preview.py"
```

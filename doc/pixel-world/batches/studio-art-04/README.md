# 工作室美术 04 · 五件乐器及唱机复验

2026-12-14，main@06ffbf3，~/Developer/mindraft，codex/studio-art-review-04。沿用五件地面物、play 和原站点。以书桌直边、笔尖与腿间隙检查边线。基线见 doc/screenshots/studio-art-04/before/，导出至 dashboard/assets/。已通过[比例合同](scale-contract.json)和独立复核。

**2026-12-15 用户验收通过**，[PR #29](https://github.com/yuquan1210/mindraft/pull/29)，视觉版本 7c63c4f。五件乐器和唱机复验均通过，无延期。唱机不重复计数，累计 23/37。验收用时未记录。

首轮组内互比没发现三件整体偏大。缩小后竖琴又偏小，简化大提琴时还改变了原琴颈比例。用户两轮反馈促成修正。后续用固定家具与居民校准整组，分别核对细节密度和内部比例，尺寸调过头时在相同机位比较中间版。见[工作流](../../WORKFLOW.md#studio-art-04-checks)。

使用下方命令重新验证预检报告与比例图逐字节一致。

| ID | 占地 | 习惯与边界 | 可见比例与辨识点 |
| --- | --- | --- | --- |
| guitar-stand | 1×1 | 经常弹吉他，听唱片不算 | 略宽于大提琴、高约九成，约椅高，保留音孔和支架 |
| keyboard-piano | 3×1 | 练键盘，泛听音乐不算 | 键床约书桌九成宽，低于桌灯，黑白键和脚架分开 |
| practice-drums | 3×2 | 练鼓，弹键盘不能代替 | 略宽且高于键盘，双镲、底鼓可辨 |
| cello-stand | 1×1 | 拉大提琴，吉他不能代替 | 约竖琴六成宽，琴头略低，腰线内收 |
| floor-harp | 2×1 | 练竖琴，其他弦乐不能代替 | 三角琴框比大提琴宽约三成，略矮，弦与立柱分开 |

## 同机位验收

正常 Chrome Dashboard，居民朝书桌走 500 ms。左侧为大提琴，右上竖琴，下方从左至右为鼓、键盘与吉他。吉他、大提琴、竖琴、键盘与中上方的唱机重导，鼓不变。第二组按不同添置顺序让两把琴脚点齐平，第三组为 16 件密集场景。

| 房间 | 1200×900 DPR 1 | 390×860 DPR 1 | 390×860 DPR 2 |
| --- | --- | --- | --- |
| 10 件 | [前](../../../screenshots/studio-art-04/before/desktop.png) → [后](../../../screenshots/studio-art-04/after/desktop.png) | [前](../../../screenshots/studio-art-04/before/narrow.png) → [后](../../../screenshots/studio-art-04/after/narrow.png) | [前](../../../screenshots/studio-art-04/before/retina.png) → [后](../../../screenshots/studio-art-04/after/retina.png) |
| 同地面 | [桌面](../../../screenshots/studio-art-04/after/strings-desktop.png) | [窄屏](../../../screenshots/studio-art-04/after/strings-narrow.png) | [高密度](../../../screenshots/studio-art-04/after/strings-retina.png) |
| 16 件 | [桌面](../../../screenshots/studio-art-04/after/dense-desktop.png) | [窄屏](../../../screenshots/studio-art-04/after/dense-narrow.png) | [高密度](../../../screenshots/studio-art-04/after/dense-retina.png) |

首轮盲审先看无标注桌面及窄屏。复核者建议脚凳靠近阅读椅，鼓与键盘再错开以减轻下方视觉重量。两点均属陈设偏好，沿用现有选址。独立参照为吉他与大提琴、居民，大提琴与竖琴，键盘与桌面、鼓组。配件均可归属主体。五件通过，无延期。沿用通用正面姿势，未增加演奏动画。

## 逐件结果

逻辑画布 / PNG / 可见逻辑尺寸（4×，alpha > 8）。制作检查三视口，独立复核检查三视口静态、密集窄屏与桌面动作帧。接近为距站点约 0.85 格，使用为到站后 800 ms。

| ID 与站点 | 尺寸 | 制作 | 独立复核 | 桌面 / 窄屏 / 高密度 |
| --- | --- | --- | --- | --- |
| guitar-stand [13,10] | 15×36 / 60×144 / 15×35.25 → 10.5×24.75 | 旧图比大提琴还宽。现约新大提琴九成高，接近居民，音孔清楚，窄屏弦线合并，双脚可分 | 通过。支架清楚，接近留白，使用挡住下部和琴架 | [接近](../../../screenshots/studio-art-04/after/guitar-stand-walk.png) [使用](../../../screenshots/studio-art-04/after/guitar-stand-use.png) / [接近](../../../screenshots/studio-art-04/after/guitar-stand-narrow-walk.png) [使用](../../../screenshots/studio-art-04/after/guitar-stand-narrow-use.png) / [接近](../../../screenshots/studio-art-04/after/guitar-stand-retina-walk.png) [使用](../../../screenshots/studio-art-04/after/guitar-stand-retina-use.png) |
| keyboard-piano [10,10] | 42×28 / 168×112 / 41.5×28 → 31×20.75 | 比桌面窄约一成，腿隙分明，窄屏控制键弱，深色壳与浅木地板分开 | 通过。接近挡左脚，到站局部遮键列下沿 | [接近](../../../screenshots/studio-art-04/after/keyboard-piano-walk.png) [使用](../../../screenshots/studio-art-04/after/keyboard-piano-use.png) / [接近](../../../screenshots/studio-art-04/after/keyboard-piano-narrow-walk.png) [使用](../../../screenshots/studio-art-04/after/keyboard-piano-narrow-use.png) / [接近](../../../screenshots/studio-art-04/after/keyboard-piano-retina-walk.png) [使用](../../../screenshots/studio-art-04/after/keyboard-piano-retina-use.png) |
| practice-drums [6,9] | 36×27 / 144×108 / 36×26.25 | 鼓面与双镲分离，宽于键盘，鼓框与木地板分明 | 通过。窄屏脚架密，接近遮右脚，使用遮大半底鼓，双镲仍在 | [接近](../../../screenshots/studio-art-04/after/practice-drums-walk.png) [使用](../../../screenshots/studio-art-04/after/practice-drums-use.png) / [接近](../../../screenshots/studio-art-04/after/practice-drums-narrow-walk.png) [使用](../../../screenshots/studio-art-04/after/practice-drums-narrow-use.png) / [接近](../../../screenshots/studio-art-04/after/practice-drums-retina-walk.png) [使用](../../../screenshots/studio-art-04/after/practice-drums-retina-use.png) |
| cello-stand [1,7] | 16×36 / 64×144 / 11.75×35 → 9.5×27.5 | 略窄于吉他，腰线连贯，暖色与书桌呼应，窄屏弦钮弱 | 通过。与桌有间距，使用仅挡左下 | [接近](../../../screenshots/studio-art-04/after/cello-stand-walk.png) [使用](../../../screenshots/studio-art-04/after/cello-stand-use.png) / [接近](../../../screenshots/studio-art-04/after/cello-stand-narrow-walk.png) [使用](../../../screenshots/studio-art-04/after/cello-stand-narrow-use.png) / [接近](../../../screenshots/studio-art-04/after/cello-stand-retina-walk.png) [使用](../../../screenshots/studio-art-04/after/cello-stand-retina-use.png) |
| floor-harp [13,4] | 22×34 / 88×136 / 17×33 → 15×29 | 琴框宽于大提琴，斜边清晰，三角留白完整。窄屏弦细，高密度分开 | 通过。琴头贴近墙线，使用挡左下底座 | [接近](../../../screenshots/studio-art-04/after/floor-harp-walk.png) [使用](../../../screenshots/studio-art-04/after/floor-harp-use.png) / [接近](../../../screenshots/studio-art-04/after/floor-harp-narrow-walk.png) [使用](../../../screenshots/studio-art-04/after/floor-harp-narrow-use.png) / [接近](../../../screenshots/studio-art-04/after/floor-harp-retina-walk.png) [使用](../../../screenshots/studio-art-04/after/floor-harp-retina-use.png) |
| record-player [7,5] | 37×40 / 148×160 / 16×22 → 14.5×20 | 比茶桌窄，木脚分开，开盖与黑胶可辨，窄屏唱针细 | 通过。使用时挡住木座 | [接近](../../../screenshots/studio-art-04/after/record-player-walk.png) [使用](../../../screenshots/studio-art-04/after/record-player-use.png) / [接近](../../../screenshots/studio-art-04/after/record-player-narrow-walk.png) [使用](../../../screenshots/studio-art-04/after/record-player-narrow-use.png) / [接近](../../../screenshots/studio-art-04/after/record-player-retina-walk.png) [使用](../../../screenshots/studio-art-04/after/record-player-retina-use.png) |

## 来源、兼容与复现

[吉他与键盘原图](source/)来自本机 Mindraft OpenAI ImageGen 记录，沿用[项目 CC0 1.0](../../../../dashboard/assets/README.md)，旧提示未找到。用原打包脚本对两张源图按 alpha ≥ 96 取框、等比最近邻缩放、底部居中，复现基线字节。键盘左上裁切 (221,404,813,547)，由 166×112 改为 124×83，左右各留 22 px。吉他[重导参数](export.swift)为 (425,156,402,945) → 42×99，左右各留 9 px。竖琴、旧大提琴与鼓见[乐器原批次](../music-practice/README.md)，历史合同使用当时的吉他基线。四张原图逐字节存入 placement/，现有 19 张选址轮廓，清单、存档、站点及导演输入不变，未调用业务 LLM。

[比例与 SHA-256](pixel-world-preflight.txt) PASS · [同尺度图](pixel-world-scale.png)。复用美术 03 的选址脚本，种子 0–23 共 464 次位置表一致，涉及保留轮廓的非承托显示交叠均低于 8%，抽样未穷尽。Python 142、Node 15、Chrome 800/1200 通过。empty 合成库与示例数据检查[空房](../../../screenshots/studio-art-04/after/empty.png)、六件的路径、交互与气泡。[真实库逐字脱敏回放](../../../screenshots/studio-art-04/after/vault.png)只读加载 ~/Developer/notes-vault 的 v1 修订 1，历史与现有导出一致，状态字节未变。该存档仅有书桌和茶桌，乐器由合成房间覆盖。

在仓库根目录运行。before/ 由基线素材运行相同 review.py 加 --still 保存。preview.py 仅提供本机示例，依次走到五件乐器与唱机前，Ctrl-C 停止。

```sh
source .venv/bin/activate
export PYTHONPATH=.
b=doc/pixel-world/batches/studio-art-04
tmp=$(mktemp -d)
git archive 06ffbf3 dashboard/assets | tar -x -C "$tmp"
# 大提琴以本批已缩小的吉他为参照。选址仍对照 main。
mkdir "$tmp/peers"
git archive e0cd25c dashboard/assets | tar -x -C "$tmp/peers"
swift "$b/export.swift"
swift "$b/../studio-art-02/export.swift" --compact-player
python -m scripts.check_sprite_scale --baseline "$tmp/peers" --preview . --contract "$b/scale-contract.json" --output "$b"
python "$b/../studio-art-03/placements.py" "$tmp"
python "$b/review.py" doc/screenshots/studio-art-04/after
python -m pytest -q tests/ --ignore=tests/test_llm_real.py
node --test tests/world/*.test.mjs
python -m tests.world.browser_smoke --channel chrome --output "$tmp/smoke"
python "$b/preview.py"
```

## e0cd25c 用户复验

用户认为大提琴、竖琴与键盘偏大，大提琴细节与房间不协调。以 e0cd25c 固定吉他和鼓，重新锁定合同。大提琴约吉他宽，高一成，比较原图缩小与简化重画。竖琴约椅宽六成，与椅近等高。键盘略窄于书桌，键面接近桌沿，低于鼓镲。沿用原脚点和选址。

首版只和其他偏大的乐器互比，忽略了居民与书桌对应部位。现在用居民、阅读椅和书桌校准整组，再核对琴身、键面与桌沿。键盘缩小后黑白键仍分明。鼓组宽度含两侧镲架，鼓身没有压过键盘。与 e0cd25c 比较，吉他和鼓字节不变。

| 比较 | 桌面 | 窄屏 | 高密度 |
| --- | --- | --- | --- |
| 用户反馈版 | [桌面](../../../screenshots/studio-art-04/review-1/desktop.png) | [窄屏](../../../screenshots/studio-art-04/review-1/narrow.png) | [高密度](../../../screenshots/studio-art-04/review-1/retina.png) |
| 旧琴缩小 --original-cello | [桌面](../../../screenshots/studio-art-04/review-2/desktop.png) | [窄屏](../../../screenshots/studio-art-04/review-2/narrow.png) | [高密度](../../../screenshots/studio-art-04/review-2/retina.png) |
| 重画初版 --thin-edges | [桌面](../../../screenshots/studio-art-04/review-3/desktop.png) | [窄屏](../../../screenshots/studio-art-04/review-3/narrow.png) | [高密度](../../../screenshots/studio-art-04/review-3/retina.png) |

两种大提琴都按 42×110 导出。旧图缩小后琴颈仍细长，亮弦与高光显碎。[新图](source/cello-stand.png)采用短颈、较宽的肩、整块暖棕色和简化弦线。[生成提示](source/cello-stand.txt)，OpenAI ImageGen，沿用项目 CC0 1.0。复查窄屏后给琴头和竖琴外侧各留一列深色轮廓，保留弦间空白。该轮结果见下方 review-4。比较版参数追加在 export.swift 命令末尾，重新运行无参数命令恢复成品。

复验独立盲审仍建议脚凳靠椅，竖琴顶部靠近墙脚线，未改站点。三件通过。大提琴比单纯缩小版容易看清琴颈、腰线与支座，暖棕配色与书桌协调。竖琴不再压墙，窄屏部分弦合并。键盘面板和支腿分明，窄屏部分键缝淡，使用时居民局部遮住键列下沿。吉他、鼓复查通过。桌面动作帧确认遮挡顺序，仍为通用交互。

## 3b5f215 用户复验

用户希望保留简化画法，恢复原琴颈与琴身的比例，竖琴略大、唱机略小。先存同机位 review-4/。原琴卷头至肩约占全高 34%，重画版约 27%，目标 34–35%，维持总高。竖琴约 15×29，介于前两版，唱机约 14.5×20，黑胶与支架须分明。唱机沿用美术 02 的 3×1 地面占地与 listen，不重复计数。

[上一轮桌面](../../../screenshots/studio-art-04/review-4/desktop.png) · [窄屏](../../../screenshots/studio-art-04/review-4/narrow.png) · [高密度](../../../screenshots/studio-art-04/review-4/retina.png) · [同地面](../../../screenshots/studio-art-04/review-4/strings-desktop.png) · [密集](../../../screenshots/studio-art-04/review-4/dense-narrow.png)。上一轮琴组可用 --short-neck 与基线唱机复现。

用重画源图按卷头、直颈和琴身分段采样，保留简化明暗，琴肩回到第 38/110 行。琴身略收窄，整体比例接近原图。竖琴介于初版和缩小版之间，弦间保留空白，顶部与墙裙有交叠。唱机复用[美术 02 原图与许可](../studio-art-02/README.md)，仅在 --compact-player 时缩至 56×79 再描边，保留原选址轮廓。吉他、鼓与键盘逐字节不变。复查镲片亮边、键面、吉他音孔、唱片标签与琴弦，窄屏可认，鼓架较密。[工作流](../../WORKFLOW.md#studio-art-04-checks)已加入细节密度与内部比例复核。

独立盲审认为脚凳可靠近椅子，竖琴可下移，属陈设建议。六件复验通过。琴身修长，琴腰、尾板和架脚仍清楚。竖琴立柱和斜边稳定，唱机盘面和金心清楚，使用时挡住支架。三视口、真实回放、464 次选址对照、142 项 Python、15 项 Node 和 Chrome 800/1200 复跑通过。

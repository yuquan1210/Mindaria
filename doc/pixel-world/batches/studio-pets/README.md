# 4B C · 宠物

mindraft 主工作区 codex/studio-pets，基线 3a3ed90（PR #36）。已批准范围内先校准猫爬架，再以同样的书桌墨边、斜线和分层明暗制作狗窝。原 44 件无养宠替代，沿用地面 2×1，不增加动物。

- cat-tree · 持续养猫、喂猫，排除看猫视频。clean 清理爬架。比植架稍宽、高度接近书架。错层平台、洞口、吊球，查高处遮挡。
- dog-bed · 持续遛狗，排除偶遇犬只。pack 整理牵引绳。窝内接近冥想垫，软边略宽，绳圈与软垫分色，查窄屏与脚点。

比例约定见 [scale-contract.json](scale-contract.json)。源图在 source，运行时在 dashboard/assets，整页截图在 doc/screenshots/studio-pets。

## 2026-12-17 · 送审

两件均完成实机与独立复核。已验收仍为 44 件，分支 46 件，42 种用途。清单 2.0.0、35 张已有选址图和存档不变。两件都使用已有通用姿势。下一步等待用户验收。[导演、旧档及满房记录](replay.md)。

[同机位基线](../../../screenshots/studio-pets/before/desktop.png) → [首件](../../../screenshots/studio-pets/tree/desktop.png) → [首版双件](../../../screenshots/studio-pets/first/desktop.png) → [暗面调整](../../../screenshots/studio-pets/second/desktop.png) → [定稿桌面](../../../screenshots/studio-pets/after/desktop.png) / [窄屏](../../../screenshots/studio-pets/after/narrow.png) / [高密度](../../../screenshots/studio-pets/after/retina.png)。

两张原创 [SVG](source/) 按 CC0 1.0 提供，无外部素材或生成提示词。完整画布 4×、不裁边，shapeRendering 1，透明度仅 0 和 255。可见框右下界不含。见[比例图](pixel-world-scale.png)与[校验和及比例](pixel-world-preflight.txt)。

| 物件 | 逻辑画布 | PNG | 可见框 | 可见逻辑尺寸 | 常规 / 并排站点 |
|---|---|---|---|---|---|
| cat-tree | 24×35 | 96×140 | (17,47)–(79,138) | 15.5×22.75 | south_wall (10,10) / east_corner (13,10) |
| dog-bed | 28×17 | 112×68 | (22,25)–(90,66) | 17×10.25 | west_wall (1,7) / south_wall (10,10) |

### 首次送审制作与复核（缩小前）

- 猫架首件在 1200 桌面、390 窄屏 DPR 1 和 390 DPR 2 校准。吊球与侧台相接，移至左侧。保留平台宽度、洞口和底座，增加台下暗部。比植架略宽高，桌面直边、斜角、脚点和书桌一样清晰。窄屏绳线细，高密度能读出绕绳。[经过](../../../screenshots/studio-pets/after/cat-tree-desktop-walk.png)与[清理](../../../screenshots/studio-pets/after/cat-tree-narrow-use.png)时居民局部挡洞口，平台仍清楚。
- 狗窝内垫与冥想垫近宽，青绿边和米色内垫在三视口均能分开。初版骨头窄屏像短杠，扩大骨头，双线绳改为单环，降低红色饱和度。绳环放大后可见高一度达 16.25，超过 16.1，向下收弧至 15.75，窝体与脚点不变。桌面弧边和暗层清楚，窄屏扣头小，DPR 2 环口清楚。[经过](../../../screenshots/studio-pets/after/dog-bed-narrow-walk.png)及[整理](../../../screenshots/studio-pets/after/paired-desktop-use.png)时前沿部分被遮，绳环可见。
- 第一位独立复核者先看无标注整屋，认出猫架、骨头狗窝和红带，建议减轻平整亮面和高饱和红色。自选书架、扶手椅和坐垫对照，比例、脚点、遮挡通过。
- 第二位先看修改版整屋和 S3/S4，认出阅读、养猫、跑步和宠物窝，认为红带像尾巴、书桌旁稍近。放大环口后复核确认 S4 能认出遛狗。猫架近书架 23.5×34.25，约居民 1.45 倍高，狗窝比猫架底座略宽，约居民三分之二高。两件与书桌边线、转角和明暗协调。[密集房](../../../screenshots/studio-pets/after/dense-narrow.png)桌脚仍有间隔，推荐并排版。两件均通过。

## 复现

仓库根目录激活虚拟环境。基线在 3a3ed90 运行运动批 replay.py 和 samples.py 留存 pre。cases.py 使用真实模型及真实库隔离副本。历史首件截图保留当时造型，当前源码复现定稿。

```bash
A=doc/pixel-world/batches/studio-sports
B=doc/pixel-world/batches/studio-pets
O=doc/screenshots/studio-pets
export PYTHONPATH=.:$B:$A
base=$(mktemp -d)
git archive 3a3ed90 dashboard/assets | tar -xf - -C "$base"
npm install --prefix "$base" @resvg/resvg-js@2.6.2
NODE_PATH="$base/node_modules" node "$B/export.cjs"
python -m scripts.check_sprite_scale --baseline "$base" --preview . --contract "$B/scale-contract.json" --output "$B"
python "$B/room.py" "$O/before" 0
python "$B/room.py" "$O/tree" 1
python "$B/room.py" "$O/after" 2
out=$(mktemp -d)
python "$B/cases.py" "$out"
python "$A/samples.py" "$out" "$O/replay"
python -m pytest -q tests/ --ignore=tests/test_llm_real.py
node --test tests/world/*.test.mjs
python -m tests.world.browser_smoke --channel chrome --output "$(mktemp -d)"
```

两终端分别运行 `python "$B/room.py" serve` 与 `python "$B/room.py" serve --paired`，分别以 `python "$B/room.py" check "$preview_url"` 检查。已在 Chrome 验证两套 PNG、路径和交互。离线 Python 179 项、Node 19 项、Chrome 800 与 1200 宽通过。

## 第二次送审 · 2026-12-17

用户指出两件都明显偏大。[上一版](../../../screenshots/studio-pets/revision1/desktop.png)以宽松上限和全尺寸家具作判断，低估了两件在房间里的视觉分量。改用居民身高和坐垫外宽校准。[同机位新版](../../../screenshots/studio-pets/after/desktop.png)保留原画布、脚点与占地。SVG 绕 (48,138) 和 (56,66) 等比分别缩至 68% 和 64%，主描边 2.6，导出约 1.7 像素。猫架从 22.5×33.5 缩至 15.5×22.75，窝从 26.5×15.75 缩至 17×10.25。

独立复核先看整屋，认出错层猫架、绿围边和红绳，建议拉开猫架与桌脚。缩小后常规自动选位曾对调。示例先试放狗窝，恢复原有间隔，生产选址规则未改。复核通过。桌面猫架近居民高、低于植架，层板、斜边与书桌一样清晰。狗窝约冥想垫九成宽，软边清晰。窄屏红绳呈小圈，DPR 2 环口分明。整理时居民会挡住部分窝体，并排时遮挡更明显。

比例报告、两套实机、三视口、密集房、旧档及原导演输出脱敏截图已重验。离线 Python 179 项和 Node 19 项通过。待用户复验。

2026-12-17 · 用户通过 C 批复验（PR #37，视觉版 5051119）。猫爬架和带牵引绳的狗窝均采用缩小版，累计验收 46 件。下一批建议合并 D–F 八件。

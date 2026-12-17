# 4B B · 娱乐

从已合并的 PR #35（88fe88b）在 mindraft 主工作区 codex/studio-entertainment 开始。42 件、35 张选址轮廓不变。验收依据见[已批准清单](../../COVERAGE.md#已批准清单)。先存十二组导演回放、同机位三视口与[比例上限](scale-contract.json)，先校准电视再做主机。

| ID | 依据与反例 | 地面与交互 | 可见比例和辨识目标 |
|---|---|---|---|
| tv-stand | 持续在家看电影或追剧共用一件，排除短视频、影评与影院。电脑不能代替长视频习惯 | 2×1 wind_down | 接近键盘琴宽 31，含屏幕可高约四分之一。横屏风景与低木柜，屏幕宽于电脑，无键盘 |
| console-station | 持续用游戏主机玩游戏，排除游戏开发、泛游戏和观看直播。电脑和棋桌不代替主机 | 2×1 play | 接近电脑底座 20.5×17.25。手柄双握把与十字键，独立矮柜，无第二块电视 |

以书桌木色、约两个导出像素的墨边与分层明暗作参照。运行时 PNG 在 dashboard/assets，SVG 在 source，截图在 doc/screenshots/studio-entertainment。

首件宽 31、高 25.5，与键盘同宽。三视口检查屏幕、双脚、木柜边缘，窄屏仍能区分山形、落日和独立屏脚，柜内小灯较淡。交互遮中央抽屉，屏幕无遮挡。主机沿用木面和冷色外壳。

## 2026-12-17 分支送审

累计已验收 44 件、40 种用途。两件沿用 2.0.0 清单和已有动作。无存档迁移，原 35 张选址图未变。[导演与真实库记录](replay.md)列出十二组前后对照、反例与限制。

两张[原创 SVG](source/)采用 CC0 1.0，无外部素材或生成提示词。按完整画布直接渲染，shapeRendering 为 1，不裁边，透明度仅 0 或 255。[比例图](pixel-world-scale.png)与[实测及哈希](pixel-world-preflight.txt)均按最终 PNG 生成。

| 物件 | 逻辑画布 | 可见宽高 | PNG（4×） | 常规槽位 | 并排槽位 |
|---|---|---|---|---|---|
| tv-stand | 32×27 | 31×25.5 | 128×108 | south_wall (10,10) | east_corner (13,10) |
| console-station | 24×19 | 20×13.75 | 96×76 | west_wall (1,7) | south_wall (10,10) |

### 制作与独立复核

[同机位基线](../../../screenshots/studio-entertainment/before/desktop.png) → [首件](../../../screenshots/studio-entertainment/tv/desktop.png) → [初版双件](../../../screenshots/studio-entertainment/first-narrow.png) → [桌面](../../../screenshots/studio-entertainment/after/desktop.png) / [窄屏](../../../screenshots/studio-entertainment/after/narrow.png) / [DPR 2](../../../screenshots/studio-entertainment/after/retina.png)。桌面和窄屏先查 DPR 1，再查 DPR 2。

- 电视比居民略高。与书桌对照，柜脚、屏框、斜山线与明暗边界清楚，窄屏小灯较淡。独立复核先看整屋，认出风景电视，再选键盘琴、书桌与电脑屏比较。横屏和柜脚能与墙画区分，[密集房间](../../../screenshots/studio-entertainment/after/dense-narrow.png)仍清楚。[交互](../../../screenshots/studio-entertainment/after/tv-stand-desktop-use.png)仅遮部分柜面。
- 主机首版可见高 18，超过 17.94。保留柜体、握把与按键相对比例，仅将手柄等比缩至 62.5%。对照电脑底座 20.5×17.25，初次送审时柜体略宽更低。桌面和高密度屏下木面边线、握把斜线和暗层清晰，窄屏按键呈点状，浅色双握把仍能读出。[经过](../../../screenshots/studio-entertainment/after/console-station-narrow-walk.png)与[使用](../../../screenshots/studio-entertainment/after/console-station-narrow-use.png)时手柄可见，居民遮下层。
- 首位独立复核者认出浅色手柄，以电脑底座、茶桌、唱机与居民臂展比较，认为桌脚附近间隔足够，建议靠近电视。补做[并排布局](../../../screenshots/studio-entertainment/after/paired-desktop-use.png)。第二位独立复核者盲看整屋与回放，确认两柜落地、间隔和朝向自然，窄屏层板偏淡，屏幕无遮挡。两套实机均通过行走和交互检查。沿用通用动作，无专属持手柄动画。两件已通过第二次送审。

## 复现

从仓库根目录进入项目虚拟环境。基线导演在 88fe88b 独立目录运行运动批 replay.py，截图使用同目录 samples.py。分支命令如下，cases.py 需要真实模型配置。

```bash
A=doc/pixel-world/batches/studio-sports
B=doc/pixel-world/batches/studio-entertainment
O=doc/screenshots/studio-entertainment
export PYTHONPATH=.:$B:$A
base=$(mktemp -d)
git archive 88fe88b dashboard/assets | tar -xf - -C "$base"
npm install --prefix "$base" @resvg/resvg-js@2.6.2
NODE_PATH="$base/node_modules" node "$B/export.cjs"
python -m scripts.check_sprite_scale --baseline "$base" --preview . --contract "$B/scale-contract.json" --output "$B"
python "$B/room.py" "$O/before" 0
python "$B/room.py" "$O/tv" 1
python "$B/room.py" "$O/after" 2
out=$(mktemp -d)
python "$B/cases.py" "$out"
python "$A/samples.py" "$out" "$O/replay"
python -m pytest -q tests/ --ignore=tests/test_llm_real.py
node --test tests/world/*.test.mjs
python -m tests.world.browser_smoke --channel chrome --output "$(mktemp -d)"
```

两终端分别运行 `python "$B/room.py" serve` 和 `python "$B/room.py" serve --paired`，逐个以 `python "$B/room.py" check "$preview_url"` 验证。离线 Python 168 项、Node 19 项、Chrome 800 与 1200 宽通过。

## 第二次送审 · 2026-12-17

按用户反馈将主机、手柄和柜体以底部中心 (48,75) 为基点统一缩至 91%，外层线宽设为 2.2，导出后约 2 像素。手柄相对柜宽不变。[上版](../../../screenshots/studio-entertainment/revision1/desktop.png)可见 22×15，新版 20×13.75，与电脑底座近等宽，明显低于电视。PNG 可见区域由 (4,15)–(92,75) 变为 (8,20)–(88,75)，右下界不含，脚点不变。画布、寻路、交互和电视均未改。

桌面两侧握把、柜脚和层板仍分明，窄屏按键小，使用时居民遮柜面但手柄仍可见。重新导出比例报告、三视口与两种布局，复用原导演输出重拍 S2 与真实库隔离副本。实机两套、Python 168 项和 Node 19 项通过。

独立复核先看全房，建议优先展示并排版。复核者自选茶桌、电脑桌与电视柜作参照，认为主机柜宽约为电视柜六成，脚点和书桌边线协调，DPR 2 握把清楚，窄屏按键呈点状。通过。

2026-12-17 · 用户验收 B 批电视矮柜和主机游戏柜（PR #36，视觉版 5ebbb85）。累计 44 件，下一步为 C 批宠物。

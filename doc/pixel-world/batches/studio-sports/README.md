# 4B A · 运动

2026-12-16 用户验收全部五件，视觉版 68f03c9，[PR #35](https://github.com/yuquan1210/mindraft/pull/35)。

基线 PR #34 / 25000de，mindraft 主工作区 codex/studio-sports。保留原有 37 件及 33 张选址图。需求和反例见 [A 批](../../COVERAGE.md#已批准清单)。全部地面 pack，整理或出发准备。通用姿势不表演运动。原始比例上限见 [contract](scale-contract.json)，共用书桌边线、居民和固定家具。先存同机位基线，再校准哑铃架。

| ID | 格 | 预期与辨识点 |
|---|---|---|
| dumbbell-rack | 2×1 | 比键盘窄且矮，两层各两副深色配重，握把有间隙，低于备餐车。拉伸垫不能表达负重 |
| running-shoes | 1×1 | 比徒步包组合窄约四成，低于半人高，鞋头错落、浅底，无背包 |
| bicycle | 3×1 | 略宽于鼓组，低于居民，双轮等大、三角架与座把。徒步不能代骑行 |
| basketball-stand | 1×1 | 窄于茶桌，直径约半人高，橙球有深弧线，矮托架。没有球类替代 |
| badminton-kit | 1×1 | 比徒步包窄，拍头伸出包口，略低于居民，保留羽球。泛球类不足 |

最新结果见[第三次送审](#revision3)。下方首件记录保留制作时的判断，after 和预检链接随最新导出更新。

## 首件

[基线](../../../screenshots/studio-sports/before/desktop.png) → [书桌前](../../../screenshots/studio-sports/rack/desktop.png) · [窄屏](../../../screenshots/studio-sports/rack/narrow.png) · [高密度](../../../screenshots/studio-sports/rack/retina.png)。架宽 28.75、高 19，键盘 31×20.75。两层间隙和木托清楚，窄屏握把高光减弱，左右脚与书桌脚一样分离。暖木和冷灰配重贴合室内。沿用 3 导出像素主边与 2 像素次线。

## 初次送审 · e2e8e76，已由文末第二版替代

[桌面](../../../screenshots/studio-sports/after/desktop.png) · [390 DPR 1](../../../screenshots/studio-sports/after/narrow.png) · [390 DPR 2](../../../screenshots/studio-sports/after/retina.png) · [16 件](../../../screenshots/studio-sports/after/dense-desktop.png) · [对照回放](replay.md) · [比例图](pixel-world-scale.png) · [测量与哈希](pixel-world-preflight.txt)

原始 [SVG](source) 由本批按上表手工编写，无外来素材或图片生成提示。与现有素材采用相同 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 授权。全画布导出，4×，无裁切。坐标、变换、描边和色板保留在矢量源，resvg crispEdges，透明度仅 0/255。发布路径 dashboard/assets，底部居中。保留 2.0.0，原有物件和选址图不变。导演规则纳入输入哈希，下次正常分析会重新评估。

独立首件盲审认出四只哑铃，注意到深紫描边偏重、既有背包和鞋较近。全批盲审另建议试小球并分开白色羽球。对照[首版桌面](../../../screenshots/studio-sports/first-desktop.png)与[窄屏](../../../screenshots/studio-sports/first-narrow.png)，确认只调整这两件。以下为初次送审导出，三视口分别检查经过、交互和静止画面。脚点采用实际解析的槽位底边，括号为交互站点格坐标。

| 物件 · 画布 / 可见 / PNG | 制作复核 | 独立复核 |
|---|---|---|
| 哑铃架 30×20 / 28.75×19 / 120×80 | south_wall (10,10)，木托、配重与推车和琴协调，缩小后仍有握杆 | 通过。略小于琴，两层清楚，交互遮部分下层 |
| 跑鞋 13×10 / 12×9 / 52×40 | west_wall (1,7)，拉长鞋头、错开鞋底后区别于靴。中间稿宽 12.5 超限，收回两鞋间距 | 通过。与靴尺度合适，窄屏仍见两鞋，交互遮前鞋大半 |
| 自行车 42×26 / 34×20.75 / 168×104 | floor-8-7 (9,8)，原 40×24.75 座位近额头，等比缩到 84.5%，双轮齐地，青色车架衔接地垫 | 通过。比鼓略窄，窄屏辐条变淡，三角架与座把不断 |
| 篮球架 14×18 / 10.5×13.75 / 56×72 | floor-14-3 (14,4)，球架从 12.5×16.75 一起缩至 82%，球比车轮小，橙色不再抢眼 | 复验通过。球小于头宽，窄屏弧线和支脚清楚，交互时前排球拍略遮脚 |
| 羽毛球 16×24 / 14.5×23 / 64×96 | floor-14-5 (14,6)，比登山包窄，保留拍头和杆长，收窄包身并调整羽球角度 | 复验通过。包底和羽球分开，窄屏单看羽球仍抽象，结合拍面可读，交互保留拍头 |

所有主边和脚点在 DPR 1 下与桌腿一样连续，DPR 2 可分辨握把、鞋底、辐条、球纹和羽球束带。数字为本次示例，不锁定新物件位置。pack 沿用朝向目标的整理动作。完整证据按经过 / 使用排列。

| ID | 1200×900 | 390×860 | 390×860 DPR 2 |
|---|---|---|---|
| dumbbell-rack | [walk](../../../screenshots/studio-sports/after/dumbbell-rack-walk.png) / [use](../../../screenshots/studio-sports/after/dumbbell-rack-use.png) | [walk](../../../screenshots/studio-sports/after/dumbbell-rack-narrow-walk.png) / [use](../../../screenshots/studio-sports/after/dumbbell-rack-narrow-use.png) | [walk](../../../screenshots/studio-sports/after/dumbbell-rack-retina-walk.png) / [use](../../../screenshots/studio-sports/after/dumbbell-rack-retina-use.png) |
| running-shoes | [walk](../../../screenshots/studio-sports/after/running-shoes-walk.png) / [use](../../../screenshots/studio-sports/after/running-shoes-use.png) | [walk](../../../screenshots/studio-sports/after/running-shoes-narrow-walk.png) / [use](../../../screenshots/studio-sports/after/running-shoes-narrow-use.png) | [walk](../../../screenshots/studio-sports/after/running-shoes-retina-walk.png) / [use](../../../screenshots/studio-sports/after/running-shoes-retina-use.png) |
| bicycle | [walk](../../../screenshots/studio-sports/after/bicycle-walk.png) / [use](../../../screenshots/studio-sports/after/bicycle-use.png) | [walk](../../../screenshots/studio-sports/after/bicycle-narrow-walk.png) / [use](../../../screenshots/studio-sports/after/bicycle-narrow-use.png) | [walk](../../../screenshots/studio-sports/after/bicycle-retina-walk.png) / [use](../../../screenshots/studio-sports/after/bicycle-retina-use.png) |
| basketball-stand | [walk](../../../screenshots/studio-sports/after/basketball-stand-walk.png) / [use](../../../screenshots/studio-sports/after/basketball-stand-use.png) | [walk](../../../screenshots/studio-sports/after/basketball-stand-narrow-walk.png) / [use](../../../screenshots/studio-sports/after/basketball-stand-narrow-use.png) | [walk](../../../screenshots/studio-sports/after/basketball-stand-retina-walk.png) / [use](../../../screenshots/studio-sports/after/basketball-stand-retina-use.png) |
| badminton-kit | [walk](../../../screenshots/studio-sports/after/badminton-kit-walk.png) / [use](../../../screenshots/studio-sports/after/badminton-kit-use.png) | [walk](../../../screenshots/studio-sports/after/badminton-kit-narrow-walk.png) / [use](../../../screenshots/studio-sports/after/badminton-kit-narrow-use.png) | [walk](../../../screenshots/studio-sports/after/badminton-kit-retina-walk.png) / [use](../../../screenshots/studio-sports/after/badminton-kit-retina-use.png) |

## 复验

从仓库根目录运行。预览只绑定本机，用合成示例数据。另开终端将预览命令打印的地址传给 check_live.py。真实导演回放和输入约定见 [replay.md](replay.md)。截图取 Dashboard 可见视口，真实存档的说明和气泡逐字脱敏。

```sh
source .venv/bin/activate
B=doc/pixel-world/batches/studio-sports
O=doc/screenshots/studio-sports
export PYTHONPATH=.:"$B"
base=$(mktemp -d)
git archive 25000de dashboard/assets | tar -xf - -C "$base"
npm install --prefix "$base" @resvg/resvg-js@2.6.2 pngjs@7.0.0
NODE_PATH="$base/node_modules" node "$B/export.cjs"
python -m scripts.check_sprite_scale --baseline "$base" --preview . --contract "$B/scale-contract.json" --output "$B"
python "$B/review.py" "$O/before" --baseline --still
python "$B/review.py" "$O/after"
python "$B/samples.py" "$replay_output" "$O/replay"
python "$B/preview.py"
# 第二终端
PYTHONPATH=. .venv/bin/python doc/pixel-world/batches/studio-sports/check_live.py "$preview_url"
```

预检通过，空房、16 件、真实存档和全部 5 组行走、朝向及交互已检查。Chrome 在同一预览中验证五段行走和停留帧变化，并逐件比对服务返回的 PNG。自动化测试见实现日志，离线 155 项和 Node 19 项通过。年度合成用 tests.world.studio_live --year，DeepSeek deepseek-v4-flash 压缩 1 次，导演 1 次加 1 次重试，保留归档、琴与跑鞋。真实存档和 12 组样本见回放。下一步为用户验收 A 批。

<a id="revision2"></a>

## 第二次送审 · PR #35

按用户反馈以书桌为线条、质感和明暗参照重绘五件。固定 e2e8e76 的桌面和两种窄屏基线。跑鞋和篮球架预期缩小约二成，保留鞋底错位和球体与托架比例。哑铃保留双层和握杆空隙，车保留轮距和座高，拍包保留拍头与短柄的长度关系。保持全部画布、占地及原比例上限。

[上版桌面](../../../screenshots/studio-sports/previous-desktop.png) · [新版桌面](../../../screenshots/studio-sports/after/desktop.png) · [上版窄屏](../../../screenshots/studio-sports/previous-narrow.png) · [新版窄屏](../../../screenshots/studio-sports/after/narrow.png) · [新版 DPR 2](../../../screenshots/studio-sports/after/retina.png)

主边从多处 3 个导出像素收至 2 个，改用书桌的深棕色轮廓、暖色受光面与分层投影。全部从 SVG 源重导。逐件链接见上表，4× PNG 尺寸、站点与原表一致。所有透明边缘均留白，预检通过。独立盲看先指出右侧较密、鞋靠错位轮廓和羽球偏亮，随后对比三视口与旧稿，五件均通过。

| 物件 | 可见尺寸变化 | 制作判断 | 独立复核 |
|---|---|---|---|
| 哑铃架 | 28.75×19 → 28.5×18.75 | 分开重、轻哑铃，木托有厚度，握把改用上下两档金属反光 | 层板、端片和脚更接近桌边，居民遮下层中段 |
| 跑鞋 | 12×9 → 10.25×8 | 重排鞋口、系带和奶油色鞋底。缩小后靠错开的红白轮廓区分两只 | 与靴子协调，窄屏交互仍见后鞋 |
| 自行车 | 34×20.75 → 33.75×20.75 | 增加挡泥板、链条和车灯，保留车轮内空与青色车架 | 与鼓组宽度接近，双轮完整，窄屏辐条偏淡 |
| 篮球架 | 10.5×13.75 → 8.5×11.25 | 保留四条弧线，沿球面分三档明暗，支架改木色 | 球小于头宽，窄屏可认，正前方整理时挡住支架和约半球 |
| 羽毛球 | 14.5×23 → 14.25×22.75 | 拍框有受光面，包身加口袋、包边和铜扣，羽球分瓣 | 拍面与包带协调，羽球偏大但清楚，下部交互时被遮 |

保留正常选址生成的完整房作为同机位对照。额外提供只含书桌和五件运动物的[简厅](../../../screenshots/studio-sports/after/sports-desktop-use.png)，篮球用现有 east_wall 站点，居民偏左，球体可见。[窄屏](../../../screenshots/studio-sports/after/sports-narrow-use.png)。运行 preview.py 时加 --sports。两个示例均已在 Chrome 核对五段动作和服务端 PNG，无需修改实际房间站点。

仅保留影响选址的哑铃架和自行车旧轮廓，原 33 张未动。以 e2e8e76 为基线，24 个种子房共 480 次选址目录完全相同，用实际显示图重新测量五件与邻物交集，均低于 8%。离线 155、Node 19 和浏览器 smoke 通过。复用上一版真实存档与隔离回放的脱敏场景，重新截图，未改变导演输入。

```sh
prior=$(mktemp -d)
git archive e2e8e76 dashboard/assets | tar -xf - -C "$prior"
PYTHONPATH=. .venv/bin/python doc/pixel-world/batches/studio-sports/placements.py "$prior"
```

<a id="revision3"></a>
## 第三次送审 · 羽球

以 6b24940 为同机位基线，按用户反馈仅缩小白色羽球。参照拍头宽度，目标从约四分之三收至一半。羽球底端仍落地，球拍、包、其他四件及原比例上限保持不变。

[原桌面](../../../screenshots/studio-sports/before-shuttle-desktop.png) · [新桌面](../../../screenshots/studio-sports/after/desktop.png) · [原窄屏](../../../screenshots/studio-sports/before-shuttle-narrow.png) · [新窄屏](../../../screenshots/studio-sports/after/narrow.png) · [新 DPR 2](../../../screenshots/studio-sports/after/retina.png)

仅羽球组按 64% 重绘，保持描边接近 2 导出像素。独立栅格测量从 26×39 缩至 17×26，底行均为 y=92。整件 64×96 PNG，可见 14.25×22.75 逻辑像素。制作复核确认白色羽裙不再抢过拍包，独立复核通过。桌面与高密度屏可分辨羽裙与球头，窄屏 DPR 1 下分线较淡，需结合球拍识别。居民经过有间距，整理时挡住球和包底，拍面可见。

以 6b24940 代替上方选址命令中的基线。24 房 480 次结果相同。两个预览的素材和五段交互、三视口、真实存档与脱敏回放、155 项 Python 和 19 项 Node 测试通过。

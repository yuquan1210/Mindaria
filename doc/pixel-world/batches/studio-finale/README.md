# 4B D–F · 六件合批

2026-12-17，mindraft 主工作区 codex/studio-finale，从 3c63e89（#37）出发。[用途、反例、替代与占地](../../COVERAGE.md#已批准清单)按修订后的 D–F 表。已保存[基线](../../../screenshots/studio-finale/before/)和[上限](scale-contract.json)。以居民约 23 高、书桌 34 宽和已验收同类为准。源图 source，运行时 dashboard/assets，证据 doc/screenshots/studio-finale。

| ID | 地面 / 交互 | 制作目标 |
|---|---|---|
| healthy-meal-station | 2×1 cook | 小于烘焙台，沙拉碗和叉子区别于备餐车 |
| vocal-mic | 1×1 play | 略低于吉他，防喷罩近嘴高，窄底盘 |
| headphone-stand | 1×1 listen | 比唱机矮窄，拱梁与耳罩分开 |
| suitcase | 1×1 pack | 约背包六成宽，拉杆伸出后接近背包高 |
| vanity-table | 2×1 wind_down | 比床头桌稍宽，圆镜低于灯 |
| sofa | 3×2 wind_down | 双座内宽约两倍阅读椅内宽，共用扶手，靠背略低 |

## 送审记录

六件均通过制作检查与独立复核，下一步等待用户验收。已验收 46 件，分支共 52 件。沿用清单 2.0.0、原 35 张选址图和通用站姿。脚点按原逻辑在占地底部居中，旧物件与既存位置未改。[旧档](../../../screenshots/studio-finale/after/rest/vault.png)只读核对修订 1，书桌和茶桌与 Dashboard 导出一致。[导演、负例、满房和真实库隔离验证](replay.md)。

原创 [SVG](source/) 按 CC0 1.0 提供，无外部素材或生成提示词。完整画布无裁切，Resvg shapeRendering 1、sprite_scale 4，透明度只有 0 和 255。[比例图](pixel-world-scale.png) · [校验和及比例](pixel-world-preflight.txt)。可见框为 PNG 像素，右下不含。

| 房间 | 桌面 1200×900 | 窄屏 390×860 | 窄屏 DPR 2 |
|---|---|---|---|
| practice | [desktop](../../../screenshots/studio-finale/after/practice/desktop.png) | [narrow](../../../screenshots/studio-finale/after/practice/narrow.png) | [retina](../../../screenshots/studio-finale/after/practice/retina.png) |
| study | [desktop](../../../screenshots/studio-finale/after/study/desktop.png) | [narrow](../../../screenshots/studio-finale/after/study/narrow.png) | [retina](../../../screenshots/studio-finale/after/study/retina.png) |
| rest | [desktop](../../../screenshots/studio-finale/after/rest/desktop.png) | [narrow](../../../screenshots/studio-finale/after/rest/narrow.png) | [retina](../../../screenshots/studio-finale/after/rest/retina.png) |
| dense | [desktop](../../../screenshots/studio-finale/after/dense/desktop.png) | [narrow](../../../screenshots/studio-finale/after/dense/narrow.png) | [retina](../../../screenshots/studio-finale/after/dense/retina.png) |

| ID | 逻辑 | PNG | 可见框 | 可见逻辑 | 站点 | 桌面走近 / 窄屏交互 |
|---|---|---|---|---|---|---|
| healthy-meal-station | 24×22 | 96×88 | 12,11–84,84 | 18×18.25 | 13,4 | [走近](../../../screenshots/studio-finale/after/practice/healthy-meal-station-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/practice/healthy-meal-station-narrow-use.png) |
| vocal-mic | 12×24 | 48×96 | 7,14–42,94 | 8.75×20 | 10,10 | [走近](../../../screenshots/studio-finale/after/practice/vocal-mic-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/practice/vocal-mic-narrow-use.png) |
| headphone-stand | 12×18 | 48×72 | 10,28–38,70 | 7×10.5 | 1,7 | [走近](../../../screenshots/studio-finale/after/practice/headphone-stand-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/practice/headphone-stand-narrow-use.png) |
| suitcase | 12×17 | 48×68 | 4,2–45,66 | 10.25×16 | 1,7 | [走近](../../../screenshots/studio-finale/after/study/suitcase-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/study/suitcase-narrow-use.png) |
| vanity-table | 24×29 | 96×116 | 14,29–82,113 | 17×21 | 10,10 | [走近](../../../screenshots/studio-finale/after/study/vanity-table-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/study/vanity-table-narrow-use.png) |
| sofa | 40×24 | 160×96 | 5,4–155,93 | 37.5×22.25 | 6,9 | [走近](../../../screenshots/studio-finale/after/rest/sofa-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/rest/sofa-narrow-use.png) |

### 制作与独立复核

2026-12-18，用户确认取消学习台与瑜伽套装。两个 ID 只出现在未发布的首版预览，真实存档没有引用。备考做题复用原书桌，瑜伽或普拉提复用拉伸垫。[首轮房间](../../../screenshots/studio-finale/revision1/)对应 d82a2c3。六件沿用原比例上限，三件缩放围绕底部中心，未改变占地。沙发保留双席内宽和扶手高度，加入弧面、靠背压扣和两只抱枕。沙拉碗沿用营养分餐证据，偶尔吃沙拉不会单独触发。

三房用 1200×900、390×860 DPR 1 和窄屏 DPR 2 检查。改变试放顺序后，耳机架移到书桌旁，沙拉碗在右上。14 件密集房同时放入原书桌、拉伸垫和本批六件。生产选址规则不变，复算 36 组已有导演结果，位置一致。

独立复核先看无标注整屋。窄屏下耳机架偏小，原床头钟与灯稍挤，双人沙发左侧的视觉重量由居民平衡。保留原有参照。对比[金色耳罩](../../../screenshots/studio-finale/gold/narrow.png)与[加深外缘的蓝色耳罩](../../../screenshots/studio-finale/after/practice/narrow.png)，后者与地板更容易分开。

| 物件 | 制作检查 | 独立复核 |
|---|---|---|
| healthy-meal-station | 绿叶、番茄、瓷碗组成主轮廓。木台比原版窄两成，叉齿在窄屏简化 | 宽约烘焙台 78%，比旧餐盒更好认，使用时挡左桌脚 |
| vocal-mic | 源图缩至 90%，杆与底盘连续，头部低于吉他 | 麦头与防喷罩分开，居民挡底座，麦头保持可见 |
| headphone-stand | 缩至 61%，简化横梁并加深耳罩。桌面和 DPR 2 拱梁清晰 | 高约唱机一半，窄屏只占约 8×12 显示像素，交互时头发遮一侧 |
| suitcase | 保持原图，箱纹直线和轮子分开 | 与徒步组合等高，宽度更小，走近时遮下角 |
| vanity-table | 缩至 76%，保留镜框和两脚间隙，镜面斜光与书桌斜笔清晰度接近 | 比床头柜宽 13%，窄屏瓶罐为色块，使用时遮抽屉和腿 |
| sofa | 双席内宽约 26，软化直扶手，暖色抱枕与青绿色面料分层 | 总宽约单椅 1.74 倍，双靠枕更平衡，使用时只挡前沿，座缝清楚 |

### 复现

仓库根目录激活虚拟环境。三房实时服务分别用 practice、study、rest 作为 room 参数，在独立终端运行最后两行。基线 S1–12 用 3c63e89 的运动批 replay.py 和 samples.py 留存。cases.py 需要真实模型和真实库。首版截图保留历史造型，源图复现定稿。

```bash
B=doc/pixel-world/batches/studio-finale
A=doc/pixel-world/batches/studio-sports
O=doc/screenshots/studio-finale
export PYTHONPATH=.:$B:$A
base=$(mktemp -d)
git archive 3c63e89 dashboard/assets | tar -xf - -C "$base"
npm install --prefix "$base" @resvg/resvg-js@2.6.2
NODE_PATH="$base/node_modules" node "$B/export.cjs"
python -m scripts.check_sprite_scale --baseline "$base" --preview . --contract "$B/scale-contract.json" --output "$B"
for room in practice study rest; do
  python "$B/room.py" "$O/before" "$room" 0
  python "$B/room.py" "$O/after" "$room" 3 --actions
done
python "$B/room.py" "$O/after" dense
out=$(mktemp -d)
python "$B/cases.py" "$out"
python "$A/samples.py" "$out" "$O/replay"
python -m pytest -q tests/ --ignore=tests/test_llm_real.py
node --test tests/world/*.test.mjs
python -m tests.world.browser_smoke --channel chrome --output "$(mktemp -d)"
python "$B/room.py" serve "$room"
python "$B/room.py" check "$room" "$preview_url"
```

离线 Python 194、Node 19、Chrome 800/1200 通过。三房实时预览逐一核验素材字节、行走、动作和帧变化。

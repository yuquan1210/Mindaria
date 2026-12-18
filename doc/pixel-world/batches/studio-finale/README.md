# 4B D–F · 六件合批

2026-12-17，mindraft 主工作区 codex/studio-finale，从 3c63e89（#37）出发。[用途、反例、替代与占地](../../COVERAGE.md#已批准清单)按修订后的 D–F 表。已保存[基线](../../../screenshots/studio-finale/before/)和[上限](scale-contract.json)。以居民约 23 高、书桌 34 宽和已验收同类为准。源图 source，运行时 dashboard/assets，证据 doc/screenshots/studio-finale。

| ID | 地面 / 交互 | 制作目标 |
|---|---|---|
| healthy-meal-station | 2×1 cook | 小于烘焙台，居中的沙拉碗区别于备餐车 |
| vocal-mic | 1×1 play | 略低于吉他，防喷罩近嘴高，窄底盘 |
| headphone-stand | 1×1 listen | 比唱机矮窄，拱梁与耳罩分开 |
| suitcase | 1×1 pack | 约背包六成宽，拉杆伸出后接近背包高 |
| vanity-table | 2×1 wind_down | 比床头桌稍宽，圆镜低于灯 |
| sofa | 3×2 wind_down | 双座内宽约两倍阅读椅内宽，共用扶手，靠背略低 |

## 送审记录

2026-12-18，用户通过六件复验（PR #38，视觉版 f3fb8d4），采用第四轮居中沙拉碗。第 4 阶段完成，累计验收 52 件。沿用清单 2.0.0、原 35 张选址图和通用站姿。脚点按原逻辑在占地底部居中，旧物件与既存位置未改。[旧档](../../../screenshots/studio-finale/after/rest/vault.png)只读核对修订 1，书桌和茶桌与 Dashboard 导出一致。[导演、负例、满房和真实库隔离验证](replay.md)。

原创 [SVG](source/) 按 CC0 1.0 提供，无外部素材或生成提示词。完整画布无裁切，Resvg shapeRendering 1、sprite_scale 4，透明度只有 0 和 255。[比例图](pixel-world-scale.png) · [校验和及比例](pixel-world-preflight.txt)。可见框为 PNG 像素，右下不含。

| 房间 | 桌面 1200×900 | 窄屏 390×860 | 窄屏 DPR 2 |
|---|---|---|---|
| practice | [desktop](../../../screenshots/studio-finale/after/practice/desktop.png) | [narrow](../../../screenshots/studio-finale/after/practice/narrow.png) | [retina](../../../screenshots/studio-finale/after/practice/retina.png) |
| study | [desktop](../../../screenshots/studio-finale/after/study/desktop.png) | [narrow](../../../screenshots/studio-finale/after/study/narrow.png) | [retina](../../../screenshots/studio-finale/after/study/retina.png) |
| rest | [desktop](../../../screenshots/studio-finale/after/rest/desktop.png) | [narrow](../../../screenshots/studio-finale/after/rest/narrow.png) | [retina](../../../screenshots/studio-finale/after/rest/retina.png) |
| dense | [desktop](../../../screenshots/studio-finale/after/dense/desktop.png) | [narrow](../../../screenshots/studio-finale/after/dense/narrow.png) | [retina](../../../screenshots/studio-finale/after/dense/retina.png) |

| ID | 逻辑 | PNG | 可见框 | 可见逻辑 | 站点 | 桌面走近 / 窄屏交互 |
|---|---|---|---|---|---|---|
| healthy-meal-station | 24×22 | 96×88 | 12,22–84,84 | 18×15.5 | 13,4 | [走近](../../../screenshots/studio-finale/after/practice/healthy-meal-station-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/practice/healthy-meal-station-narrow-use.png) |
| vocal-mic | 12×24 | 48×96 | 8,19–41,94 | 8.25×18.75 | 10,10 | [走近](../../../screenshots/studio-finale/after/practice/vocal-mic-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/practice/vocal-mic-narrow-use.png) |
| headphone-stand | 12×18 | 48×72 | 10,28–38,70 | 7×10.5 | 1,7 | [走近](../../../screenshots/studio-finale/after/practice/headphone-stand-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/practice/headphone-stand-narrow-use.png) |
| suitcase | 12×17 | 48×68 | 4,2–45,66 | 10.25×16 | 1,7 | [走近](../../../screenshots/studio-finale/after/study/suitcase-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/study/suitcase-narrow-use.png) |
| vanity-table | 24×29 | 96×116 | 10,17–86,113 | 19×24 | 10,10 | [走近](../../../screenshots/studio-finale/after/study/vanity-table-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/study/vanity-table-narrow-use.png) |
| sofa | 40×24 | 160×96 | 5,4–155,93 | 37.5×22.25 | 6,9 | [走近](../../../screenshots/studio-finale/after/rest/sofa-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/rest/sofa-narrow-use.png) |

### 制作与独立复核

2026-12-18，用户确认取消学习台与瑜伽套装。两个 ID 只出现在未发布的首版预览，真实存档没有引用。备考做题复用原书桌，瑜伽或普拉提复用拉伸垫。[首轮房间](../../../screenshots/studio-finale/revision1/)对应 d82a2c3。六件沿用原比例上限，三件缩放围绕底部中心，未改变占地。沙发保留双席内宽和扶手高度，加入弧面、靠背压扣和两只抱枕。沙拉碗沿用营养分餐证据，偶尔吃沙拉不会单独触发。

三房用 1200×900、390×860 DPR 1 和窄屏 DPR 2 检查。改变试放顺序后，耳机架移到书桌旁，沙拉碗在右上。14 件密集房同时放入原书桌、拉伸垫和本批六件。生产选址规则不变，复算 36 组已有导演结果，位置一致。

独立复核先看无标注整屋。窄屏下耳机架偏小，原床头钟与灯稍挤，双人沙发左侧的视觉重量由居民平衡。保留原有参照。对比[金色耳罩](../../../screenshots/studio-finale/gold/narrow.png)与[加深外缘的蓝色耳罩](../../../screenshots/studio-finale/after/practice/narrow.png)，后者与地板更容易分开。

| 物件 | 制作检查 | 独立复核 |
|---|---|---|
| healthy-meal-station | 碗缩至第二版的 73%，木台宽度保持 18，碗居中，去掉叉子 | 宽约烘焙台 78%，比旧餐盒更好认，使用时挡左桌脚 |
| vocal-mic | 源图缩至 84%，杆与底盘连续，头部低于吉他 | 麦头与防喷罩分开，居民挡底座，麦头保持可见 |
| headphone-stand | 缩至 61%，简化横梁并加深耳罩。桌面和 DPR 2 拱梁清晰 | 高约唱机一半，窄屏只占约 8×12 显示像素，交互时头发遮一侧 |
| suitcase | 保持原图，箱纹直线和轮子分开 | 与徒步组合等高，宽度更小，走近时遮下角 |
| vanity-table | 缩至 87%，保留镜框和两脚间隙，镜面斜光与书桌斜笔清晰度接近 | 比床头柜宽 27%，窄屏瓶罐为色块，使用时遮抽屉和腿 |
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

### 第三轮制作 · 2026-12-18

以 [14e88c0 同机位](../../../screenshots/studio-finale/revision2/)为基线。用户希望沙拉碗更小，梳妆台稍大，立麦再小一点。保持现有上限。碗口约占木台宽度的 2/3，目标改为一半，阴影随碗缩放，木台与叉子不变。梳妆台在前两版之间取值，镜台略低于床头灯。立麦保持底盘脚点，麦头仍接近居民脸高。行李箱、耳机架和沙发不变。

- [沙拉碗与立麦](../../../screenshots/studio-finale/revision3/practice/desktop.png) · 碗与投影以 (44,54) 为基点缩至 73%，水平左移 2 导出像素。碗口从约 12 缩至 8.75 逻辑像素，和烘焙碗接近，叉子与碗之间留出空隙。立麦沿原脚点从首版 90% 改为 84%，杆身、底盘与防喷罩连续。
- [梳妆台](../../../screenshots/studio-finale/after/study/desktop.png) · 沿原脚点从首版 76% 调至 87%，可见尺寸从 17×21 增至 19×24，低于首版 22×27.5。镜面与居民头宽接近，桌脚和抽屉与书桌线宽协调。
- 独立复核先看无标注整屋，提到原耳机架位置略孤立和镜旁小瓶偏挤。对照烘焙碗、吉他、居民、书桌和床头柜后，三件比例、清晰度和遮挡均通过。窄屏叉齿较淡，右侧瓶子靠镜缘。立麦正面交互时头发遮住杆身下段和底盘。走动无穿插。
- 重跑比例及哈希、三视口、三房实机、14 件密集房和旧档只读校验。复用第二轮 36 组模型输出重新试放，所有位置一致，脚本可用。重新截取 S9–11 与真实库隔离副本画面。本轮没有新增模型调用。

### 第四轮制作 · 2026-12-18

用户在[第三版](../../../screenshots/studio-finale/revision3/practice/desktop.png)看不清沙拉碗右侧的银色叉子。去掉叉子，碗心从 42 移至 48，保留 73% 缩放和碗底高度。以烘焙台上的碗作参照，保留绿叶、红番茄和浅色碗沿，减少高光碎点。

制作检查见[桌面](../../../screenshots/studio-finale/after/practice/desktop.png)、[窄屏](../../../screenshots/studio-finale/after/practice/narrow.png)和[高密度](../../../screenshots/studio-finale/after/practice/retina.png)。碗口宽约 8.75，接近左下烘焙碗，木台两边留白相等。窄屏能看见红绿食物和碗沿，单片叶子会合并。桌沿和两脚清晰，走近时无穿插。复算 36 组已有输出的位置与剧本，位置不变，刷新 [S11](../../../screenshots/studio-finale/replay/S11.png)。只读核对原存档，未重新调用模型。

独立复核通过。盲看认出右上矮桌上的红绿食物，另提到原耳机架位置较孤立和烘焙碗细点。选烘焙碗、推车下层小碗和唱机矮架对照，两只主碗尺寸相近。新图窄屏少了游离细线，具体食材较难辨认。三视口交互时仅遮左前桌角与腿，碗和食物完整可见。

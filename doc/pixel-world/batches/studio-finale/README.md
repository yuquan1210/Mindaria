# 4B D–F · 八件合批

2026-12-17，mindraft 主工作区 codex/studio-finale，从 3c63e89（#37）出发。[用途、反例、替代与占地](../../COVERAGE.md#已批准清单)按 D–F 原表。已保存[基线](../../../screenshots/studio-finale/before/)和[上限](scale-contract.json)。以居民约 23 高、书桌 34 宽和已验收同类为准。源图 source，运行时 dashboard/assets，证据 doc/screenshots/studio-finale。

| ID | 地面 / 交互 | 制作目标 |
|---|---|---|
| healthy-meal-station | 2×1 cook | 与烘焙台等宽，秤和两盒分餐抬高台面，低于备餐车 |
| vocal-mic | 1×1 play | 略低于吉他，防喷罩近嘴高，窄底盘 |
| study-station | 2×1 read | 约八成书桌宽，斜书托和习题册，不带灯椅 |
| headphone-stand | 1×1 listen | 比唱机矮窄，拱梁与耳罩分开 |
| suitcase | 1×1 pack | 约背包六成宽，拉杆伸出后接近背包高 |
| yoga-kit | 2×1 stretch | 卷垫与砖合计不到展开垫七成宽，低于展开垫 |
| vanity-table | 2×1 wind_down | 约床头桌一倍半宽，圆镜略高于灯 |
| sofa | 3×2 wind_down | 双座内宽约两倍阅读椅内宽，共用扶手，靠背略低 |

## 送审记录

八件均通过制作检查与独立复核，下一步等待用户验收。已验收 46 件，分支共 54 件。沿用清单 2.0.0、原 35 张选址图和通用站姿。脚点按原逻辑在占地底部居中，旧物件与既存位置未改。[旧档](../../../screenshots/studio-finale/after/rest/vault.png)只读核对修订 1，书桌和茶桌与 Dashboard 导出一致。[导演、负例、满房和真实库隔离验证](replay.md)。

原创 [SVG](source/) 按 CC0 1.0 提供，无外部素材或生成提示词。完整画布无裁切，Resvg shapeRendering 1、sprite_scale 4，透明度只有 0 和 255。[比例图](pixel-world-scale.png) · [校验和及比例](pixel-world-preflight.txt)。可见框为 PNG 像素，右下不含。

| 房间 | 桌面 1200×900 | 窄屏 390×860 | 窄屏 DPR 2 |
|---|---|---|---|
| practice | [desktop](../../../screenshots/studio-finale/after/practice/desktop.png) | [narrow](../../../screenshots/studio-finale/after/practice/narrow.png) | [retina](../../../screenshots/studio-finale/after/practice/retina.png) |
| study | [desktop](../../../screenshots/studio-finale/after/study/desktop.png) | [narrow](../../../screenshots/studio-finale/after/study/narrow.png) | [retina](../../../screenshots/studio-finale/after/study/retina.png) |
| rest | [desktop](../../../screenshots/studio-finale/after/rest/desktop.png) | [narrow](../../../screenshots/studio-finale/after/rest/narrow.png) | [retina](../../../screenshots/studio-finale/after/rest/retina.png) |
| dense | [desktop](../../../screenshots/studio-finale/after/dense/desktop.png) | [narrow](../../../screenshots/studio-finale/after/dense/narrow.png) | [retina](../../../screenshots/studio-finale/after/dense/retina.png) |

| ID | 逻辑 | PNG | 可见框 | 可见逻辑 | 站点 | 桌面走近 / 窄屏交互 |
|---|---|---|---|---|---|---|
| healthy-meal-station | 24×22 | 96×88 | 3,10–93,85 | 22.5×18.75 | 10,10 | [走近](../../../screenshots/studio-finale/after/practice/healthy-meal-station-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/practice/healthy-meal-station-narrow-use.png) |
| vocal-mic | 12×24 | 48×96 | 5,5–44,94 | 9.75×22.25 | 1,7 | [走近](../../../screenshots/studio-finale/after/practice/vocal-mic-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/practice/vocal-mic-narrow-use.png) |
| headphone-stand | 12×18 | 48×72 | 2,2–46,70 | 11×17 | 14,4 | [走近](../../../screenshots/studio-finale/after/practice/headphone-stand-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/practice/headphone-stand-narrow-use.png) |
| study-station | 28×25 | 112×100 | 4,5–108,97 | 26×23 | 10,10 | [走近](../../../screenshots/studio-finale/after/study/study-station-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/study/study-station-narrow-use.png) |
| suitcase | 12×17 | 48×68 | 4,2–45,66 | 10.25×16 | 1,7 | [走近](../../../screenshots/studio-finale/after/study/suitcase-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/study/suitcase-narrow-use.png) |
| vanity-table | 24×29 | 96×116 | 4,3–92,113 | 22×27.5 | 13,4 | [走近](../../../screenshots/studio-finale/after/study/vanity-table-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/study/vanity-table-narrow-use.png) |
| sofa | 40×24 | 160×96 | 6,5–154,93 | 37×22 | 6,9 | [走近](../../../screenshots/studio-finale/after/rest/sofa-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/rest/sofa-narrow-use.png) |
| yoga-kit | 24×12 | 96×48 | 3,5–91,45 | 22×10 | 1,7 | [走近](../../../screenshots/studio-finale/after/rest/yoga-kit-desktop-walk.png) / [交互](../../../screenshots/studio-finale/after/rest/yoga-kit-narrow-use.png) |

### 制作与独立复核

[分餐首件](../../../screenshots/studio-finale/first/practice/desktop.png)先与两张料理台校准。每房先看桌面和窄屏 DPR 1，再看 DPR 2，并逐件核对走近和站定。以原书桌直边、斜笔、桌腿间隙和明暗分界作固定参照。八件无明显白边、断线或悬空。16 件同屏时，沙发前仍有通路，右上卷垫和备餐台分开。独立复核先看无标注整屋，认为耳机架偏矮、原床头桌双钟略挤、卷垫在窄屏像包。保留既有床头桌。复核者再看同类、居民、48 张走近和交互图及 S2、S9–12，核对 PNG 哈希，八件通过。

| ID | 制作检查 | 独立复核 |
|---|---|---|
| healthy-meal-station | 比烘焙台窄半个逻辑像素，低于备餐车，分格与秤有间隔 | 双盒可辨，窄屏秤面弱，DPR 2 可见秤盘。只挡抽屉 |
| vocal-mic | 吉他九成高，麦头近居民脸高，细杆和底脚连贯 | 防喷罩与麦头窄屏可分开，使用时挡部分底盘 |
| headphone-stand | 按居民头宽定拱梁，约居民七成高，木底暖色呼应唱机 | 可作落地矮架，耳罩分明，使用时遮底座 |
| study-station | 书桌约四分之三宽，桌面高度接近，书托下沿与习题册错开 | 正面不挡书，窄屏短线淡，DPR 2 纸页清晰 |
| suitcase | 与徒步组合等高，箱体约十像素，拉杆和轮子独立 | 六成宽，轮子可辨，侧前站位遮下角 |
| vanity-table | 宽约床头桌一点五倍，镜面略高于灯，斜反光无白边 | 窄屏小瓶呈色块，高密度分盖身，镜面完整 |
| sofa | 双座共用两侧扶手，内宽约 26，靠背低于阅读椅，分缝不断 | 单席内宽合适，靠垫可辨，站定只挡座面下沿 |
| yoga-kit | [首版](../../../screenshots/studio-finale/first/rest/narrow.png)砖挡卷口，保持垫长和脚点翻转垫子。宽约展开垫六成半 | 窄屏仍易像包，砖和卷口分开，DPR 2 螺旋清楚。使用时头部挡住卷口 |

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

离线 Python 194、Node 19、Chrome 800/1200 通过。首次并发实机检查在五秒内仍显示离线示例，分别打开确认切换到记忆驱动，逐房串行重验图像字节、行走、动作和帧变化均通过。

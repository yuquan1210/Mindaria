# 工作室美术 01 · 2026-12-13

基线 main@5d2a0a1，~/Developer/mindraft，codex/studio-art-review-01。七件复核，茶桌、书桌和阅读椅保持不变。比例上限已固定。手冲台容纳双层滤器和细嘴壶，宽高限茶桌的 1.35、1.55 倍。计时器与手记限于原桌面画布。脚凳保持原宽，低于椅高四成。源图见 source/，成品在 dashboard/assets/，截图在 doc/screenshots/studio-art-01/。独立复核通过，等待用户视觉验收。通过后记录意见并开 PR。

## 同机位实拍

Chrome 正常 Dashboard，全视口，入场 500 ms。每列均含书桌、阅读椅、脚凳、手冲台、茶桌，另以花架和日历作背景。桌面挂件互斥。

| 书桌 | 1200×900 DPR 1 | 390×860 DPR 1 | 390×860 DPR 2 |
| --- | --- | --- | --- |
| 计时器 | [前](../../../screenshots/studio-art-01/before/timer-desktop.png) → [后](../../../screenshots/studio-art-01/after/timer-desktop.png) | [前](../../../screenshots/studio-art-01/before/timer-narrow.png) → [后](../../../screenshots/studio-art-01/after/timer-narrow.png) | [前](../../../screenshots/studio-art-01/before/timer-retina.png) → [后](../../../screenshots/studio-art-01/after/timer-retina.png) |
| 手记 | [前](../../../screenshots/studio-art-01/before/notebook-desktop.png) → [后](../../../screenshots/studio-art-01/after/notebook-desktop.png) | [前](../../../screenshots/studio-art-01/before/notebook-narrow.png) → [后](../../../screenshots/studio-art-01/after/notebook-narrow.png) | [前](../../../screenshots/studio-art-01/before/notebook-retina.png) → [后](../../../screenshots/studio-art-01/after/notebook-retina.png) |
| 无挂件 | [前](../../../screenshots/studio-art-01/before/bare-desktop.png) → [后](../../../screenshots/studio-art-01/after/bare-desktop.png) | [前](../../../screenshots/studio-art-01/before/bare-narrow.png) → [后](../../../screenshots/studio-art-01/after/bare-narrow.png) | [前](../../../screenshots/studio-art-01/before/bare-retina.png) → [后](../../../screenshots/studio-art-01/after/bare-retina.png) |

## 逐件结论

两位独立复核者分别检查地面四件和书桌组三件。尺寸为逻辑画布、4× PNG、alpha >8 的可见宽高。交互链接均为 1200×900 DPR 1，取到站前约 0.85 格和到站后 800 ms。静态及走动截图为抽样，未逐帧检查。全组无明显白边、悬空或深度反转。

| ID 与用途 | 占地或挂点，站点与动作 | 画布 / PNG / 可见前 → 后 | 桌面及高密度、窄屏 DPR 1 与交互结论 |
| --- | --- | --- | --- |
| pour-over-coffee 手冲 | 2×1，back_center [7,5] brew | 32×28 / 128×112 / 32×27.5 → 24×20.5 | 通过。台宽为茶桌 1.28 倍，双层滤杯仍高于茶壶，壶体接近茶具尺度。窄屏壶嘴变细。[接近](../../../screenshots/studio-art-01/after/pour-over-coffee-walk.png) · [壶底与桌沿局部被挡](../../../screenshots/studio-art-01/after/pour-over-coffee-use.png) |
| tea_table 喝茶 | 2×1，tea [11,7] sip | 19×14 / 76×56 / 18.75×14 保留 | 通过。壶杯分明，窄屏花纹减弱。[接近](../../../screenshots/studio-art-01/after/tea_table-walk.png) · [杯碟可见](../../../screenshots/studio-art-01/after/tea_table-use.png) |
| reading-chair 阅读 | 2×2，east_wall [11,5] read | 22×25 / 88×100 / 21.5×25 保留 | 通过。三视口均能区分扶手、靠垫和书。[接近](../../../screenshots/studio-art-01/after/reading-chair-walk.png) · [左下角被挡](../../../screenshots/studio-art-01/after/reading-chair-use.png) |
| reading-footstool 阅读搁脚 | 2×1，west_corner [3,10] read | 15×11 / 60×44 / 15×7.75 → 15×9.75 | 美术通过。蓝垫呼应椅色，两脚分开，窄屏缝线减弱。[接近](../../../screenshots/studio-art-01/after/reading-footstool-walk.png) · [正面站位几乎挡住整件](../../../screenshots/studio-art-01/after/reading-footstool-use.png)。保持原位和动作，未强制靠椅。 |
| writing_desk 书写 | 3×2，desk [3,6] write | 34×35 / 136×140 / 34×34.5 保留 | 通过。三视口台灯、摊开的书和椅子可辨。[接近](../../../screenshots/studio-art-01/after/writing_desk-walk.png) · [椅前](../../../screenshots/studio-art-01/after/writing_desk-use.png) |
| desk-timer 计时专注 | desk-surface [64,74]，共用 [3,6] write | 8×7 / 32×28 / 6.25×7 → 6.75×7 | 通过。红壳白盘与桌沿分开，窄屏保留钟形与顶钮，指针难读。[接近](../../../screenshots/studio-art-01/after/desk-timer-walk.png) · [使用](../../../screenshots/studio-art-01/after/desk-timer-use.png) |
| desk-notebook 写手记 | 同一挂点与站点 write | 10×7 / 40×28 / 9.75×7 → 10×6 | 二审通过。初版青绿封面融入桌垫，改紫红斜边、加厚浅色书页，窄屏束带细，能和摊开的书区分。[接近](../../../screenshots/studio-art-01/after/desk-notebook-walk.png) · [使用](../../../screenshots/studio-art-01/after/desk-notebook-use.png) |

沿用原用途和反例。喝茶不推断手冲，一般写作不推断计时或记手账，泛读已有阅读处可复用。此次不改变导演输入、证据、动作、清单、站点和槽位。未调用业务 LLM。

## 来源与兼容

[源图与提示](source/)均为 Mindraft 的 OpenAI ImageGen 美术，源图及导出遵循项目 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。手冲沿用找回的原图，另存旧手记源图供比对，两者原提示未找到。三张新图的提示同名，notebook-v1 为未采用方案。旧脚凳与计时器见[首批](../../option-a-prop-pilot/README.md)。[导出脚本](export.swift)记录逐张裁切、最近邻采样、底边居中、透明阈值 160 和新图 25% 灰度混合。未放大运行时图。三件基准沿用原 PNG，源图尚未入库。

直接替换 PNG 的首轮试验，24 个随机序列中 15 个出现候选差异。将四件的 5d2a0a1 PNG 原样存入 dashboard/assets/placement/，只读取 alpha ≥128 作为固定选址轮廓。手冲缩小后仍保留原有避让空间。扩大的局部细节可能超出旧轮廓，因此另用真实显示图检查交叠。种子 0–23 逐件填至无候选，464 次完整位置表与基线一致，涉及四件的非承托两两交叠均低于 8%。抽样无法穷尽所有布局。

## 复现

在仓库根目录运行。修改前实拍用 5d2a0a1 的 Dashboard 与同一场景脚本，早期走动帧取半程，最终版改为临近站点。对照以同一时间的三种挂件视图为准。

```sh
source .venv/bin/activate
b=doc/pixel-world/batches/studio-art-01
tmp=$(mktemp -d)
git archive 5d2a0a1 dashboard/assets | tar -x -C "$tmp"
swift "$b/export.swift"
python -m scripts.check_sprite_scale --baseline "$tmp" --preview . --contract "$b/scale-contract.json" --output "$b"
PYTHONPATH=. python "$b/placements.py" "$tmp"
PYTHONPATH=. python "$b/review.py" doc/screenshots/studio-art-01/after
python -m pytest -q tests/ --ignore=tests/test_llm_real.py
node --test tests/world/*.test.mjs
python -m tests.world.browser_smoke --channel chrome --output "$tmp/smoke"
PYTHONPATH=. python "$b/preview.py"
```

[预检 PASS 与 SHA-256](pixel-world-preflight.txt) · [同尺度比较](pixel-world-scale.png)。Python 142、Node 15、Chrome 800/1200 通过。review.py 使用 empty 合成库、示例外围数据和正常选址，验证两种挂件顺序、站点、往返、动作与气泡。[空房](../../../screenshots/studio-art-01/after/empty.png)与[真实库脱敏回放](../../../screenshots/studio-art-01/after/vault.png)为 1200×900 DPR 1。只读校验 ~/Developer/notes-vault 的 v1 修订 1，书桌与茶桌原位，历史回放与现有导出一致，状态字节未变。真实存档没有四件改图，四件由合成房间覆盖。preview.py 在临时目录启动两套样例 Dashboard，打印本机地址，Ctrl-C 停止。

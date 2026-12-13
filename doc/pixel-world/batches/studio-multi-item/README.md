# 工作室放置批次 · 2026-12-13

基线 `main@583c57f`（规划 PR #24 已合并），主工作区 `mindraft`，分支 `codex/studio-multi-item-implementation`。2026-12-13 用户已验收，[PR #25](https://github.com/yuquan1210/mindraft/pull/25) 已合并至 main@5d2a0a1。无新美术。下一步按[目录](../../CATALOG.md)复核原有 37 件。

## 关键行为

- 九候选的书桌、书柜、茶桌、架子鼓、吉他、拉伸垫、日历和计时器全部入场，桌面盆栽因挂点已用而跳过。一次导入与前四、后五分批的完整场景一致。挂件在前也会先处理有独立依据的书桌。书柜、墙架与阅读椅只留一个泛读用途。桌面物件不能无承托变成大型家具。练鼓与大提琴独立判断。
- 对照 [Tiled 对齐与碰撞](https://doc.mapeditor.org/en/stable/manual/editing-tilesets/) 分开检查网格和可见轮廓。地面保留整槽，动态位置按宽深，入口至全部站点四向可达。图像参照 Dashboard 底边及水平取整。4× PNG 的 alpha ≥128 过滤淡影，交叠占两者较小实心面积的比例求和，优先零交叠，达到 8% 换位或跳过。桌面与承托不互斥。按脚点计算前景对交互帧的覆盖，新增位置不能使站点遮挡超过 1/3。阈值为工程经验值，非通用辨认标准。规划的 5% 筛查值与这里的像素口径不同。旧布局不重排。
- 无总量上限。鼓放不下继续尝试大提琴，主动作无目标改为静待。另有 19 件满房连续 20 次行为更新，原有家具和历史保留。存档回放使用已记录位置，旧版本单件日志与新批次可混排。应用崩溃或导出失败的注入点分别检查旧状态完整、下次零请求恢复。
- 证据只引用本轮观察，编号和用途严格校验。语义依赖导演，中文分句仅过滤明确的反例，不能覆盖所有表述。调试曾出现漏选、把愿望当成习惯、猜测新物件 ID，已增强提示及校验。日期序列只在头 100 天提及练琴时，真实压缩保留了早期事实，导演保守地暂缓添置。明确仍持续的年度样本通过。

## 可复现验证

从仓库根目录执行。下列两条 `studio_live` 命令使用配置的真实模型，第一条读取配置 vault 并为它创建隔离副本，样本在内存处理。原库与原始笔记保持只读。复现后请妥善保护隔离目录。

```sh
source .venv/bin/activate
python -m pytest -q tests/ --ignore=tests/test_llm_real.py
node --test tests/world/*.test.mjs
python -m tests.fixtures.vaults.scale_check --notes 1000 --single-file
python -m tests.world.browser_smoke --channel chrome --output "$(mktemp -d)"
tmp=$(mktemp -d)
python -m tests.world.studio_live "$tmp/real"
python -m tests.world.studio_live "$tmp/year" --year
python -m tests.world.studio_review --output doc/screenshots/studio-multi-item \
  --before "$tmp/real/before.json" --replay "$tmp/real/dashboard/data/scene.json"
git archive 583c57f dashboard/assets | tar -x -C "$tmp"
batch=doc/pixel-world/batches/studio-multi-item
python -m scripts.check_sprite_scale --baseline "$tmp" --preview . \
  --contract "$batch/scale-contract.json" --output "$batch"
```

- 离线 Python 141 项、Node 15 项、1,000 篇单文件模式增量及恢复、Chrome 800/1200px 通过。empty、everyday-mixed、incremental 以笔记文本构造观察，seeded-history 加合成年度序列用固定压缩响应验证归档前缀及浓缩引用。
- 最终 DeepSeek `deepseek-v4-flash`，真实 v1 副本加一篇合成习惯笔记，单篇处理一次，导演一次，重试零次。第 1 → 2 修订，书桌和茶桌位置未变。鼓、大提琴、拉伸垫、手冲对应四条明确频率记录，备餐车和洗衣篮来自已有日常观察。未添加愿望、朋友或已停止的活动。剧本先写作再喝茶。删隔离导出后原样恢复，导演零调用。
- 同模型合成 365 条观察，前 100 条明确持续练大提琴，随后为天气样本。真实压缩一次，导演一次，无重试。浓缩后只添大提琴，跑步未误配徒步包。调试阶段另有一次旧副本导演重试成功，一次年度样本重试仍失败，已在上文记录问题。模型文案、选择与顺序可能变化。

## 画面与复核

[全部视口](../../../screenshots/studio-multi-item/)使用正常 Dashboard 和样例外围数据。真实说明及气泡逐字符遮盖。独立复核通过。桌面、390px DPR 1 与 DPR 2 可看到通路和居民站在书桌前。床头桌移至南墙的测试只涉及新选址。既有物件的[比例合同](scale-contract.json)以原 ID 为基准，逐件比对[哈希和尺寸](pixel-world-preflight.txt)，[比例图](pixel-world-scale.png)含居民。37 件通过尺寸比对。原素材 ID、占地、挂点、互动和来源沿用[清单](../../../../dashboard/assets/assets_manifest.json)及[素材说明](../../../../dashboard/assets/README.md)。

窄屏 DPR 1 计时器偏小，鼓架细线合并。手冲组合相对茶桌偏大，手记与书桌自带书本较像。居民仍使用通用站立交互帧，移动过程可短暂遮挡。本轮验收用于放置逻辑，逐件美术审查留至下一批。

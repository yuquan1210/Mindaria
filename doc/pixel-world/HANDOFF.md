# 工作室开发交接 · 首发检查完成，待发布决定

**2026-12-22 · 尚未发布。** [七阶段路线图](PLAN.md#roadmap)第 1–3 阶段已完成。多件放置见 [PR #25](batches/studio-multi-item/README.md)，原有 37 件见[六批验收](CATALOG.md#美术复核进度)，四向行走和交互朝向见 [PR #32](resident/README.md)（合并提交 5320b37）。

## 当前停点

**品牌与体验方向（2026-12-22）。** 产品名改为 **Mindaria**，沿用「A little world made of you.」「一个由你构成的小世界。」按[产品愿景](../Mindraft.md#1-产品愿景)把游戏中的期待和探索融入日常回顾。[PR #42](https://github.com/yuquan1210/mindraft/pull/42) 已在同一分支同步 Dashboard、[启动字标](../screenshots/mindaria-vision/welcome.png)和命令行。字标沿用原设计，仅替换第五个字母。下方验收记录沿用当时的名称。

4A [轻量盘点](COVERAGE.md)已完成。用户已确认简化方法，已批准[新增 15 件](COVERAGE.md#已批准清单)。PR #34 已合并（25000de）。[运动批五件](batches/studio-sports/README.md)通过用户验收（PR #35，视觉版 68f03c9），累计 42 件。原有 33 张选址轮廓及新增两张均保留。

1. PR #35 已合并（88fe88b）。PR #36（视觉版 5ebbb85）新增[电视矮柜和主机游戏柜](batches/studio-entertainment/README.md)，两件已通过用户验收，累计 44 件。[C 批宠物](batches/studio-pets/README.md)已验收（PR #37），累计 46 件。以缩小版 5051119 为准。PR #37 已合并（3c63e89）。[D–F 剩余六件](batches/studio-finale/README.md)在 codex/studio-finale（PR #38）统一复验。用户已确认取消学习台和瑜伽套装，分别复用书桌和拉伸垫。用户已验收视觉版 f3fb8d4，采用去掉叉子的居中沙拉碗。第 4 阶段完成，累计 52 件。
2. [十二组实测](batches/studio-entertainment/replay.md)已补测 S2 的追剧、电影与追剧并存、短视频变体。[D–F 回放](batches/studio-finale/replay.md)已复测 S9、S12，第二轮 S9 自动重试成功。见 [C 批回放](batches/studio-pets/replay.md)。
3. **第 5 阶段已通过用户验收（PR #40）。** 用户于 2026-12-19 确认 [Mindoria 整体设计](../dashboard/studio-dashboard/SUN.md)，随后确认[首发范围和启动策略](../dashboard/studio-dashboard/IMPLEMENTATION.md)。沿用 `codex/studio-dashboard`，保留定稿 `158bb29` 与交接 `5a5a7b8`，基线 main 为 `5a1b543`（PR #39）。已完成[工作流第 7、8 步](../dashboard/WORKFLOW.md)的工程实现、独立复核、整改和复验。
4. **[首发评审](../first-release/REVIEW.md)完成（[PR #41](https://github.com/yuquan1210/mindraft/pull/41)）。发布由用户决定。** 见[第 5 阶段对照与验证](../dashboard/studio-dashboard/VERIFICATION.md)。翻页与返回采用图标，撤下手动暂停，环境异常空闲时平均每 20 秒尝试一次。用户确认四种电路异常，启动页问号采用 C「牵动背景」。第 5 阶段保留了室内画面、行为、场景生成、存档及后端业务。

**首发后的下一步。** 先收集实际回访中的例子，按[产品体验计划](PLAN.md#post-release)验证「从一句判断找到依据」，再做关键词重访与续读。接下来让用户从物件了解来历、回到笔记，然后依次进入第 6、7 阶段。长期变化的识别待跨周样本验证后排期。这些功能尚未实施。

## 历史记录

以下记录保留各批次当时的剩余任务。当前进度以上方停点为准。2026-12-15 [美术 06](batches/studio-art-06/README.md)通过验收，[PR #31](https://github.com/yuquan1210/mindraft/pull/31)，视觉版本 c959a15。

## 美术 05 交接记录

2026-12-15 用户验收[美术 05](batches/studio-art-05/README.md)七件，[PR #30](https://github.com/yuquan1210/mindraft/pull/30)，视觉版本 feaf450。保留 26 张选址轮廓。累计 30/37，剩书柜、花架、育苗盘、清洁篮、徒步套装、拉伸垫和冥想垫。

## 美术 04 交接记录

2026-12-15 用户验收[美术 04](batches/studio-art-04/README.md)，[PR #29](https://github.com/yuquan1210/mindraft/pull/29)，视觉版本 7c63c4f。五件乐器通过，唱机复验通过且不重复计数。累计 23/37，剩余 14 件地面物。

1. 确认 PR #29 合并并同步 main 后按[目录](CATALOG.md)选下一批。先读[美术 04 复盘](WORKFLOW.md#studio-art-04-checks)。用固定家具和居民校准整组，简化细节时保留内部比例。
2. 保留 19 张选址轮廓及已验收美术。竖琴顶贴墙线，窄屏竖琴弦较淡，鼓架较密，交互时居民遮住部分琴身与底鼓。暂缓调整站点、自动搬动、专属动画和多房间。

## 已验收的放置阶段

1. [x] 先写空房一轮两件失败测试，覆盖分批、九候选、无新增与单件。
2. [x] 扩展导演、Skill、schema、条件候选与临时观察编号。
3. [x] 在临时场景按用途去重，重算位置、站点和遮挡，解析最终动作。
4. [x] 保留 v1/v2 初始场景和旧单件日志，验证整批提交、缓存、导出失败恢复。
5. [x] 完成离线、真实副本、年度序列、浏览器及独立复核。已验收，按[目录](CATALOG.md)逐件复核美术。

本阶段只调整新物件选址。见[床头灯遮挡书桌](../screenshots/studio-planning/desk-overlap.png)和[可接受的 18 件密度](../screenshots/studio-planning/items-18-desktop.png)。5% 像素交集只用于发现风险。涉及位置变更时按[批次工作流](WORKFLOW.md)复核房间和遮挡，安排独立复核。后续单独复核并修正已有美术。暂缓新素材、自动搬动旧物、收纳轮换、专属动画和多房间。

## 验收清单

| 场景 | 通过标准 |
| --- | --- |
| 一次导入与日常 | 一篇明确记录多个持续习惯能添多件。百篇重复单一习惯只有一个代表。愿望、他人经历、已停止或一次性活动不触发新增。相同证据和候选顺序合批与分批覆盖相同用途。 |
| 缺项和拥挤 | 缺素材不臆造替代。不足 10 件也拒绝非法位置，18 件后仍能接受合法位置。鼓放不下仍可尝试有独立依据的大提琴。全满后连续 20 次行为更新无丢失。 |
| 稳定性 | 插入失败不留半批。导出失败可从已保存状态重建。无变化零导演请求，坏状态保留。空记忆、关闭世界、干跑、只开 Dashboard、单篇刷新语义不变。 |
| 记忆 | 用 `empty`、`everyday-mixed`、`incremental`、`seeded-history` 和合成年度序列。检查导入前段的长期习惯经过压缩仍能识别，旧归档完整。 |
| 真实验证 | 在 `~/Developer/notes-vault` 的隔离副本回放旧状态。用 1–3 篇针对性样本触发真实导演，至少一次验证多件结果。记录 provider、模型、样本、重试和证据匹配。原始笔记只读，禁止在真实库执行重建或重置。 |
| Dashboard | 桌面、390px DPR 1 和 DPR 2 验证行走、交互、遮挡及降级。新截图用正常完整视口，按项目规则逐字脱敏，存入 `doc/screenshots/studio-multi-item/` 并嵌入 PR。 |

在项目根目录使用已安装依赖的 Python 环境。以下命令依次覆盖快速回归、离线全量和浏览器检查。

```sh
.venv/bin/python -m pytest -q tests/test_world_contract.py tests/test_scene.py
node --test tests/world/*.test.mjs
.venv/bin/python -m pytest -q tests/ --ignore=tests/test_llm_real.py
.venv/bin/python -m tests.world.browser_smoke --channel chrome --output "$(mktemp -d)"
```

隔离运行步骤见[合成 vault 说明](../../tests/fixtures/vaults/README.md)。涉及增量处理或 Dashboard 数据生成时运行 `.venv/bin/python -m tests.fixtures.vaults.scale_check --notes 1000 --single-file`，涉及全量扫描或长期归档时再运行 5,000 篇。浏览器 smoke 之外还需复核上述窄屏和交互场景。

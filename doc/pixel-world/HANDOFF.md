# 工作室开发交接 · 现有 37 件美术复核

2026-12-13 [PR #25](https://github.com/yuquan1210/mindraft/pull/25) 已验收合并。main 与 origin/main 已同步至 5d2a0a1。[放置阶段证据](batches/studio-multi-item/README.md) · [ADR-021](../mindraft-log.md#adr-021)

## 当前停点

主工作区 ~/Developer/mindraft，分支 `codex/studio-art-review-01`。[美术 01](batches/studio-art-01/README.md) 七件完成测量、Chrome 实拍、真实旧存档回放、密集布置回归及两人独立复核，用户复核 2b2910e 后，已按要求将手冲缩至茶桌同宽并补强手冲、脚凳、手记边线。用户认可 6e673ad 的三件，要求继续调整计时器和茶桌。两件已重导、重新截图并独立复核通过，待用户视觉复验。五张显示图调整，书桌、阅读椅保持原样，目录仍为 37 件。脚凳正面交互遮挡见批次记录。旧版 PNG 在 dashboard/assets/placement/ 供选址使用，勿用新图覆盖。

1. 续接时检查 git 状态、[预检哈希](batches/studio-art-01/pixel-world-preflight.txt)和用户验收意见。可按批次命令重开两个本地预览。
2. 按[工作流](WORKFLOW.md)仅重开有反馈的物件。用户通过后更新验收日期、目录、日志，推送并开草稿 PR，附真实及合成验证和完整截图。
3. 合并后快进 main。按[目录](CATALOG.md)继续其余 30 件。暂缓新增、搬动旧物、调整站点、专属动画和多房间。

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

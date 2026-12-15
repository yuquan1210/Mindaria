# 工作室开发交接 · 现有 37 件美术复核

2026-12-13 [PR #25](https://github.com/yuquan1210/mindraft/pull/25) 已验收合并。main 与 origin/main 已同步至 5d2a0a1。[放置阶段证据](batches/studio-multi-item/README.md) · [ADR-021](../mindraft-log.md#adr-021)

## 当前停点

2026-12-15 用户验收[美术 06](batches/studio-art-06/README.md)七件，[PR #31](https://github.com/yuquan1210/mindraft/pull/31)，视觉版本 c959a15。六批 37/37 全部完成，保留 33 张选址轮廓。这是原有目录的验收结果，首发仍需扩充多个类别。

下一步按[首发计划第 3–5 步](PLAN.md#交付次序与验收)推进居民基础朝向、跨类别物件扩充和 Dashboard 全站 UI 设计复核。可同步启动[覆盖盘点](COVERAGE.md)。方法已确认，尚未执行。先交付覆盖矩阵、缺口、候选排序、批次和规模估计，用户确认首发清单和目标后再制作。四向方案待确认，尚未开始实现。整屋整理和专属交互动画留到首发后。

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

# 工作室开发交接 · 多件添置与放置校验

**2026-12-13，用户已确认方案，功能尚未实现。** 直接从下方第 1 步开始。决定见 [ADR-021](../mindraft-log.md#adr-021)，产品行为见[首发计划](PLAN.md)，验收范围见[产品方案 §9](../Mindraft.md#studio-release)。本页跟踪工程进度，后续会话请随工作更新。

| 当前检查点 | 记录 |
| --- | --- |
| 分支 | `codex/studio-multi-item` 是本次规划文档分支。先查 `git status -sb`、`git log -3 --oneline` 和 `git worktree list`，保留已有改动。实现阶段使用 `codex/studio-multi-item-implementation` 和独立 PR。若已有实现分支则继续使用。若规划 PR 已合并，从最新 `main` 创建实现分支，否则按项目规则以规划分支为基线并注明依赖。 |
| 已完成 | 37 个 ID 的[用途盘点](CATALOG.md)、[容量与冲突实验](CAPACITY.md)、[合成 Dashboard 对照图](../screenshots/studio-planning/)。实验只跑了现有解析器。 |
| 尚未完成 | 多件响应、逐件试放、批量日志、真实导演与旧存档升级验收。37 件的逐件美术复核也尚未完成。 |
| 第一个任务 | 在 `tests/test_scene.py` 中用固定响应，把“一次分析有两项明确习惯”写成失败测试。空房一次添书桌和茶桌，一个导演请求、一次修订。重跑零请求，删除隔离导出后重建得到同一房间。 |

## 当前分支交付顺序

1. [ ] **先覆盖旧行为和多件用例。** 看 `test_empty_studio_furnishes_one_item_at_a_time`、`test_legacy_history_replays_before_and_after_new_additions` 和中断恢复测试。保留无新增、单件新增、v1 带家具起步、v2 空房起步的回归覆盖。再用[九个候选的用例](CAPACITY.md)验证同槽竞争、先桌后挂件和逐件重算。
2. [ ] **扩展导演契约。** 对照 [scripts/schemas.py](../../scripts/schemas.py) 的 `scene_director_schema`、[角色提示](../../scripts/prompts.py) 和 [Skill](../../skills/scene_director.yml)。一次逻辑调用返回有序候选、用途、临时观察编号和行为。候选引用素材，代码分配坐标、槽位和站点。现行空房的 `candidate_props` 排除了所有桌面物件，需让导演知道可以随承托家具解锁的条件候选。保留 BaseLLM、schema 校验和一次重试。
3. [ ] **在临时场景逐件处理。** 在 [scripts/scene.py](../../scripts/scene.py) 跟踪 `generate_scene` → `_scene_catalog` → `_resolve_addition` → `_with_added_prop`。已有用途优先复用，同款和同义替代去重，不能只按交互名分组。逐件校验真实占地、承托、路径和遮挡，再重算候选。显式 `slot_id` 不能绕过新请求校验。缺空间只跳过该项，非法响应走重试。最终剧本不得引用跳过的物件。保持已有家具原位。
4. [ ] **保证历史可恢复。** 现有 `_load_state` 从导演 schema 派生单件日志结构，改响应前先保护旧日志读取。记录最终采纳的有序放置结果，按记录回放，不能用新算法重新选址。整批最多一个新修订，在进程锁内用 `safe_write_json` 保存权威状态，再导出。检查导演规则版本、提示变化、缓存命中、输出未变和导出失败恢复。保持 Dashboard 场景契约兼容，验证 [浏览器编译器](../../dashboard/world/scene.mjs) 和 [渲染器](../../dashboard/renderers/pixel_world_renderer.mjs)。
5. [ ] **完成验收再交付。** 按下表和 [AGENTS.md](../../AGENTS.md) 完成验证，补实现日志、README、当前状态和本页。提交、推送并开 draft PR 指向 `main`。在此记录最新提交、PR、验证结果、证据路径、已知限制和下一步。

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

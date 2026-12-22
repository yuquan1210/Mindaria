# Mindaria — Vibe Coding 实操指南

> 面向首次使用 AI Agent 协作编码的开发者。
> 目标：用最少的指令，让 Agent 高效实现 Mindaria 产品。

---

## 核心原则

```
你是指挥官，Agent 是执行者。

你的职责：提供上下文、审查产出、做决策
Agent 的职责：写代码、解决技术细节、输出可运行的结果

不要自己写代码 → 描述你要什么
不要过度解释 → 给文档让 Agent 自己读
不要一次给太多 → 一个阶段一个阶段来
```

---

## 第一步：项目初始化

### 1.1 获取 Mindaria 仓库

已有本地副本可直接打开原目录。首次获取代码时，以下命令会把项目放在 `~/Developer/GitHub/mindaria`。

```
mkdir -p ~/Developer/GitHub
cd ~/Developer/GitHub
git clone https://github.com/yuquan1210/mindaria.git
cd mindaria
```

### 1.2 配置 MCP Server（关键）

MCP (Model Context Protocol) Server 让 Agent 拥有超出聊天窗口的能力——读写文件、执行命令、访问外部服务。

**VS Code 中配置 MCP Server**：

在项目根目录创建 `.vscode/mcp.json`：

```json
{
  "servers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@anthropic-ai/mcp-filesystem@latest",
        "/Users/你的用户名/Developer/GitHub/mindaria",
        "/Users/你的用户名/Developer/GitHub/notes-vault"
      ]
    }
  }
}
```

**为什么需要 filesystem MCP？**
Mindaria 是双 Repo 架构——代码在 `mindaria/`，笔记在 `notes-vault/`。Agent 需要同时读写两个目录。MCP filesystem server 授予 Agent 对这两个路径的文件操作权限。

**后续阶段可能追加的 MCP Server**：

| 阶段 | MCP Server | 用途 |
|------|-----------|------|
| Phase 0 | filesystem | 读写双 Repo |
| Phase 2 | browser | 预览 Dashboard |
| Phase 5（MVP 后） | fetch | 抓取笔记中的 URL 生成摘要 |
| Phase 4A–4C | browser + 现有文件/LLM 接口 | 离线渲染 → 记忆驱动行为 → 有限进化；最小素材随仓库提供（见 ADR-019） |

> 提示：VS Code Copilot Chat 自带文件读写和终端执行能力，很多场景不需要额外 MCP。MCP 主要用于 Agent 需要访问**当前 workspace 之外**的资源时。

---

## 第二步：喂给 Agent 的初始上下文

### 2.1 项目级指令文件（最重要）

在 Mindaria 仓库根目录查看 `AGENTS.md`，这是 Agent **每次对话都会自动读取**的上下文。`AGENTS.md` 是通用约定，Kimi Code / Claude Code / Cursor 等主流 Agent 均会自动读取：

```markdown
# Mindaria 项目指令

## 项目概述
Mindaria 让写下的日常长成一个像素小世界。用户在 Obsidian 中照常写笔记，
分析后回到小屋，观察习惯留下的痕迹，顺着笔记间的联系重新发现旧事。
产品定位见 `doc/Mindraft.md` §1。

## 关键文档
实现任何功能前，按以下顺序读取文档：

1. **必读入口**：`AGENTS.md`（项目根目录，Agent 会自动读取：核心约束、目录结构、常用命令、硬约束）
2. **阶段目标**：`doc/Mindraft.md` §9 对应 Phase（产品设计、验收标准）
3. **实现状态**：`doc/mindraft-log.md`（当前进度、ADR、待解决问题）

需要具体代码或数据结构时，直接阅读 `scripts/` 下的实际源码，以 `scripts/schemas.py`、`scripts/process_notes.py` 为准，不要依赖文档中的示例代码。

## 核心约束
- Python 3.11+，无 web 框架，前端原生 HTML/JS
- raw_notes/ 绝对不修改
- memory.json 必须用 safe_write_json() 原子写入
- LLM 返回必须用 jsonschema 校验
- 所有 Role Prompt 定义在 prompts.py，不要硬编码在业务代码中

## 当前阶段
先读仓库根目录 AGENTS.md 的「当前状态」及其指向的路线图和交接，再按任务选择专项工作流。
```

### 2.2 把计划文档放进仓库

```
mindaria/
├── AGENTS.md                        ← AI Agent 入口（自动读取：项目定位、硬约束、工作方式）
├── doc/
│   ├── Mindraft.md                  ← 产品方案（按阶段读 §9）
│   ├── mindraft-log.md              ← 实现状态与 ADR
│   └── Mindraft-Vibe-Coding-Guide.md ← 人机协作流程（本文档）
└── (Agent 将在这里生成代码)
```

**为什么放在仓库里而不是贴到聊天窗口？**
- 文档太长，贴进去会占满上下文窗口
- Agent 可以按需读取特定章节，而不是一次性加载全部
- 指令文件让 Agent 知道去哪里找文档

### 2.3 用分支和 PR 交付每个阶段

阶段开始时，Agent 根据目标分支和依赖选择基线并在对应分支实现。独立验收的子阶段也使用独立分支和 PR。阶段通过验证后，Agent 提交并推送改动，创建 PR 并提供验证结果、可复现的审查截图和 PR 链接。截图存于 `doc/screenshots/<阶段>/`，PR 正文标注各图展示的场景。完整要求见 [AGENTS.md](../AGENTS.md#阶段分支与-pr)。

---

## 第三步：Phase 0 的完整 Prompt 示例

### Phase 0 前的准备清单

你自己需要先完成以下事情，再让 AI 开始实现：

- [ ] 确认 Python 版本 >= 3.11（`python --version` 或 `python3 --version`）
- [ ] 进入 Mindaria 项目目录
- [ ] 创建并激活虚拟环境（`python -m venv .venv`，然后 `source .venv/bin/activate`）
- [ ] 确认虚拟环境已激活（命令行前缀应显示 `(.venv)`）
- [ ] 获取至少一个 LLM API Key（Phase 0 默认用 Kimi，需要 `KIMI_API_KEY`）
- [ ] 创建 `notes-vault` 目录，包含 `raw_notes/` 和 `analysis/` 子目录
- [ ] 将 `KIMI_API_KEY` 设为环境变量，或准备 `.env` 文件

### Phase 0 的范围边界

Phase 0 只做基础设施和骨架，**不要**让 AI 提前做以下事情：

- 不要实现 `process_notes.py`、`analyze.py`、`serve.py`
- 不要创建 `dashboard/` 目录和前端文件
- 不要创建 `skills/` 目录和 skill YAML 文件
- `run.py` 只解析 `--dry-run`，加载配置，初始化日志，获取进程锁
- `--dry-run` 模式下不执行任何实际业务逻辑，不写入 `memory.json`、`ai_notes/` 等状态文件

### 启动 Prompt（复制粘贴即可）

```
先读取根目录 AGENTS.md 恢复项目上下文（Agent 通常会自动读取）。
再读取 doc/mindraft-log.md 确认当前状态。
然后读取 doc/Mindraft.md 的 §9 "Phase 0 — 基础骨架" 了解本阶段目标和验收标准。
具体代码结构直接阅读 scripts/ 下的实际源码，数据结构与流程以 scripts/schemas.py、scripts/process_notes.py 为准。

请实现 Phase 0 — 基础骨架。严格遵守以下边界：
1. 只实现 Phase 0 明确列出的文件，不要提前创建 Phase 1/2/3 的模块（如 process_notes.py、analyze.py、serve.py、dashboard/、skills/）。
2. run.py 只需支持 --dry-run 参数：加载 config.yml、初始化日志、获取进程锁。在 dry-run 模式下不执行笔记处理、分析、dashboard 生成等实际业务逻辑，不修改 raw_notes/，不创建 ai_notes/，不写入 memory.json 等状态文件。日志初始化是允许的。
3. config.yml 中的 api_keys 使用环境变量占位符，不要写真实 key。
4. 创建一个临时测试脚本（可放在 tests/ 下或直接临时运行），验证 LLM 调用能返回正常响应。这个脚本不要作为项目正式入口。

按顺序实现并创建以下文件：
1. 目录结构（mindaria/ 和 notes-vault/ 的骨架）
2. mindaria/requirements.txt（包含 openai、pyyaml、jsonschema、filelock）
3. mindaria/config.yml
4. mindaria/scripts/llm/base.py
5. mindaria/scripts/llm/kimi.py（使用 OpenAI 兼容接口）
6. mindaria/scripts/llm/openai.py（占位实现即可）
7. mindaria/scripts/llm/anthropic.py（占位实现即可）
8. mindaria/scripts/llm_factory.py
9. mindaria/scripts/utils.py（load_config, safe_write_json, get_process_lock, token_estimate, setup_logging）
10. mindaria/scripts/schemas.py（PROCESS_NOTE_SCHEMA 和 validate_llm_output）
11. mindaria/scripts/prompts.py（NOTE_PROCESSOR_ROLE, COMPRESSOR_ROLE, ANALYZER_ROLE, PROFILE_ROLE）
12. mindaria/run.py（CLI 骨架，支持 --dry-run，含进程锁）
13. mindaria/.env.example
14. mindaria/.gitignore

安装依赖：生成 requirements.txt 后执行 `pip install -r requirements.txt`，并确保后续所有验证命令都在已激活的虚拟环境中运行。

验收标准：
1. python run.py --dry-run 执行不报错，且 notes-vault/ 下没有新增 ai_notes/、memory.json、scene_state.json、relationships.json 等业务状态文件。
2. 运行临时 LLM 测试脚本能调用 API 并返回正常响应（贴出运行命令和输出片段）。
3. 日志同时输出到控制台和 notes-vault/analysis/process_log.jsonl。
4. 并发执行第二个 python run.py --dry-run 时，应因进程锁超时退出并返回非零状态码。

实现完成后，输出：
- 实现汇总（做了什么、关键决策）
- 测试结果/验收证据（运行了哪些命令、输出是什么）
- 待确认问题（需要我决策的点）
```

### 验收检查清单

AI 输出结果后，你按这个清单审查：

- [ ] `requirements.txt` 已创建，包含 `openai`、`pyyaml`、`jsonschema`、`filelock`
- [ ] 在虚拟环境中执行 `pip install -r requirements.txt` 成功
- [ ] `python run.py --dry-run` 不报错
- [ ] `notes-vault/` 下没有新增 `ai_notes/`、`memory.json` 等业务状态文件
- [ ] `process_log.jsonl` 中有 DRY-RUN 相关日志
- [ ] 临时 LLM 测试脚本运行成功，且没有写死 API key
- [ ] 并发执行第二个实例时被拒绝并返回非零退出码
- [ ] `config.yml` 中 API key 使用环境变量占位符
- [ ] `.gitignore` 已忽略 `.env`、`.venv`、`__pycache__` 等
- [ ] 没有提前创建 Phase 1/2/3 的文件

### 常见翻车点

| 问题 | 对策 |
|------|------|
| AI 提前实现 `process_notes.py` | 明确说"Phase 0 不实现"，发现后要求删除 |
| `config.yml` 写死真实 API key | 要求改为 `${KIMI_API_KEY}`，并创建 `.env.example` |
| 相对导入路径错误 | 检查 `from scripts.llm.base import BaseLLM` 等路径 |
| `notes_vault_path` 中的 `~` 未展开 | 要求用 `Path(...).expanduser()` |
| `run.py` 引入未实现的模块 | 验收时确认没有 `import process_notes` / `import analyze` |
| 并发锁未生效 | 验收时必须手动测试同时启动两个实例 |
| 依赖没安装就运行 | 自己先安装 `openai pyyaml jsonschema filelock` |

### 为什么这个 Prompt 有效？

| 要素 | 说明 |
|------|------|
| **指向文档而非复述** | 让 Agent 自己读源文档，避免信息在传递中失真 |
| **明确范围** | 列出要实现的文件清单，不多不少 |
| **验收标准** | Agent 知道怎样算"完成" |
| **要求输出汇总** | 强制 Agent 在结束时回顾，你可以审查 |

---

## 第四步：后续阶段的 Prompt 模板

每个新阶段开始时，使用这个模板：

```
先读取根目录 AGENTS.md 恢复上下文（必读，Agent 通常会自动读取）。
再读取 doc/mindraft-log.md 确认当前阶段和待解决问题。

开始实现 Phase N — [阶段名]。
读取 doc/Mindraft.md 的 §9 "Phase N" 了解目标和验收标准。
如需具体代码或数据结构，直接阅读 scripts/ 下的实际源码（以 scripts/schemas.py、scripts/process_notes.py 为准）。

[可选：补充的具体指示或变更]

验收标准：[从文档中复制]

实现完成后，输出：
- 实现汇总（做了什么、关键决策、遇到的问题）
- 测试结果/验收证据（运行了哪些命令、是否通过）
- 待确认问题（需要我决策的点）

随实现同步更新 doc/mindraft-log.md，记录当前进展、验证结果和待确认问题。
用户验收和 PR 合并后分别记录实际状态，按 AGENTS.md 核对下一步。
```

---

## 第五步：日常协作模式

### 5.1 审查 → 反馈 → 继续

```
Agent 实现完一个阶段
    ↓
你审查代码 + 阅读汇总
    ↓
├── 没问题 → "确认验收，合并后核对下一步"
├── 有问题 → "这里有问题：[具体描述]，请修复"
└── 有疑问 → 回答 Agent 提出的待确认问题
```

### 5.2 中途修改需求

```
不好的说法：
  "我想改一下笔记处理的逻辑"

好的说法：
  "修改 process_notes.py 中的笔记分组逻辑：
   当同一天有多篇笔记时，无论长短都合并为一批处理。
   更新 doc/mindraft-log.md 的实现日志反映这个变更。"
```

**原则：修改需求时，同步要求更新文档。** 否则文档和代码会逐渐脱节。

### 5.3 Debug 时的沟通

```
不好的说法：
  "报错了"

好的说法：
  "运行 python run.py --dry-run 报错：
   [粘贴完整错误信息]
   请诊断并修复。"
```

### 5.4 上下文丢失后恢复

Agent 的上下文窗口有限。当对话变长或开新会话时：

```
读取 AGENTS.md 和 doc/mindraft-log.md 恢复项目上下文。
我们正在实现 Phase N。上次做到了 [简述]。
请继续。
```

**这就是 mindraft-log.md 存在的意义** —— 它是 Agent 的"记忆文件"。

---

## 第六步：阶段推进检查清单

### 6.1 启动阶段前（你检查）

- [ ] 上一阶段已验收完成
- [ ] `doc/mindraft-log.md` 中的「项目状态」已更新为当前阶段
- [ ] 没有未解决的待确认问题
- [ ] 已准备好该阶段的启动 Prompt（可复制第四步模板）

### 6.2 Agent 输出规范（每个阶段结束后必须包含）

Agent 实现完成后，必须输出以下三部分：

1. **实现汇总**
   - 完成了哪些文件
   - 关键实现决策
   - 与文档有出入的地方及原因

2. **测试结果 / 验收证据**
   - 运行了哪些命令验证
   - 是否通过验收标准
   - 如有失败，失败原因和修复方式

3. **待确认问题**
   - 需要你做决策的点
   - 方案选择的 trade-off
   - 下一步建议

### 6.3 你审查时重点检查

- [ ] 代码结构是否符合 `AGENTS.md` 中的架构约定
- [ ] 是否有多余文件或提前实现的下一阶段功能
- [ ] `raw_notes/` 是否未被修改
- [ ] `memory.json` 是否使用 `safe_write_json()` 写入
- [ ] LLM 返回是否经过 `jsonschema` 校验
- [ ] Role Prompt 是否放在 `prompts.py` 而非硬编码
- [ ] 验收标准是否真的通过了（要求 Agent 提供运行证据）

### 6.4 阶段交接流程

```
Agent 随实现更新日志和交接，提交实现汇总、测试结果与待确认问题
    ↓
你审查代码和汇总
    ↓
├── 没问题 → 记录验收结果 → 确认 PR 合并后同步 main，核对下一步
├── 有小问题 → 指出具体问题，Agent 修复后重新审查
└── 有大问题/需求变更 → 要求 Agent 回退或重新设计，更新文档
```

阶段变更时按 [AGENTS.md](../AGENTS.md#当前状态) 在同一 PR 同步进度，区分分支提案、用户验收与已合并结果。工作室第 5 阶段按 [Dashboard 设计工作流](dashboard/WORKFLOW.md)先探索产品需求和创意方向，用户选向后制作原型，确认原型及范围后再实施和复验。

---

## Prompt 技巧速查

| 场景 | Prompt 写法 |
|------|------------|
| 让 Agent 恢复上下文 | `先读取 AGENTS.md 和 doc/mindraft-log.md` |
| 让 Agent 读阶段目标 | `读取 doc/Mindraft.md §9 "Phase N — ..."` |
| 让 Agent 查技术细节 | `直接阅读 scripts/ 下实际源码（数据结构以 scripts/schemas.py、scripts/process_notes.py 为准）` |
| 限制实现范围 | `只实现 X 和 Y，不要提前做 Z` |
| 要求解释决策 | `实现完成后，解释为什么选择了这个方案` |
| 拒绝过度设计 | `用最简单的方式实现，不要添加我没要求的功能` |
| 要求测试 | `写完代码后运行一次验证，确认不报错` |
| 要求输出三部分 | `实现完成后输出：实现汇总、测试结果、待确认问题` |
| 批量修改 | `同时修改 A.py 和 B.py 中的 [X]` |
| 回退错误修改 | `撤销上一次对 X.py 的修改，恢复到之前的版本` |
| 更新日志 | `将这次实现更新到 doc/mindraft-log.md` |
| 文档同步 | `如实现与文档描述有出入，说明原因并记录到 doc/mindraft-log.md` |

---

## 常见陷阱与对策

### ❌ 一次给太多

```
不要：
  "实现 Phase 0 到 Phase 3 的所有功能"

要：
  "实现 Phase 0"
  → 审查确认 →
  "实现 Phase 1"
```

Agent 一次做太多，质量会下降，错误会累积。

### ❌ 不审查就继续

每个阶段结束后必须审查，详见"第六步：阶段推进检查清单"。

核心检查项：
- 代码结构是否符合 `AGENTS.md` 中的架构约定？
- 是否有多余的文件或提前实现的下一阶段功能？
- 验收标准是否真的通过了？要求 Agent 提供运行证据。
- `mindraft-log.md` 是否已更新？

### ❌ 让 Agent 读太多文档

文档只是入口，不是最终规范，不要每次让 Agent 全读所有文档。

正确做法：
- 启动阶段时：让 Agent 先读根目录 `AGENTS.md`（通常会自动读取）+ `doc/mindraft-log.md`
- 需要具体代码时再指引：直接阅读 `scripts/` 下的实际源码（数据结构以 `scripts/schemas.py`、`scripts/process_notes.py` 为准）

### ❌ 文档和代码脱节

如果你在对话中临时改了需求但没更新文档，下次 Agent 读文档时会用旧的信息。

**规则：**
- Agent 每次实现变更时同步更新 `doc/mindraft-log.md`。
- 如果实现与文档描述有出入，让 Agent 说明原因并记录到 `doc/mindraft-log.md`。
- 如果产品方案或核心约束需要变更，同步更新 `doc/Mindraft.md` 和根目录 `AGENTS.md`。

### ❌ API Key 泄露

```
不要：在 config.yml 中写真实 API key
要：  使用环境变量 ${KIMI_API_KEY}，在 .env 文件中配置

提醒 Agent：
  "config.yml 中的 API key 使用环境变量占位符，
   创建 .env.example 说明需要哪些环境变量，
   .env 加入 .gitignore"
```

---

## 完整工作流总结

```
┌─ 准备阶段 ──────────────────────────────────┐
│                                              │
│  1. 获取 Mindaria 仓库                        │
│  2. 放入三份文档到 doc/                       │
│     · Mindraft.md（产品方案）                  │
│     · mindraft-log.md（实现日志）              │
│     · Mindraft-Vibe-Coding-Guide.md（协作指南） │
│  3. 在根目录创建 AGENTS.md                    │
│     （通用约定，Kimi Code / Claude Code /      │
│      Cursor 等 Agent 均自动读取）              │
│  4. 配置 MCP Server（如需要）                 │
│                                              │
└──────────────────────────────────────────────┘
            │
            ▼
┌─ Phase N 循环 ──────────────────────────────┐
│                                              │
│  5. 发送阶段启动 Prompt                       │
│     → Agent 读 AGENTS.md（自动读取）           │
│     → Agent 读 mindraft-log.md               │
│     → Agent 读 Mindraft.md §9 阶段目标       │
│     → 按需读 scripts/ 下实际源码              │
│     → 实现并更新日志 → 输出汇总、测试及问题    │
│                                              │
│  6. 你审查代码 + 回答问题                      │
│     → 确认 / 修改 / 追问                      │
│                                              │
│  7. Agent 记录验收和 PR 进展                 │
│                                              │
│  8. 合并后同步 main，核对下一步                    │
│                                              │
└──────────────────────────────────────────────┘
            │
            ▼
         产品完成
```

---

*指南版本：v1.2 | 最后更新：2026-12-18*
*配套文档：[Mindraft.md](Mindraft.md) · [mindraft-log.md](mindraft-log.md) · [../AGENTS.md](../AGENTS.md)*

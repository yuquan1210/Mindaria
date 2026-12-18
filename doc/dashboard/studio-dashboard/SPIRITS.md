# 草地上的异常 · AI 精灵选向

## 第二轮 · 草地上的小机器

2026-12-19 · 基于 18a3c24。用户选定气质为 **80% 温馨自然，15% 神秘，5% 令人怀疑这个世界的真实性**。比例描述观感。以日常眨眼为主，偶尔小幅浮起或回应。只有少数时刻，背景或界面才显出模拟痕迹。参考原始小芽的双叶与圆脸，简化成 20×20 像素，用眼屏、接点或镜头表达机械感。默认预览暂用芽点，未确定最终形象，未重新加入植物字标。

[四版日常](../../screenshots/studio-dashboard/garden.png) · [唤醒后](../../screenshots/studio-dashboard/garden-awake.png) · [像素帧](spirits/bots.mjs)

| 精灵 | 第一次点击启动画面里的精灵 | 桌面与手机 |
| --- | --- | --- |
| 芽点 | 叶子竖成天线，左边树皮下露出一枚芯片 | [桌面](../../screenshots/studio-dashboard/garden-tree-1400.png) · [手机](../../screenshots/studio-dashboard/garden-tree-390.png) |
| 掌心 | 仙人掌的电量升高，栅栏沿横梁传递电流 | [桌面](../../screenshots/studio-dashboard/garden-fence-1400.png) · [手机](../../screenshots/studio-dashboard/garden-fence-390.png) |
| 向阳 | 镜头对焦，标题边缘出现虚构的 world.seed(0x18) | [桌面](../../screenshots/studio-dashboard/garden-title-1400.png) · [手机](../../screenshots/studio-dashboard/garden-title-390.png) |
| 伞频 | 伞帽升起，按钮下探出金色接点，仍可点击 | [桌面](../../screenshots/studio-dashboard/garden-button-1400.png) · [手机](../../screenshots/studio-dashboard/garden-button-390.png) |

启动页连续点击轮换这四种回应与[云层错位](../../screenshots/studio-dashboard/garden-cloud-1400.png)。手机小屋页只轮换标题和按钮，避免被房间遮挡。普通回应约 1.55 秒，试播入口延长至 3.6 秒。首次自发动作在 10–18 秒后，之后每隔 18–38 秒随机选择浮动、精灵动作、环境回应。页面隐藏或弹窗打开时不启动。暂停或减少动态效果时，点击在静帧间切换。仅针对隔离预览，所有代码字样都是装饰，不显示真实数据。

用 preview.py 启动后运行同目录的 garden_check.py、spirit_check.py 和 sun_check.py。Chrome 159，DPR 1，顶部，1400×870、390×844，检查四种形象、五种静态效果、进屋阅读和返回。夜间顺序点击与复原，模拟时钟验证无人点击时的自发回应。未做真实库和生产改动。

## 第一轮 · 自然精灵

2026-12-18，基于 8450ad2。用户希望保留草地的温馨，靠偶尔露出的模拟痕迹带出不确定性。去掉对话和字标上的植物。四版共享小屋、原始字标、合成笔记和观察内容，当时以逆露作为无参数预览样本，未定稿。

[概念合照](spirits/meadow.png) · [像素精灵正常帧与异常帧](../../screenshots/studio-dashboard/spirits.png) · [去掉植物的字标](../../screenshots/studio-dashboard/logos.png)

| 形象 | 它为什么在这里 | 一瞬间的异常 | 预览 |
| --- | --- | --- | --- |
| 缝光 | 夜蛾沿着散落的片段修补记忆 | 右翅眼斑越过翅缘，两边对不上 | [启动](../../screenshots/studio-dashboard/spirit-moth-1500.png) · [对话](../../screenshots/studio-dashboard/spirit-moth-390.png) |
| 逆露 | 水滴保存昨天的黄昏，白天也不消失 | 倒影的太阳升到水面，水线横向错位 | [启动](../../screenshots/studio-dashboard/spirit-dew-1500.png) · [对话](../../screenshots/studio-dashboard/spirit-dew-390.png) |
| 迟羽 | 乌鸦像是比人早读了一行笔记 | 尾羽在原地多留一拍，金环缺了一段 | [启动](../../screenshots/studio-dashboard/spirit-crow-1500.png) · [对话](../../screenshots/studio-dashboard/spirit-crow-390.png) |
| 重影 | 白狐记得你走过的路，也记得没选的那条 | 耳朵和尾巴短暂分成两份 | [启动](../../screenshots/studio-dashboard/spirit-fox-1500.png) · [对话](../../screenshots/studio-dashboard/spirit-fox-390.png) |

这些故事只表达性格，不赋予模型预测、补写记忆等能力。合照为内置 image_gen 的美术探索，提示词见 [原始提示](spirits/prompt.txt)。实际界面由 [44×44 手绘像素帧](spirits/art.mjs)独立渲染。未改变原房间像素、脚本、角色和存档。

首次异常等待 10.5–15.5 秒，之后随机间隔 26–55 秒，每次 360 毫秒。约三分之一的自然异常带动远处一片云，点击精灵可以主动查看。仅改变精灵和局部天空，避开文字、按钮和房间。弹窗打开或页面隐藏时不启动新异常。减少动态效果或暂停时停用自动异常，点击切换两种静帧。频率、角色和是否让云响应均待用户试用。

在仓库根目录运行上级设计记录中的 preview.py，再分别运行同目录的 spirit_check.py、sun_check.py、logo_check.py。使用合成场景、Chrome 159、DPR 1、页面顶部，精灵页桌面 1500×960、手机 390×844。检查四版日间切换静帧、进屋与返回，以及夜间手动触发云层错位后复原。未做真实库、长时频率或生产回归。

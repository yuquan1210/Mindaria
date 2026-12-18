# 草地上的异常 · AI 精灵选向

2026-12-18，基于 8450ad2。用户希望保留草地的温馨，靠偶尔露出的模拟痕迹带出不确定性。去掉对话和字标上的植物。四版共享小屋、原始字标、合成笔记和观察内容，暂以逆露作为无参数预览样本，未定稿。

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

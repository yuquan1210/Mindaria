# Mindoria

*A little world made of you.*

一个由你构成的小世界。

2026-12-19 · 用户已确认整体设计，隔离原型定稿于 `158bb29`。采用 D 的生活游戏方向、原版双叶芽点、A「余晖」字标和观察室 C「像素显影」。启动页让人走进自己的小世界，小屋用一条观察邀请用户回看自己的文字。下一步见[实施交接](IMPLEMENTATION.md)。

已选 [A 芽点](SPIRITS.md)，点击只回应自己的动作。加入[连眨、风吹草动和树下落叶](SPIRITS.md)。环境异常独立随机出现，新增[单颗坠星、飞鸟和松树平移](../../screenshots/studio-dashboard/garden-realtime.gif)，从当前画面取像素叠出残影，约半秒后恢复。启动页与小屋均保留自然动作和异常，空闲时平均每 15 秒一次。字标选定微光方案 A「余晖」。24 种环境异常保留原景配色，去掉装饰彩边。仅启动页会出现[一瞬的疑问](../../screenshots/studio-dashboard/garden-question.gif)，英文标语末尾的句号闪成问号，0.36 秒后恢复。

## 启动画面

2026-12-19 移除启动欢迎语气泡，双语标语下方只留芽点和「进入小屋」。采用原版芽点，点击随机播放[八种回应](SPIRITS.md)，其中两种[稀有动作](spirits/pip.html?rare)会露出覆盖双叶和机身的电路，或打开对开门展示机械元件。字标保留原版字形、淡金到暖橙的渐变和轮廓微光。点「进入小屋」继续，点左上角品牌可回看。昼夜选择在当前标签页内保留。仍可直接打开小屋，正式版建议首次从首页打开时显示，主动进屋后回访直进小屋，深链直达目标。

[白天](../../screenshots/studio-dashboard/sun-welcome-1440.png) · [夜晚](../../screenshots/studio-dashboard/sun-welcome-night-1440.png) · [手机白天](../../screenshots/studio-dashboard/sun-welcome-390.png) · [手机夜晚](../../screenshots/studio-dashboard/sun-welcome-night-390.png)

## 记忆入口与窗口动效

2026-12-19 · 用户提出「观察室」，想看从笔记里分析出的自己。「自画像」最接近想表达的意思，「成长档案」显得严肃，「时光树」不够直观。保留[上轮对比图](../../screenshots/studio-dashboard/memory-options-day-1280.png)作记录。

本轮在 [四版对比](sun.html?memories) 中统一使用「观察室」，四个图标都能看见小屋里的自己。点图标预览窗口，点「在小屋里看」对比导航。用户选定 **C「像素显影」**。导航、标题和侧写都只显示带人物的屏幕，移除底座。默认进入小屋使用 C，其他方案仅供回看。

| 图标 | 想表达的意思 |
| --- | --- |
| [A 窗里的我](sun.html?memory=window) | 走到窗外，回头看看自己平常的样子。 |
| [B 细看自己](sun.html?memory=lens) | 放大镜里是自己的脸，留意日常小习惯。 |
| [C 像素显影](sun.html?memory=pixel) | 已选。屏幕里的小人由笔记拼成，图标保留 20 × 15 像素的显示屏。 |
| [D 书页之间](sun.html?memory=pages) | 从摊开的书里探出头，直接表达「笔记里的我」。 |

[白天对比](../../screenshots/studio-dashboard/observation-options-day-1280.png) · [夜间对比](../../screenshots/studio-dashboard/observation-options-night-1280.png) · [手机白天](../../screenshots/studio-dashboard/observation-options-day-390.png) · [手机夜晚](../../screenshots/studio-dashboard/observation-options-night-390.png)

小屋导航默认打开[最近的我](../../screenshots/studio-dashboard/final-room-390.png)，标明 AI 侧写与近期笔记的关系，使用试探性口吻，下面可回看近期笔记。列表只供自行对照。另有[五域观察](../../screenshots/studio-dashboard/final-domains-390.png)和[成长时间轴](../../screenshots/studio-dashboard/final-timeline-390.png)，从「上周的记忆」进来直达时间轴。全部内容均为合成演示。正式版沿用已有侧写，缺项时使用现有观察或时间轴，不额外生成结论。

窗口和遮罩同时淡入、淡出，开合均为 200 毫秒，垂直位移 14px。关闭、顶层返回与 Esc 共用退出动作。切页时内容淡入 190 毫秒，外框高度在 260 毫秒内过渡，快速切页从当前高度继续。展开摘录和异步摘要也随内容调整高度。减少动态效果时直接切换。小屋左上只保留品牌和日期，右上保留主题切换。

## 一次回家

第一次打开时，先让人认出自己的小屋。小人在做什么、屏幕下方的精灵说了什么，任意一个都可以成为停留的理由。精灵是对话框图标，不新增房间角色。玩家可以看看就走。再次回来时，熟悉的物件保留原位，观察和记忆随笔记变化。无需签到、积分、任务或连续打卡。

| 白天 | 夜晚 |
| --- | --- |
| ![白天](../../screenshots/studio-dashboard/sun-day-1440.png) | ![夜晚](../../screenshots/studio-dashboard/sun-night-1440.png) |
| [手机白天](../../screenshots/studio-dashboard/sun-day-390.png) | [手机夜晚](../../screenshots/studio-dashboard/sun-night-390.png) |

### 入口与返回

| 当前能力 | 设计与原型路径 | 正式版需覆盖 |
| --- | --- | --- |
| 概览、时间、房间、播放 | 小屋常驻。右上暂停与昼夜只影响播放或界面。关面板后原场景接着走 | 自定义标题、真实更新时间、示例标识、房间说明、禁用和静态降级，保持现有主题偏好 |
| 每日一句、近期笔记 | 精灵对话框轮换 AI 观察、周快照、旧笔记。黄色按钮写明去处 | 近期笔记供自行对照，不作逐句证据。无快照跳过该页。旧笔记从现有列表选择，避免产生模型调用 |
| [观察室](../../screenshots/studio-dashboard/sun-memory-1440.png) | 观察室 → 最近的我、五域观察和标签、成长时间轴。关掉回原对话页。[手机](../../screenshots/studio-dashboard/sun-memory-390.png) | 兼容周快照和压缩节点，保留累计数、归档时间、标签，缺项分别提示 |
| [分类笔记](../../screenshots/studio-dashboard/sun-note-1440.png) | 笔记本 → 领域与子类 → 分析段落 → 展开模拟原文 → 相关段落 → 返回。[手机](../../screenshots/studio-dashboard/sun-note-390.png) | 保留分页、双布局、现有深链、目标块定位、来源和阅读位置。原文内嵌仅示意，正式版依现有可用来源决定，不增加读取接口 |
| 网页摘要 | 首篇笔记 → 模拟网页摘要 → 生成 → 首次失败 → 重试成功 | 现有生成入口是命令行。保留已有摘要和生成文件的阅读路径。原型不发请求，网页内生成需另定范围 |
| [关系图](../../screenshots/studio-dashboard/sun-map-1440.png) | 选节点看摘要 → 阅读 → 返回原选择。[手机](../../screenshots/studio-dashboard/sun-map-390.png) | 三节点仅示意。保留全库画布、缩放、适应画布、图例、定位、孤立节点、关系详情和恢复视野 |
| 全局返回 | 左上返回或 Esc 退一层，右上 × 直回小屋。记住筛选、滚动、选择与触发控件 | 正式版还要同步浏览器历史、刷新和外部直达地址 |

## 视觉和交互约定

- 房间始终为原始 4:3，草地、远山、星空、树和花只画在房间外。晴天蓝绿、夜晚靛紫，主题沿用系统初值，可手动切换。内景不改色，不随主题重放。
- 中文正文优先苹方，16–17px，行高 1.9。对话为 17–23px。像素图标配文字，正文避免仿像素小字。间距以 4px 为基础，组内 8–12px，组间约 20–32px。纸面日间 #fff8e3、夜间 #383249，金黄 #ffda76 标示推荐操作。
- 按钮悬停抬起，按下回落，键盘焦点蓝框，选中项填色。加载使用状态文字，失败保留阅读与重试。面板短暂上移，减少动态效果时取消过渡，初始暂停角色。手机入口平排，图标在上。短屏可滚动。面板顶栏固定，正文独立滚动，长链接换行，正式版代码块独立横滚。
- 首次无数据时只展示带示例标识的房间和第一次分析说明，不编造观察。房间关闭时保留对话和导航，缺少摘要时仍可翻读笔记。上述降级状态为设计说明，未在原型接线。

## 正式实现与验收

保留现有数据和功能，将首页和阅读路径换为上述体验。先验证自由探索、从观察到具体文字、返回后能否继续。实施时按[工作流](../WORKFLOW.md)补真实脱敏基线、三类合成库、长文与密集图、键盘触屏、明暗和错误恢复、独立复核。家具点击、编辑房间、追溯 AI 每句话的出处和角色养成均未纳入。

用户试用时记录先点哪里、哪里停顿、能否区分 AI 与自己的话、哪里想再来、哪里影响阅读。用户已确认原型的整体观感与交互。真实笔记下的阅读和回访体验仍待验收。

## 复现和检查

从仓库根目录运行 `python doc/dashboard/studio-dashboard/preview.py`，另一个终端运行 `python doc/dashboard/studio-dashboard/sun_check.py`。预览只复制白名单内的设计稿、原渲染器、素材和 studio-furnished-v1，未读写真实笔记。Chrome 159.0.8154.108，DPR 1，默认缩放，1440×900 和 390×844，从顶部进入，截图按脚本操作。日夜与播放、观察翻页、观察室三页、按领域选笔记、原文展开、模拟失败与重试、关联跳转和返回、图节点选择与恢复均通过。另测 320–1920 的 14 组宽高、减少动态效果初始暂停、键盘进入和 Esc 焦点恢复。修复 1101 和 1251 宽标题区与房间相交后复测通过。未测试真实数据与生产页面。

## Mindoria 标志选向（首轮存档，未采用）

基于 cfde0b8。[四版并排](../../screenshots/studio-dashboard/logos.png) · [SVG 原件](logos/)。保留原像素字标作为基线。独立设计的路径字形不需要本机字体。启动画面用完整字标，进入小屋后左上显示独立图标，点品牌可回看，未变更默认方案。

| 版本 | 设计取舍 | 桌面 | 手机 |
| --- | --- | --- | --- |
| A 星点 | 保留蜂蜜色像素字，首字母上方出现青色星点 | [白天](../../screenshots/studio-dashboard/logo-a-day-1280.png) · [夜晚](../../screenshots/studio-dashboard/logo-a-night-1280.png) | [白天](../../screenshots/studio-dashboard/logo-a-day-390.png) · [夜晚](../../screenshots/studio-dashboard/logo-a-night-390.png) |
| B 书页山谷 | 翻开笔记就是山谷与日出，阅读感最强 | [白天](../../screenshots/studio-dashboard/logo-b-day-1280.png) · [夜晚](../../screenshots/studio-dashboard/logo-b-night-1280.png) | [白天](../../screenshots/studio-dashboard/logo-b-day-390.png) · [夜晚](../../screenshots/studio-dashboard/logo-b-night-390.png) |
| C 星门 | 把 o 变成一扇门，星光下的小路通往内心世界。小图标会损失山路细节 | [白天](../../screenshots/studio-dashboard/logo-c-day-1280.png) · [夜晚](../../screenshots/studio-dashboard/logo-c-night-1280.png) | [白天](../../screenshots/studio-dashboard/logo-c-day-390.png) · [夜晚](../../screenshots/studio-dashboard/logo-c-night-390.png) |
| D 水镜 | 用倒映黄昏的水滴与圆润的字形增强陪伴感 | [白天](../../screenshots/studio-dashboard/logo-d-day-1280.png) · [夜晚](../../screenshots/studio-dashboard/logo-d-night-1280.png) | [白天](../../screenshots/studio-dashboard/logo-d-day-390.png) · [夜晚](../../screenshots/studio-dashboard/logo-d-night-390.png) |

沿用上面的预览服务，运行 `python doc/dashboard/studio-dashboard/logo_check.py`。在 Chrome、默认缩放、DPR 1、1280×900 和 390×844 顶部对比相同合成场景。逐一打开、切换昼夜、进入小屋、返回字标与对比页。对比页另列 48、32、16 px 图标。B、C 夜版改用浅色字形。

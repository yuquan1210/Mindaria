# 草地上的异常 · AI 精灵选向

## 正式版 · 四种电路暴露

2026-12-21 · 「天空的接缝」缩窄到 10×34 格，从上往下穿过右云。「草地下的回路」从左起约三分之二处向两侧展开，保留 64×18 格的不规则长条。两处都在第 240 毫秒展开完毕。树和栅栏仍在第一帧完整出现。每轮只排布一次随机走线、芯片与过孔，展开时只改变可见范围。

四种电路每轮有 50% 概率在第 400–480 毫秒切回原景一次，其余轮次不闪。第 660 毫秒直接恢复原景。正式版共 26 项，沿用 15–25 秒的总调度间隔。见[逐帧画面与验证](VERIFICATION.md#circuit-openings)。

<a id="question-study"></a>
## 试播 · 问号的像素扰动

2026-12-21 · 用户已确认上方四处电路效果（`98ac93e`）。用户选定 C「牵动背景」，已接入正式版。以下保留试播对照。

![三版同步四倍慢放](../../screenshots/studio-dashboard/question-slow.gif)

| 版本 | 从问号抽走什么 | 原尺寸观感 |
| --- | --- | --- |
| A 错一行 | 弯钩中段一行横移，邻行反向错开，停一拍后回弹 | 卡顿最清楚，标语保持原位 |
| B 掉一点 | 下方的点分成两粒，向右下掉几格再收回 | 像丢了两粒像素 |
| C 牵动背景 | 右上角一小块向右上错开，用附近的景色填补缺口 | 断笔明显，山色变化很轻，手机上尤其细微 |

运行 `python doc/dashboard/studio-dashboard/preview.py`，在预览站点的 `question/` 路径打开[同步对照](question/index.html)。点任一版可看启动页原尺寸，可切换昼夜、原速、四倍慢放与定格。开启减少动态效果时默认停在第 160 毫秒。三版都在第 250 毫秒复原问号，第 360 毫秒恢复句号。仅试播时重复播放，间隔 1.35 秒。动图按试播帧时间放慢四倍，另停留 0.96 秒。

将试播页地址存入 `QUESTION_URL`，运行 `python doc/dashboard/studio-dashboard/question_check.py --url "$QUESTION_URL" --output "$(mktemp -d)"`。Chrome 159 通过 320×568、390×844、568×320、768×1024、1440×900 的昼夜、标语位置、三版差异与复原检查，并通过两档播放速度检查。独立复核后将 C 的断块移到右上角，短横屏定格滑条移至顶部，复验未遮挡芽点。短横屏沿用启动页高度，向下滚动可见完整芽点和入口。试播仅复制公开画面资源，不加载笔记或记忆。

[桌面对照](../../screenshots/studio-dashboard/question-compare-1440.png) · [手机对照](../../screenshots/studio-dashboard/question-compare-390.png) · [A 日景](../../screenshots/studio-dashboard/question-A-1440.png) · [C 夜景](../../screenshots/studio-dashboard/question-C-390.png)

## 正式版 · 一瞬的疑问

2026-12-21 · 启动页英文标语的句号切成问号 360 毫秒。采用 C「牵动背景」，第 60 毫秒开始抽走弯钩右上角的一小块，取附近景色填入空位。第 100–180 毫秒短暂停住，回弹后第 250 毫秒完整复原问号，标语位置不变。问号占 4 个抽选位置，其他普通异常各占 1 个。首轮抽中的概率由 1/15 提高到 4/18，仍会避开上一轮。进入小屋后不再触发。下方保留原型记录。

## 前一轮验收 · 树与栅栏的固定走线（已改为随机布局）

2026-12-20 · 在验收反馈中保留树冠的阶梯切面、木栅栏和原有青绿铜金色，细化电路。树干的四条走线分别接入主芯片，亮点再传往树冠的过孔与外围芯片。横梁用并行线连接小芯片与立柱接点。手机从最右完整立柱折回，避免末端切掉。只改这两种环境异常，芽点背板保持原样。

正式环境异常每 15–25 秒尝试一次，平均 20 秒。两种电路均为 8 帧、660 毫秒。见[正式画面与复验](VERIFICATION.md#circuits)。下文保留原型试播与选向记录。

## 原版芽点 · 八种回应

2026-12-19 · 用户选定原版双叶芽点。启动页和小屋对话框共用同一套随机回应。[试播页](spirits/pip.html)可点选单张卡片或全部慢放，减少动态效果时可切换静帧。

[桌面动作图鉴](../../screenshots/studio-dashboard/pip-replies-1400.png) · [手机动作图鉴](../../screenshots/studio-dashboard/pip-replies-390.png) · [手机电路](../../screenshots/studio-dashboard/pip-board-phone.png) · [对话框齿轮](../../screenshots/studio-dashboard/pip-gears-speech.png)

- 日常回应包括笑脸、比心、眨眼暗号、哼小调、打盹和星星眼。保留原有双叶和外壳，用更细的像素画内部电路。空闲时会眨眼，偶尔自己做日常动作。
- 点击才可能出现两种稀有动作。[放大试播两个动作](spirits/pip.html?rare)或[查看慢放动图](../../screenshots/studio-dashboard/pip-rare.gif)。首次点击或上一次回应为日常动作时，稀有动作的触发概率为 10%，两种各占 5%。稀有之后必为日常，同一动作不连播。连点中断旧动作并重新抽取，日常约 1.15 秒、稀有约 1.68 秒后复原。与环境异常分别计时。
- **背面的秘密**。芽点翻身，整片背面的电路沿双叶、茎和机身轮廓绘制，发光信号从叶尖沿铜线传到中央芯片。
- **检修中**。两扇门沿眼屏中缝分开，绕两侧铰链向外转动。完全打开后可见门板内衬、两枚咬合的齿轮和往复运动的活塞。关闭时原路回转。待机与检修共用固定画布，左右各预留 15 个透明像素。机身、叶子、点击区域和文字在开合过程中保持原有尺寸和位置。[手机对话框慢放](../../screenshots/studio-dashboard/pip-gears-phone.gif) · [桌面](../../screenshots/studio-dashboard/pip-rare-1400.png) · [手机](../../screenshots/studio-dashboard/pip-rare-390.png)
- **字标已选 A「余晖」**。保留像素字形、暖色渐变和轮廓微光，M 凹口不加装饰。其余三个方案留在[字标存档](spirits/pip.html#logos)。[日间](../../screenshots/studio-dashboard/pip-marks-1400.png) · [夜间](../../screenshots/studio-dashboard/pip-marks-night-1400.png) · [手机](../../screenshots/studio-dashboard/pip-marks-390.png)

## 芽点图鉴 · 四种植物（未采用）

2026-12-19 · 保留本轮四款探索和「水晶」的爱心表情作为存档。进入[芽点图鉴](spirits/blooms.html)可逐个试用、一起比心、切换昼夜，或带到启动页和小屋对话框中比较。

[白天](../../screenshots/studio-dashboard/blooms.png) · [夜间比心](../../screenshots/studio-dashboard/blooms-heart.png) · [手机图鉴](../../screenshots/studio-dashboard/blooms-phone.png) · [原版字标与眼屏爱心](../../screenshots/studio-dashboard/bloom-original.png)

| 方案 | 植物与动作 | 手机对话框 |
| --- | --- | --- |
| A 日葵 | 向日葵的花瓣收集阳光，花盘周围亮起小灯 | [查看](../../screenshots/studio-dashboard/bloom-sol-speech.png) |
| B 铃音 | 铃兰的茎是一根接收天线，花钟摇摆，旁边的小铃亮起 | [查看](../../screenshots/studio-dashboard/bloom-chime-speech.png) |
| C 旋翼 | 枫树翅果像螺旋桨，转动时带种子浮起 | [查看](../../screenshots/studio-dashboard/bloom-maple-speech.png) |
| D 浮灯 | 睡莲的花瓣展开，充电座下亮起涟漪 | [查看](../../screenshots/studio-dashboard/bloom-pond-speech.png) |

## 芽点与字标 · 上轮搭配存档（未采用）

2026-12-19 · 在 [搭配页](spirits/pairs.html) 点击芽点看回应。可分别替换芽点和字标，包括原版，共 16 种搭配。进屋时字标换成配套图标，返回启动页仍保留选择。默认形象仍是 A。

[三套并排](../../screenshots/studio-dashboard/pairs.png) · [点击后的表情](../../screenshots/studio-dashboard/pairs-awake.png)

| 芽点与字标 | 细节 |
| --- | --- |
| [蜜糖 × 落日存档](../../screenshots/studio-dashboard/pair-honey-1400.png) | 方形外壳、双耳灯，字标从奶油色过渡到晚霞橙 |
| [水晶 × 回声信号](../../screenshots/studio-dashboard/pair-mist-1400.png) | 透明水滴里的屏幕亮起爱心，字母 o 里嵌着一个发光像素 |
| [信使 × 手写来信](../../screenshots/studio-dashboard/pair-courier-1400.png) | 红围巾、小信封，手写连笔下留一条邮戳弧线 |

## 用户选定 A 芽点 · 环境独立变化

2026-12-19 · 以 `158bb29` 的自然动作和 24 种异常为准。用户选定植物机器人 A，继续保留温馨自然、神秘和不确定感的 80／15／5 基调。以下为当前体验，后面的选向稿保留历史背景。未改动生产界面、房间素材和行为。

**点击只回应自己。** 原版芽点的八种回应都只作用于自身。小屋与启动页共用同一形象。精灵和环境分别计时。点击不会启动、停止或切换环境异常，点击后五秒内不开始新异常。正常界面没有手动触发异常的入口。

**日常动作。** 2026-12-19 · [早期草地实录，节奏以本段为准](../../screenshots/studio-dashboard/garden-breeze.gif)。芽点在空闲时眨眼，偶尔连眨两下。普通星星约减半，两颗坠星的位置不变。花朵比 abf2aa4 再少约三分之一，保留原有花色和位置。草浪由每 11 秒一次改为每 22 秒一次。每株草轻摆一次，最多偏移一个原画像素，整片草地在两阵风之间约有 15 秒保持静止。进入画面后首次落叶在活跃时间第 10 秒，此后每 21 秒一片，双树时左右轮流。风从一侧掠过，草叶前后错开弯腰。树叶在枝头下方轻轻翻转，左右摆幅最多约两个原画像素，落在树下后短暂停留。夜晚有少数星星轻轻闪烁。场景动作单独绘制，阅读、暂停、隐藏或减少动态效果时停用。

**配色。** 全部异常去掉额外彩边。山脊、云层与字标切片保留原景色彩。代码提示去掉装饰色条和外发光，保留文字、指向线和定位点。字标保留「余晖」微光，按钮接点、芯片和电路仍有自己的颜色。

**偶然撞见。** 启动页与小屋共用 9–21 秒的随机间隔，空闲时平均每 15 秒一次。遇到正在回应、点击后保护期或阅读等情况跳过本轮，不补播。每次只选一种，避开上一次和不适合当前主题、视口的效果。坠星、飞鸟跳帧和松树平移用时 576 毫秒，其中约 480 毫秒可见错位。云层错位 440 毫秒，六种画面分块 480 毫秒，树木和栅栏电路 660 毫秒，短代码和按钮接点 840 毫秒。六种分块异常合用一次抽选机会，字标错行和英文标语末尾的问号只在启动页出现。问号闪现 360 毫秒。打开阅读面板、暂停、隐藏或启用减少动态效果时，停止并跳过自动异常。素材仍来自本地。代码文字均为虚构，不读笔记或运行时代码。

| 地方 | 变化 |
| --- | --- |
| [一瞬的疑问](spirits/echoes.html#question) | 启动页英文标语末尾的句号短暂变成同色、同字体的问号，两行标语保持原位。[原速局部动图](../../screenshots/studio-dashboard/garden-question.gif) |
| [失重的星星](spirits/echoes.html#drop) | [夜空](../../screenshots/studio-dashboard/garden-drop-1400.png)中两颗星交替下坠。左星在云下，起步便带下三片分开的云屑，各自以不同速度下移。右星在云上，先单独坠落，碰到云顶后才带动 5 × 3 像素范围内的云。[局部慢放](../../screenshots/studio-dashboard/garden-cloud-drag.gif) |
| [飞鸟跳帧](spirits/echoes.html#skip) | [白天](../../screenshots/studio-dashboard/garden-skip-390.png)的一只鸟保持展翅姿态横移，前几帧翅膀叠在一起，只带动周围三条短像素带 |
| [不安分的松树](spirits/echoes.html#pine) | [栅栏后](../../screenshots/studio-dashboard/garden-pine-1400.png)从原有树林里取一棵树，沿原来的高度水平平移，留下两道重叠残影。昼夜都可发生 |
| [树木](../../screenshots/studio-dashboard/garden-tree-1400.png) | 左树的半边树冠和树干露出铜线与芯片，沿原轮廓裁切，触点依次点亮 |
| [云](../../screenshots/studio-dashboard/garden-cloud-1400.png) | 高积云、薄雾状碎云和横向长云各有独立轮廓。长云分成四条横切片，只保留原来云层和天空的颜色 |
| [花](../../screenshots/studio-dashboard/garden-flower-390.png)、[星星](../../screenshots/studio-dashboard/garden-star-390.png)、山和鸟 | 从画布的实际位置取点，以短线指向一朵花、一颗露出的星、山脊或日间飞鸟 |
| 标题、主题开关、日期、[记忆入口（原图）](../../screenshots/studio-dashboard/garden-memory-390.png)、笔记本、关系图 | 保留 world.seed(0x18)，增加不同的短代码。提示不参与点击，不覆盖正文 |
| [栅栏](../../screenshots/studio-dashboard/garden-fence-390.png)、[按钮](../../screenshots/studio-dashboard/garden-button-390.png) | 保留通电和金属接点 |
| [方块漂移](../../screenshots/studio-dashboard/garden-slide-1400.png)、[错行的名字](../../screenshots/studio-dashboard/garden-tear-390.png) | 方块漂移和字标错行都只移动原画面，字标移开后露出后面的景色 |
| [尚未加载](../../screenshots/studio-dashboard/garden-missing-390.png)、[漏进来的夜晚](../../screenshots/studio-dashboard/garden-dusk-1400.png) | 黑块逐格补全，或几个格子提前切换昼夜 |
| [地平线脱轨](../../screenshots/studio-dashboard/garden-zipper-1400.png)、[分辨率遗失](../../screenshots/studio-dashboard/garden-coarse-1400.png) | 山脊上下分层错开，或树木和草地变成粗像素后分级复原 |

[三种位移慢放](../../screenshots/studio-dashboard/garden-shifts.gif)直接复制当帧背景像素，不加彩色描边或新树。试播这三项时点「切到小屋」对照[坠星](../../screenshots/studio-dashboard/garden-room-drop-390.png)、[飞鸟](../../screenshots/studio-dashboard/garden-room-skip-390.png)和[松树](../../screenshots/studio-dashboard/garden-room-pine-1400.png)。启动页与小屋都保留草木、落叶、夜星和异常。手机端把鸟群放到屋顶上方，房间和对话框之间露出林带。房间内的角色、陈设和文字保持原样。

试播时「尚未加载」落在左下方近景草地，「漏进来的夜晚」落在右上方云层，「分辨率遗失」落在右侧山林和栅栏。自然模式下三类效果各自在对应高度随机换位，进屋后避开中央的小屋和日记。

**独立试播。** [试播页](spirits/echoes.html#slide) 可选择、重播 24 项效果。正常体验中每次只发生一种。默认按[原速](../../screenshots/studio-dashboard/garden-realtime.gif)循环，每次间隔约 2.1 秒。点「慢放」可查看细节，点「原速」恢复。星星自动使用夜景。正常预览仍使用 sun.html。启动 preview.py 后从仓库根目录运行同目录下的 pip_check.py、blooms_check.py、pairs_check.py、garden_check.py、sun_check.py、spirit_check.py 和 logo_check.py。Chrome 159，DPR 1。试播截图为 1400×870 和 390×844 顶部，减少动态效果以固定瞬间。对照原画面检查三种位移的颜色和可见位置，验证单颗坠星、左星带走三片分离的云屑、右星接触云顶前后云像素的变化和松树逐行取色。模拟时钟检查随机间隔、未点击时自动出现、昼夜筛选、逐像素复原、避免连选，点击后抑制、阅读状态和减少动态效果。实际节奏仍需用户试用。

## 第二轮 · 草地上的小机器（历史选向稿）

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

## 第一轮 · 自然精灵（历史选向稿，触发规则已弃用）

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

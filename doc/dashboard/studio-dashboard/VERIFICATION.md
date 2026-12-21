# Mindoria · 工作室第 5 阶段成品验收

**2026-12-21 · 已通过用户验收（PR #40），未发布。** 在 `codex/studio-dashboard` 上保留 main 基线 `5a1b543`、[定稿](SUN.md) `158bb29` 和[交接](IMPLEMENTATION.md) `5a5a7b8`。首发范围和首次进入策略已确认。以下记录[工作流](../WORKFLOW.md)第 7、8 步。

2026-12-21 · 四种电路异常已获用户确认。启动页采用[问号 C「牵动背景」](SPIRITS.md#question-study)。用真实库已有产物打开启动画面，320、390、568、1440 像素宽度下，试播与正式页的字标、英文标语、句号及芽点坐标和尺寸按 CSS 像素取整后一致。

## 建议体验顺序

1. 第一次打开首页，点点双叶芽点再进入小屋。切换昼夜，留意天空和草地。重开首页会直达小屋，点左上角品牌可重看启动画面。
2. 点左下角刷新图标换一页，点旁边的回转箭头回到「最近的你」。在观察室读「性格侧写」，再看五域和成长时间轴。想一想最近有哪些事能印证、补充或反驳这段侧写。
3. 在笔记本筛选、展开，打开段落，从标题下的关联入口找到另一段。逐层返回，检查刚才的位置。换到关系图，缩放后读一篇笔记，再返回图谱。× 回小屋。

## 定稿与正式版

左栏为定稿留样，右栏为正式界面加载隔离样例。默认缩放，点击图片看完整视口。两种宽度的日间启动截图均通过逐字节比较。夜星、人物和自然动作的采样时刻不同。房间、观察内容、日期与图谱按各自数据呈现。

| 路径 | 定稿原型 | 正式版 |
| --- | --- | --- |
| 启动 · 手机 | ![定稿双语字标](../../screenshots/studio-dashboard/sun-welcome-390.png) | ![正式版双语字标](../../screenshots/studio-dashboard/studio-welcome-390.png) |
| 白天 · 桌面 | ![定稿小屋](../../screenshots/studio-dashboard/sun-day-1440.png) | ![接入场景与观察](../../screenshots/studio-dashboard/studio-day-1440.png) |
| 夜间 · 手机 | ![定稿夜景](../../screenshots/studio-dashboard/sun-night-390.png) | ![夜间小屋与入口](../../screenshots/studio-dashboard/studio-night-390.png) |
| 观察室 · 手机 | ![定稿最近的我](../../screenshots/studio-dashboard/final-room-390.png) | ![侧写和近期笔记](../../screenshots/studio-dashboard/studio-memory-390.png) |
| 五域 · 手机 | ![定稿五域](../../screenshots/studio-dashboard/final-domains-390.png) | ![五域观察与标签](../../screenshots/studio-dashboard/studio-domains-390.png) |
| 成长时间轴 · 手机 | ![定稿时间轴](../../screenshots/studio-dashboard/final-timeline-390.png) | ![从周快照进入已有归档](../../screenshots/studio-dashboard/studio-seeded-history-390.png) |
| 夜间阅读 · 手机 | ![定稿夜间阅读](../../screenshots/studio-dashboard/review-reading-night-390.png) | ![整理段落与关联入口](../../screenshots/studio-dashboard/studio-reading-night-390.png) |
| 关系图 · 手机 | ![定稿示意图](../../screenshots/studio-dashboard/sun-map-390.png) | ![全库图谱与定位](../../screenshots/studio-dashboard/studio-map-390.png) |

更多桌面画面见[夜间启动](../../screenshots/studio-dashboard/studio-welcome-night-1440.png)、[夜间小屋](../../screenshots/studio-dashboard/studio-night-1440.png)、[笔记本](../../screenshots/studio-dashboard/studio-list-1440.png)、[段落](../../screenshots/studio-dashboard/studio-reading-night-1440.png)、[相关理由](../../screenshots/studio-dashboard/studio-links-1440.png)、[五域](../../screenshots/studio-dashboard/studio-domains-1440.png)和[图谱](../../screenshots/studio-dashboard/studio-map-1440.png)。

**正式接入带来的变化**

- 观察保留可用日期，AI 来源在小屋说明与段落阅读区说明，近期笔记单独供对照。无逐句证据映射。周快照用实际周次，缺项跳过。依据本轮体验反馈，昼夜开关保留在启动页和小屋，窗口右上角只留关闭。观察室标题只显示文字，入口与侧写保留像素图标。「性格侧写」用一张卡显示完整侧写，保留原有换行。
- 正文沿用服务端转义后的段落和同篇链接，代码块可独立横向滚动。打开生成文件可查看已有网页摘要。直达生成 Markdown 地址仍按原服务返回文件。生成摘要仍使用原命令行。没有引入模拟摘录、试播、选向入口或新接口。
- 关系图适配全库规模，桌面加宽并排显示详情，窄屏上下布局。保留孤立节点、拖动、缩放、适应、按名称定位和边的具体理由。长标签缩略，详情可读全名。
- 正式资源在 `dashboard/`，外景和芽点在 `garden/`。室内只调整外围挂载与暂停控制，继续使用原渲染器、室内素材、人物行为和存档。服务端变动限于段落页标题和前端资源引用。

### 体验反馈复验 · 2026-12-20

- [小屋](../../screenshots/studio-dashboard/studio-day-390.png)与[翻页](../../screenshots/studio-dashboard/studio-old-390.png)标题去掉 AI 标记，保留日期、周次或领域。生成内容与来源在小屋说明及段落阅读区区分。用户笔记的标题和正文保持原样。
- 刷新位置固定在左下角，离开首张才出现回转箭头。两个图标均为 22px，点击区 44×44px，保留悬停提示与读屏名称。窗口左上角按返回目标显示小屋或左箭头，图谱用四角图标适应画布。保留「读全文」和指向具体内容的文字。320×568 实测周记忆长文操作区换行，缩短为「成长时间轴」后复验同排。
- 移除右上角手动暂停。阅读窗口、后台和系统减少动态仍会暂停，条件解除后恢复。按体验反馈将空闲异常由平均 15 秒调至 20 秒，保留原有 24 种效果和昼夜条件，后续新增两种电路暴露。首张不再有黄色近期笔记按钮，「金手指」可落在刷新图标下方。
- 本轮独立复核先看手机全屏样例，首选圆箭头换页，能找到观察室。390×844 和 320×568 触摸下验证返回首张继续、周记忆、旧笔记、关联、五域与窗口返回。回转箭头初见可能被理解为退一页，提示和读屏名称写明「回到最近的你」，真机触屏辨识度待用户体验。

从小屋进入[观察室](../../screenshots/studio-dashboard/studio-memory-390.png)，标题居中，无标题图标或窗口内主题按钮。侧写原先拆成首句与后文，现合为一个完整的 AI 侧写区块。小屋展示的每日观察来自另一份摘要，保留独立阅读入口。

笔记本打开后直接从筛选进入列表，滚动到底部核对[桌面分页](../../screenshots/studio-dashboard/after-pagination-1440.png)和[手机分页](../../screenshots/studio-dashboard/after-pagination-390.png)。仅此处显示总段落数，结果不足两页时隐藏翻页控件。按第二轮体验反馈，翻页只替换列表行，保留当前按钮焦点与底部距离。到达首尾页时相应按钮保持焦点、禁止继续翻页。用 101 条合成记录验证键盘、点击、末页单条、反向翻页、历史返回。真实 75 段落在 320、390、1440 宽度下逐一往返四次，翻页控件纵向位移均为零。另查刷新与历史返回。对照第 2 页的[手机](../../screenshots/studio-dashboard/after-pagination-next-390.png)与[桌面](../../screenshots/studio-dashboard/after-pagination-next-1440.png)底部。

### 小屋方案 A 与「换一页」 · 2026-12-20

从「最近的你」开始。桌面对话框最宽 960px。手机文字绕过芽点，三个入口保留在下方并采用横向图文。根据视口、房间、操作和入口的实际高度计算完整行数，能放下时不显示「读全文」。真实样本 164 字在 1440×900 显示四行、390×844 显示九行，全文和三个入口均在首屏。短屏保留「读全文」。切页时文字淡入与高度平滑变化，连点从当前高度继续。

| 翻到的内容 | 数据和操作 | 复验画面 |
| --- | --- | --- |
| 最近的你 | 保留既有每日洞察，与观察室长期性格侧写分开。标题保留可用日期，省略时分 | [真实库手机](../../screenshots/studio-dashboard/after-room-390.png) · [真实库桌面](../../screenshots/studio-dashboard/after-room-1440.png) |
| 上周的记忆 | 取实际周快照，按本地 ISO 周判定上周，更早记录显示「那周的记忆」与周次。无周快照跳过。点按钮直达成长时间轴 | [模拟上周](../../screenshots/studio-dashboard/studio-previous-week-390.png) · [历史快照](../../screenshots/studio-dashboard/studio-seeded-history-390.png) |
| 翻到一篇旧笔记 | 标签显示名称和日期。正文使用随机段落的已有摘要，进入该段落可核对 AI 整理与来源。空摘要及无效链接跳过 | [手机样例](../../screenshots/studio-dashboard/studio-old-390.png) · [桌面样例](../../screenshots/studio-dashboard/studio-old-1440.png) · [真实库脱敏](../../screenshots/studio-dashboard/after-old-390.png) |
| 连起来了！ | 从已核验关联中抽取一条理由。点「看这两段」打开两个目标链接及图谱入口，进入图谱后选中对应的边 | [关联理由](../../screenshots/studio-dashboard/studio-pair-390.png) · [两段入口](../../screenshots/studio-dashboard/studio-pair-links-390.png) · [真实库脱敏](../../screenshots/studio-dashboard/after-pair-1440.png) |

首次换页按需读取已有图谱投影，图谱失败时可退到分类目录。先展示可用周记忆、随机段落和随机关联，再从三种新内容中各选一项，余下内容打乱。缺项跳过。一轮结束回到「最近的你」。点刷新旁的回转箭头随时回到首张，保留本轮进度。换页触发芽点原有回应并抑制新的环境异常 5 秒，开启减少动态时用静态表情。未增加模型调用、接口或记忆写入。缓存仅在当前页面内，刷新可重排。

独立复核者在两种尺寸验证旧笔记、两个关联目标、图谱返回与周快照。UI-09（首发前调整）记录手机两行与三行切换时按钮约 20px 位移。高度至少 740px 的手机为短内容预留三行。390×844 触屏复验固定位置连续翻页 14 次，换页按钮和入口位移均为 0px，未漏点。更长内容仍按实际高度过渡。

#### 三种新增翻页 · 2026-12-20

| 内容 | 选择依据与阅读去向 | 画面 |
| --- | --- | --- |
| 换个角度看你 | 从已有五域摘要中随机抽取一域，跳过空值及降级占位。进入观察室直接定位该域 | [手机](../../screenshots/studio-dashboard/studio-angle-390.png) · [桌面](../../screenshots/studio-dashboard/studio-angle-1440.png) · [脱敏](../../screenshots/studio-dashboard/after-angle-390.png) |
| 好久不见 | 用已有子类表示主题，跨领域合并同名子类。距最近一次有日期的记录至少 90 天，另有至少 5 篇有日期的笔记写在它之后。日期缺失、未来日期或最新段落不可读则跳过该子类。可重读最后一次出现的段落 | [手机](../../screenshots/studio-dashboard/studio-quiet-390.png) · [桌面](../../screenshots/studio-dashboard/studio-quiet-1440.png) · [脱敏](../../screenshots/studio-dashboard/after-quiet-390.png) |
| 一个小发现 | 沿用已生成的活跃标签和按原笔记去重的篇数。跳过候选标签，点按钮直达观察室的对应标签 | [手机](../../screenshots/studio-dashboard/studio-tag-390.png) · [桌面](../../screenshots/studio-dashboard/studio-tag-1440.png) · [脱敏](../../screenshots/studio-dashboard/after-tag-390.png) |

90 天和 5 篇为本轮工程取值，可随体验调整。没有逐篇标签时间线，因此「好久不见」只判断笔记分类中的出现情况。目录降级时缺少完整的按篇分组，暂停提供此类翻页。

真实库在 390 宽度连续翻页一轮，75 个段落摘要、23 条关联理由、5 个领域、7 个久未出现的子类和 9 个活跃标签，共 119 页，正文无重复，图谱请求一次。119 次均有芽点回应。独立复核者在 390×844 触摸样例中途回到首张再继续，逐项打开阅读目标，关闭后回到原卡。320 宽度下标题日期完整，回转箭头与刷新并排。另以合成数据复验两轮不重复、连续点击 30 次、跨年周、缺失数据、双重请求失败后重试、点入目标再返回及刷新。模拟上周截图使用 rediscovery 的隔离副本，在临时 roadmap 投影中放入一条上个 ISO 周的 weekly 记录。真实库无周记录。

<a id="circuits"></a>
### 环境异常 · 电路细化

| 效果 | 原型留样 | 正式版 · Chrome 浅色启动页，第 4 帧，DPR 1 |
| --- | --- | --- |
| 树的另一半 | [树冠与树干](../../screenshots/studio-dashboard/garden-tree-1400.png) | [1440×900](../../screenshots/studio-dashboard/studio-tree-1440.png) · [390×844](../../screenshots/studio-dashboard/studio-tree-390.png) |
| 栅栏通电 | [栅栏与触点](../../screenshots/studio-dashboard/garden-fence-390.png) | [1440×900](../../screenshots/studio-dashboard/studio-fence-1440.png) · [390×844](../../screenshots/studio-dashboard/studio-fence-390.png) |

- [电路绘制](../../../dashboard/garden/circuits.mjs)只在效果持续时挂载局部画布，每个原景像素沿各轴细分为 2 或 3 格。树的轮廓由实际树木绘制路径裁出，栅栏躲开树冠，电流按走线长度推进。两项维持 8 帧，间隔 80 毫秒，末帧停留 100 毫秒。调度间隔、保护期和其他 22 种效果不变。
- 独立复核和逐帧对照发现 390 宽度末端芯片被裁，1080 宽度第一段信号藏在树后。分别改为沿最后一根完整立柱折返、从避开树冠的立柱开始。独立复验 320、390、1080 宽度的日夜原速画面均能辨认走线与通电方向。
- 在真实库已有产物的首页与小屋，依次用 320、390、900、1080、1280、1440 宽度、两种主题对照 `5c065ac` 的外景画布。两项共检查 384 帧。同一效果的 8 帧均有变化，普通外景像素与调整前相同，移除临时画布后逐像素还原。没有读取、截图或上传原始笔记。
- 下方工作室浏览器回归会在隔离的启动页固定第 4 帧留样。另在模拟时钟下检查挂载、指针穿透、8 帧变化、660 毫秒清理及 26 项调度。试播和对照工具均不随正式页面加载。

<a id="circuit-openings"></a>
### 电路展开与单次闪回

| 异常 | 画面与时序 | 隔离启动页 · Chrome 浅色，第 4 帧，DPR 1 |
| --- | --- | --- |
| 树的另一半、栅栏通电 | 沿原有树冠与栅栏轮廓瞬间切换成电路，亮点沿引脚和铜线传递 | 见上表 |
| 天空的接缝 | 从上往下展开并穿过部分右云，横向走线、过孔与芯片每轮随机排布 | [1440×900](../../screenshots/studio-dashboard/studio-skyBoard-1440.png) · [390×844](../../screenshots/studio-dashboard/studio-skyBoard-390.png) |
| 草地下的回路 | 从左起约三分之二处向两侧展开，左右两端同时到位，保留原有不规则长条 | [1440×900](../../screenshots/studio-dashboard/studio-grassBoard-1440.png) · [390×844](../../screenshots/studio-dashboard/studio-grassBoard-390.png) |

[展开与闪回逐帧对照](../../screenshots/studio-dashboard/studio-circuit-opening.png)取自隔离启动页的 1440×900 日景。天空与草地在第 0、80、160、240 毫秒分别显示约 12%、42%、74%、100% 的展开距离，按原景像素对齐。上排天空用种子 978，下排草地用 100002，取样方法同下方随机样本。上排第 400 毫秒闪回原景，第 480 毫秒恢复同一布局，下排本轮没有闪回。四处电路每轮仅抽选一次是否闪回，概率暂定 50%，第 660 毫秒移除。

天空与草地先寻找无遮挡的位置，避开品牌、控件、字标、芽点、房间、观察和导航。空间不足时本轮改选其他可用异常。没有新增计时器周期，全部 26 项共用原有的 15–25 秒调度。阅读或开启减少动态时不触发。

真实库已有产物下，启动页与小屋分别用 320、390、900、1080、1280 和 1440 宽度检查昼夜两种主题。四种电路共 96 个组合，92 个完成各 8 帧检查，原景像素未改动。另 4 个是 320 与 390 的长观察小屋，草地空间不足，昼夜均跳过。本轮可用组合中，42 次不闪，50 次只闪一次。浏览器回归在随机值 0.49 与 0.50 下分别验证两种结果。逐帧核对顶部固定、向下延伸、草地展开起点和两端扩展、完全展开后的轮廓稳定、26 项触发与资源释放。独立复核在桌面与 Chrome 手机模拟视口实测 24 轮，每项各 6 轮，均观察到不闪和一次闪回，未出现双闪。慢放确认天空向下展开、草地向两侧展开。

### 云层覆盖、草地轮廓与启动页问号

- 「天空的接缝」从 14×34 格收窄为 10×34 格的竖条。1440×900 与 390×844 的第 4 帧可见区域从 291 减至 217 个原景像素。草地保留 64×18 格轮廓与 503 个可见像素。
- [四种电路的随机样本](../../screenshots/studio-dashboard/studio-circuits-samples.png)。从左至右为天空、草地、树、栅栏，上两行日景、下两行夜景。用 1440×900 启动页的轮廓，局部画布放大两倍，使用纯色衬底。试验页从种子 978 开始，每次抽样将种子乘 16807 后取模 2147483647，再除以 2147483647。按行连续挂载 16 次，均取第 4 帧。正式页面不固定种子。
- 320、390、768、1440 四种宽度下，每种电路各抽测 120 轮，其中 390、768 模拟天空上方空间受限。共 1,920 轮，分组内 120 个第 4 帧均不同，每轮均有 8 个不同画面。自动化回归对四种电路分别验证两种闪回节奏，同轮重复绘制相同帧得到相同像素，换样后布局改变。
- 对照 `549e9d5`，启动页 320 至 3840 宽共 15 组视口，比较第 4 至第 8 帧的昼夜图层透明度。草地展开后的轮廓、树和栅栏均保持一致。30 次天空检查都覆盖了部分右云。
- 问号只在启动页出现。六种分块共用一个抽选位置，问号由 1 个增至 4 个，首次抽中概率由约 6.7% 升至约 22.2%。保留 360 毫秒时长、禁止连播与减少动态效果保护。浏览器测试逐一抽取首轮 18 个位置，检查问号占 4 个，出现期间标语与标点的位置及尺寸不变。
- 问号第 110 毫秒，隔离启动页 [1440×900](../../screenshots/studio-dashboard/studio-question-1440.png) · [390×844](../../screenshots/studio-dashboard/studio-question-390.png)。截图固定在弯钩右上角短暂错开时，正式页面不含试播控件。
- 使用真实库已有产物与独立试播 C 对照。启动 Dashboard 与 `python doc/dashboard/studio-dashboard/preview.py` 后，分别将 Dashboard 根地址与试播站点的 `question/` 地址存入 `DASHBOARD_URL` 和 `QUESTION_URL`。执行 `python doc/dashboard/studio-dashboard/question_check.py --url "$QUESTION_URL" --dashboard-url "$DASHBOARD_URL" --output "$(mktemp -d)"`。Chrome 159 在 320×568、390×844（DPR 2）、568×320、768×1024 和 1440×900 昼夜各比对 8 帧，共 80 帧图层位置、尺寸及像素一致。另以浏览器时钟推进启动页异常，切换主题、进屋、开启减少动态效果和正常结束均移除问号。独立复核代码与手机截图通过。

## 旧版功能与真实库基线

先用旧版展示服务记录已有产物，再用相同库和入口顺序复测。Chrome 159.0.8154.108，DPR 1，桌面 1440×900、手机 390×844。浅色进屋稍候，换深色打开分类并展开首条，进入段落、关系图并放大一级。完整视口截图，列表展开后保留浏览器滚动，图谱回到上沿。真实内容仅在本地检查，入库前按字符位置遮盖标题、观察、正文、分类、记忆、选择器与图谱文字，保留空白与排版。

| 路径与回归结果 | 桌面 | 手机 |
| --- | --- | --- |
| 概览 → 小屋。相同记忆场景，1024×768 内部画布。展示尺寸分别由 672×504、310×232.5 调为 621×465.75、362×271.5，保持 4:3 | [旧版](../../screenshots/studio-dashboard/before-room-1440.png) → [正式版](../../screenshots/studio-dashboard/after-room-1440.png) | [旧版](../../screenshots/studio-dashboard/before-room-390.png) → [正式版](../../screenshots/studio-dashboard/after-room-390.png) |
| 分类 → 笔记本。75 个段落，按领域、子类过滤，每页 50 条，按需展开 | [旧版](../../screenshots/studio-dashboard/before-list-1440.png) → [正式版](../../screenshots/studio-dashboard/after-list-1440.png) | [旧版](../../screenshots/studio-dashboard/before-list-390.png) → [正式版](../../screenshots/studio-dashboard/after-list-390.png) |
| 段落 → 关联 → 返回。刷新后可继续退回已展开项 | [旧版](../../screenshots/studio-dashboard/before-read-1440.png) → [正式版](../../screenshots/studio-dashboard/after-read-1440.png) | [旧版](../../screenshots/studio-dashboard/before-read-390.png) → [正式版](../../screenshots/studio-dashboard/after-read-390.png) |
| 查看关系图。21 篇、20 条关系，保留选中详情 | [旧版](../../screenshots/studio-dashboard/before-graph-1440.png) → [正式版](../../screenshots/studio-dashboard/after-graph-1440.png) | [旧版](../../screenshots/studio-dashboard/before-graph-390.png) → [正式版](../../screenshots/studio-dashboard/after-graph-390.png) |
| 原概览中的侧写、五域、近期与档案 → 观察室。10 条近期记录，实际库无时间轴节点，另测合成归档 | [正式版](../../screenshots/studio-dashboard/after-memory-1440.png) | [正式版](../../screenshots/studio-dashboard/after-memory-390.png) |

## 独立复核与整改

独立子 Agent 先看未标注的全屏样例，只收到浏览任务。第一印象是温暖的像素小世界，先看小屋、再看观察，认为黄色按钮会带到近期笔记，左箭头退一步，× 回家。阅读时发现 UI-07、UI-08。主 Agent 在浏览器复现并修正后，由同一复核者在 390×844 触摸和 1440×900 鼠标、键盘条件下重走路径。以下均属已确认范围内的首发前修复，技术复验通过，成品仍待用户判断。

| 编号与证据 | 触发条件和影响 | 处理与复验 |
| --- | --- | --- |
| UI-01 · [小屋](../../screenshots/studio-dashboard/studio-day-390.png) | 观察紧挨一篇笔记，容易误认这篇就是证据 | 移除固定打开首篇近期笔记的按钮，保留观察日期，在小屋说明中交代来源。进入段落可辨认 AI 整理与来源笔记，近期记录仅供对照。 |
| UI-04 · [关联](../../screenshots/studio-dashboard/studio-links-390.png) | 多层阅读后容易丢失筛选和阅读位置 | 隔离扩充目录至第 2 页，领域及子类筛选 → 展开 → 段落 → 关联 → 两次返回、前进。页码、展开、焦点、滚动恢复。图谱放大两次 → 阅读 → Esc 保留选择与视野。再测刷新、× 与品牌重看。 |
| UI-05 · [原型受阻](../../screenshots/studio-dashboard/review-storage-390.png) | 存储被拒可能导致整页无法初始化 | 分别拦截存储读取、写入。仍可进屋、换主题、打开笔记、刷新深链和返回。存储失效时不承诺跨页记住偏好。 |
| UI-07 · [夜间阅读](../../screenshots/studio-dashboard/studio-reading-night-390.png) | 正文上方残留加载提示，长文读者难以发现下方的关联 | 载入后替换等待内容。有相关段落时在标题下显示数量和跳转按钮。两种视口均无残留，可直达第一条关联并恢复焦点。 |
| UI-08 · [节点详情](../../screenshots/studio-dashboard/studio-map-1440.png) | 笔记本的 5 与图谱的 4 容易混淆，手机从节点查关联理由需反复滚动 | 分别数段落、笔记和边。在段落卡之前显示关联笔记入口，点选显示连接的段落和理由。复核者能解释单位并找到具体关联。 |
| UI-02 · [手机](../../screenshots/studio-dashboard/studio-long-390.png) / [桌面](../../screenshots/studio-dashboard/studio-long-1440.png) | 夜间 176 字观察挤走入口 | 使用 704 字压力样例，按可用空间显示，点「读全文」可读全部。390 和 1440 下三个入口完整可见，320×568 允许纵向滚动。 |
| UI-03 · [320](../../screenshots/studio-dashboard/studio-dense-320.png) / [390](../../screenshots/studio-dashboard/studio-dense-390.png) / [1440](../../screenshots/studio-dashboard/studio-dense-1440.png) | 长标题出界，密集图难以点中 | 500 节点、498 条边，含孤点。按选择器定位 301，详情显示完整长标题，页面与窗口均无横向溢出。 |
| UI-06 · [极窄屏](../../screenshots/studio-dashboard/studio-long-320.png) | 六次连续 AnUnbrokenTitle 撑宽操作区 | 动作名称独立于标题。换页后核对摘要并打开对应生成文件。500 字符长链接可换行，围栏代码仅在块内滚动，HTML 按文本展示。 |

## 浏览器覆盖和降级

| 样例与条件 | 操作和结果 |
| --- | --- |
| 定稿原型 | 启动隔离预览，核对定稿文件，实际走查昼夜、进屋、翻页、窗口、相关返回和图谱。另在临时目录运行 sun_check.py、pip_check.py、garden_check.py，均通过。 |
| everyday-mixed · 390×844 触摸、1440×900 鼠标和键盘 | 隔离复制样例，用固定响应生成测试投影。浅色进入、切夜、返回浅色、观察室连切、筛选、夜读、关联、已有网页摘要、图谱、历史往返、刷新、自动暂停、主题回访通过。保留旧 `/#note-browser`、`/notes.html`、`/relationships.html?note=…`、`/note-sections/<id>#<id>` 和 `/ai_notes/…` 路径。 |
| 其他宽度 · 夜间 | 另查 320×568、650×880、651×900、1101×880、1251×880、1340×880、1341×880、1366×768、1920×1080 的长观察和布局。压力图与代码块重点跑 320、390、1440。 |
| [empty](../../screenshots/studio-dashboard/studio-empty-390.png) / [seeded-history](../../screenshots/studio-dashboard/studio-seeded-history-390.png) · 390×844，DPR 2 | 无笔记显示第一步和离线示例。有归档时从周快照直达时间轴，核对周次、压缩记录。 |
| 失败与恢复 · 隔离请求 | 暂扣图谱请求见[等待](../../screenshots/studio-dashboard/studio-loading.png)，返回 503 见[重试](../../screenshots/studio-dashboard/studio-retry.png)，撤销拦截后重读成功。目录首次 503 后重试成功，展开正文中断后收起重开可读。场景异常保留[静态预览](../../screenshots/studio-dashboard/studio-static.png)，[关闭场景](../../screenshots/studio-dashboard/studio-disabled.png)仍可浏览。 |
| 动效与资源 | 草浪 22 秒，首片叶在活跃第 10 秒，此后每 21 秒。异常间隔 15–25 秒，平均 20 秒，受抑制时跳过。用测试脚本在浏览器逐项核对 26 种异常、昼夜和场景限制、恢复与清理。八种回应中两种稀有回应首次或上次日常时各 5%，稀有后不连播。点击后 5 秒抑制新异常。 |
| 窗口和播放 | 开合 200 ms、位移 14 px，切页淡入 190 ms。桌面侧写切时间轴，260 ms 高度过渡起点、中点、终点实测约 792、287、249 px。连切后无未完成动画。减少动态时直接切换。连续开关图谱 20 次，每次移除图谱画布、断开尺寸监听，室内保留一个画布。 |

## 复现

从仓库根目录激活项目环境，安装 Playwright，使用本机 Chrome。各次截图输出到临时目录，核对脱敏后再挑选入库。

```sh
out="$(mktemp -d)"
python -m pytest -q tests/ --ignore=tests/test_llm_real.py
node --test tests/world/*.test.mjs
PYTHONPATH=. python tests/world/browser_smoke.py --channel chrome --output "$out/world"
python -m tests.world.studio_smoke --output "$out/studio"
# 单独体验隔离样例，可换为 empty、seeded-history 或 rediscovery
python -m tests.world.studio_preview --scenario everyday-mixed
```

离线 pytest 194 项、Node 27 项通过。原有世界回归通过 800、1200 像素宽及脚本内移动场景，覆盖行走与交互、示例和静态回退、更新与重新挂载。工作室专项回归通过。

真实库用 `~/Developer/notes-vault` 已有单文件布局产物，只启动展示服务。在第二个终端将 `DASHBOARD_URL` 设为本机服务首页地址，执行后两行。该检查依赖当前样本含场景、侧写、近期、已核验关联、可读段落、五域、久未出现的分类和活跃标签。其他库应重新核对遮盖范围。

```sh
python run.py --dashboard
python doc/dashboard/studio-dashboard/real_check.py --url "$DASHBOARD_URL" --output "$(mktemp -d)"
git -C ~/Developer/notes-vault status --short -- raw_notes
```

两种宽度均通过，原始笔记目录状态无变更。没有执行分析、刷新笔记、重建、重置世界、真实模型调用或写入真实记忆。

**验证范围与限制**　手机为 Chrome 模拟视口与触摸。本轮没有跑实体手机、Safari、Firefox 或新的十分钟持续播放测试。覆盖按风险选取，未穷举每个宽度、主题与失败状态的组合。真实库缺少的周快照与压缩使用隔离样例验证。下一步做首发检查。

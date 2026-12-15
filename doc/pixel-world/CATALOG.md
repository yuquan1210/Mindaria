# 工作室物件目录与复核表

[首发计划](PLAN.md) · [运行时清单](../../dashboard/assets/assets_manifest.json) · [制作流程](WORKFLOW.md)

2026-12-13，37 个独立 ID，22 种交互名称。此表按生活习惯规划，规格和支持的动作以清单为准。每个 ID 只计一次。同一件书桌可以服务工作、学习、日记等多种观察。五域用于查漏，不给每个域硬分配相同数量的家具。

## 美术复核进度

[美术 06](batches/studio-art-06/README.md)于 2026-12-15 通过验收，累计 37/37，无延期。书柜、花架、育苗盘、清洁篮、徒步套装、拉伸垫和冥想垫均已重导。补齐最后九张旧图来源与重导参数，另存新版拉伸垫源图。

[美术 05](batches/studio-art-05/README.md)七件于 2026-12-15 通过用户验收，累计 30/37，剩余 7 件地面物。画架、水彩、缝纫台、毛线篮、棋桌、电脑与烘焙台均已重导并独立复核。归档七张源图后仍有九件需归档或核实参数。

[美术 04](batches/studio-art-04/README.md)五件乐器与缩小后的美术 02 唱机于 2026-12-15 通过用户验收，唱机不重复计数。累计 23/37，剩余 14 件地面物待复核。找回吉他与键盘两张源图，另有 16 件需归档或核实参数。

[美术 03](batches/studio-art-03/README.md)复核剩余六个挂件，五件重导，墙架保留。2026-12-14 用户验收通过，含重做的双线轴托盘、与地图等大的照片及缩小的美术 01 脚凳。脚凳不重复计数。累计 18/37，另有 19 件地面物待查。找回日历、照片和桌面盆栽源图，尚有 18 件需归档或核实导出参数。

[美术 01](batches/studio-art-01/README.md) 七件已于 2026-12-13 通过用户验收。手冲台、手记、脚凳、计时器与茶桌已重导。书桌及阅读椅保持原样。[美术 02](batches/studio-art-02/README.md) 洗衣篮、相机、唱机、床头桌和备餐车已重导并独立复核，于 2026-12-14 通过用户验收。

## 已有覆盖

| 习惯 | 地面 | 桌面或墙面 | 选择边界 |
| --- | --- | --- | --- |
| 专注、书写与计划（5） | `writing_desk`、`laptop-dock` | `desk-notebook`、`desk-timer`、`wall-calendar` | 一般专注先用已有书桌。明确计时习惯才用计时器。 |
| 阅读（4） | `bookshelf`、`reading-chair`、`reading-footstool` | `wall-bookshelf` | 新增前先复用阅读处。脚凳优先配座椅。 |
| 饮食（4） | `tea_table`、`pour-over-coffee`、`kitchen-prep-cart`、`baking-station` | — | 喝茶和手冲、日常做饭和烘焙分开判断。 |
| 活动、休息与睡眠（3） | `stretching-mat`、`meditation-cushion`、`bedtime-table` | — | 泛运动不能推断在练瑜伽。一次疲劳用动作表达。 |
| 家务与植物（5） | `laundry-basket`、`cleaning-caddy`、`plant_stand`、`seedling-tray` | `desk-plant` | 区分养护和育苗。桌面盆栽需要书桌和空挂点。 |
| 音乐（6） | `record-player`、`guitar-stand`、`keyboard-piano`、`practice-drums`、`cello-stand`、`floor-harp` | — | 听音乐和演奏分开。没有乐器依据时不替用户挑一种。 |
| 绘画与手工（5） | `sketching-easel`、`watercolor-set`、`sewing-station`、`knitting-basket` | `thread-spool-tray` | 区分缝补、编织和绘画。相似道具先用已有的一件。 |
| 摄影、出行与户外（4） | `photography-kit`、`hiking-kit` | `wall-photo`、`wall-map` | 地图适合行程规划。一次出差不推出徒步爱好。 |
| 棋类（1） | `chess-table` | — | 仅在棋类有依据时使用。 |

运行时用途维护在 [studio.py](../../scripts/studio.py)。阅读椅、落地书柜和墙架共用阅读用途；盆栽与花架、线轴与缝纫台分别共用养护和缝纫用途。明确指定桌面挂件时保留承托限制。桌面四件共用书桌唯一挂点。其余用途独立，例如弹琴与打鼓即使共用动作也不能互换。新增 ID 同步登记用途和明确反例的主题词，运行目录覆盖测试。

## 首轮复核顺序（规划时观察，当前进度见上）

所有物件均已通过本次 4× PNG 尺寸和透明边界读取，均在本次合成 Dashboard 组合中出现。下表区分了已验收参考和待查风险。本次为桌面和窄屏静态抽查，不能替代逐件动态和高密度复核。

| 顺序 | 对照物与观察 | 下一步 |
| --- | --- | --- |
| 先校正布置 | [床头桌挡住书桌](../screenshots/studio-planning/desk-overlap.png)，[唱机和椅子贴在一起](../screenshots/studio-planning/items-18-desktop.png) | [新选址回归](../screenshots/studio-multi-item/desk-lamp.png)已将床头桌放到南墙。记录站点、遮挡与过路情况，先排除位置问题。 |
| 再校正比例 | [手冲组合、洗衣篮与茶桌](../screenshots/studio-planning/desk-overlap.png)、[相机、唱机与居民](../screenshots/studio-planning/scale.png) | 手冲组合可见约 32×27.5，茶桌约 18.75×14，居民帧 16×24。把器具与其承托台分开比，确认是否需要缩小或简化。 |
| 检查窄屏细节 | [脚凳、棋盘、线轴和画架](../screenshots/studio-planning/detail-mobile.png)、[手记、日历和照片](../screenshots/studio-planning/items-10-mobile.png) | 脚凳 15×11 画布内可见高度约 7.75，手记与书桌自带书本容易混淆。用有无挂件的对照试辨，再决定改轮廓、对比度或承托位置。 |
| 保留基准 | [桌、椅、茶桌和书柜](../screenshots/pixel-world-option-a/furniture-scale.png)、[墙架](batches/empty-studio/README.md)、[三件乐器](batches/music-practice/README.md) | 沿用已确认比例。墙架在窄屏 DPR 1 有叶片细线合并，保留该限制记录。新问题按受影响 ID 重开。 |

规划时已找到[首批三件](option-a-prop-pilot/README.md)、[线轴托盘](thread-spool-tray/README.md)、三件乐器和墙架共 8 件的仓库内重导源图。本批另归档手冲、手记与茶桌源图，[美术 02](batches/studio-art-02/source/) 再找回五件，[美术 03](batches/studio-art-03/source/) 找回三件并保存双线轴新图，剩余 18 件仍需归档或核实重导参数。若找不到原图，单列重制成本。禁止把运行时小图放大后当成高分辨率源图。复核不通过的 ID 保留旧存档渲染能力，单独决定是否暂缓在新场景出现。

## 新物件先立项再画

优先用经脱敏的习惯场景做覆盖检查。工作、生活、成长和身心都要有代表案例。自我认同可通过多种已有行为表达，不能从身份或性格直接推断兴趣。每个案例标出「现有物件可表达」「动作即可」「缺素材」「缺位置」或「证据不足」。单次提及、愿望、否定句和停止习惯都要有反例。

下表是首批待验证的设计假设，没有进入制作。先从**运动**验证，当前目录主要覆盖拉伸和徒步。与已有乐器重复表达同一种动作的方案排在后面。

| 拟用 ID | 明确信号及反例 | 放置和动作草案 | 通过条件 |
| --- | --- | --- | --- |
| `running-shoes` | 规律跑步，排除购买意向和只看比赛 | 地面 1×1，靠近入口但避开通道，对照徒步套装，试用 `pack` 配出门准备 | 能在窄屏辨认跑鞋，并和徒步背包区分。先确认现有出门动作是否足够。 |
| `dumbbell-rack` | 反复力量训练，排除只有泛运动描述 | 地面 2×1，对照拉伸垫，评估新增力量训练动作 | 现有动作确实表达不了时才连同动作排期。 |
| `study-cards` | 长期用卡片复习，排除泛读或一次考试 | 书桌挂点，复用 `read`，对照手记 | 能和手记区分，且桌面竞争已有解决方案。否则复用书桌。 |

每个新条目先记录正反例、现有替代方案、缺口、占地或承托、动作、比例对照与验收方式。按实际遗漏优先级选择，能靠现有物件或新动作解决的先移出绘制队列。新类别先校准一件，相关条目成熟后再按工作流成批交付。验收后补齐来源、许可、重导设置、各视口结论及批次链接。

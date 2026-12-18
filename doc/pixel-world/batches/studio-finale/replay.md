# 4B D–F · 导演回放

DeepSeek deepseek-v4-flash，基线 3c63e89 和本分支均使用[十二组观察](../studio-sports/replay.py)，序号从 1 开始。每组先写模型提议与证据，再列经过分句反例过滤、占地和可达性检查后实际摆入的物件及剧本交互。组号链接到脱敏整页。

| 轮次 | 场景 | 提议与证据 | 落位 | 交互 |
|---|---|---|---|---|
| 基线 | [S1](../../../screenshots/studio-finale/pre/S1.png) | laptop-dock[1]、dumbbell-rack[2]、running-shoes[3] | laptop-dock@east_wall、dumbbell-rack@west_corner、running-shoes@back_center | work、pack、pack |
| 基线 | [S2](../../../screenshots/studio-finale/pre/S2.png) | laptop-dock[1]、console-station[3]、tv-stand[4] | laptop-dock@east_wall、console-station@west_corner、tv-stand@back_center | wind_down |
| 基线 | [S3](../../../screenshots/studio-finale/pre/S3.png) | bookshelf[1]、cat-tree[2] | bookshelf@east_wall、cat-tree@west_corner | read、clean |
| 基线 | [S4](../../../screenshots/studio-finale/pre/S4.png) | bookshelf[1]、dog-bed[2]、running-shoes[3] | bookshelf@east_wall、dog-bed@west_corner、running-shoes@back_center | pack、read |
| 基线 | [S5](../../../screenshots/studio-finale/pre/S5.png) | wall-map[1]、bicycle[2]、hiking-kit[3] | wall-map@wall-left、bicycle@west_corner、hiking-kit@east_wall | 无 |
| 基线 | [S6](../../../screenshots/studio-finale/pre/S6.png) | wall-map[1]、wall-photo[3] | wall-map@wall-left、wall-photo@wall-right | plan、review_photos |
| 基线 | [S7](../../../screenshots/studio-finale/pre/S7.png) | kitchen-prep-cart[1]、basketball-stand[2]、badminton-kit[3] | kitchen-prep-cart@west_corner、basketball-stand@east_wall、badminton-kit@back_center | 无 |
| 基线 | [S8](../../../screenshots/studio-finale/pre/S8.png) | kitchen-prep-cart[1] | kitchen-prep-cart@west_corner | cook |
| 基线 | [S9](../../../screenshots/studio-finale/pre/S9.png) | record-player[1]、sketching-easel[3] | record-player@west_corner、sketching-easel@east_wall | 无 |
| 基线 | [S10](../../../screenshots/studio-finale/pre/S10.png) | record-player[1]、pour-over-coffee[4]、meditation-cushion[3] | record-player@west_corner、pour-over-coffee@east_wall、meditation-cushion@back_center | brew |
| 基线 | [S11](../../../screenshots/studio-finale/pre/S11.png) | pour-over-coffee[2]、kitchen-prep-cart[1] | pour-over-coffee@east_wall、kitchen-prep-cart@west_corner | brew |
| 基线 | [S12](../../../screenshots/studio-finale/pre/S12.png) | writing_desk[2]、bookshelf[1]、record-player[3]、hiking-kit[4]、stretching-mat[5] | writing_desk@desk、bookshelf@east_wall、hiking-kit@west_corner、stretching-mat@back_center | write |
| 分支 | [S1](../../../screenshots/studio-finale/replay/S1.png) | laptop-dock[1]、dumbbell-rack[2]、running-shoes[3] | laptop-dock@east_wall、dumbbell-rack@west_corner、running-shoes@back_center | work、pack、pack |
| 分支 | [S2](../../../screenshots/studio-finale/replay/S2.png) | laptop-dock[1]、headphone-stand[2]、console-station[3]、tv-stand[4] | laptop-dock@east_wall、headphone-stand@west_corner、console-station@back_center、tv-stand@east_corner | work、work |
| 分支 | [S3](../../../screenshots/studio-finale/replay/S3.png) | bookshelf[1]、cat-tree[2] | bookshelf@east_wall、cat-tree@west_corner | 无 |
| 分支 | [S4](../../../screenshots/studio-finale/replay/S4.png) | bookshelf[1]、dog-bed[2]、running-shoes[3] | bookshelf@east_wall、dog-bed@west_corner、running-shoes@back_center | pack |
| 分支 | [S5](../../../screenshots/studio-finale/replay/S5.png) | wall-map[1]、bicycle[2] | wall-map@wall-left、bicycle@west_corner | plan、plan |
| 分支 | [S6](../../../screenshots/studio-finale/replay/S6.png) | wall-map[1]、photography-kit[3] | wall-map@wall-left、photography-kit@east_wall | plan |
| 分支 | [S7](../../../screenshots/studio-finale/replay/S7.png) | kitchen-prep-cart[1]、basketball-stand[2]、badminton-kit[3] | kitchen-prep-cart@west_corner、basketball-stand@east_wall、badminton-kit@back_center | 无 |
| 分支 | [S8](../../../screenshots/studio-finale/replay/S8.png) | kitchen-prep-cart[1] | kitchen-prep-cart@west_corner | 无 |
| 分支 | [S9](../../../screenshots/studio-finale/replay/S9.png) | record-player[1]、vocal-mic[2]、sketching-easel[3] | record-player@west_corner、vocal-mic@east_wall | 无 |
| 分支 | [S10](../../../screenshots/studio-finale/replay/S10.png) | record-player[1]、pour-over-coffee[4]、meditation-cushion[3]、vanity-table[2] | record-player@west_corner、pour-over-coffee@east_wall、meditation-cushion@back_center、vanity-table@east_corner | brew、brew |
| 分支 | [S11](../../../screenshots/studio-finale/replay/S11.png) | healthy-meal-station[1]、pour-over-coffee[2] | healthy-meal-station@east_wall、pour-over-coffee@west_corner | cook、brew |
| 分支 | [S12](../../../screenshots/studio-finale/replay/S12.png) | bookshelf[1]、stretching-mat[5]、suitcase[4]、headphone-stand[3]、writing_desk[2]、sofa[6] | bookshelf@east_wall、stretching-mat@west_corner、suitcase@back_center、headphone-stand@east_corner、writing_desk@desk、sofa@floor-5-7 | wind_down |

## 第二轮结果与限制

- 复用基线 12 组（空房 46 项候选，S3 自动重试一次）。本轮重新调用导演 36 组及处理 1 篇合成笔记。空房 52 项，S1–12 输入 4189–4617 字符。S4、S9、S10 各自动重试一次后成功，其余首次成功。重复生成均复用存档，零额外调用。按最终 PNG 重算 36 个场景已落位物件的选址，位置一致，剧本校验通过。
- S2 与 S12 听播客均选耳机架。追剧、电影和追剧并存各有一台电视，仅刷短视频无电视。S7/8 做饭仍用备餐车，S11 选沙拉碗备餐台与咖啡，去掉咖啡仍只有备餐台。S9 可见唱机与立麦，改为仅听音乐或线上会议，无立麦。S10 选梳妆台，改为普通洗漱不选。
- S12 六项均落位。备考复用书桌，瑜伽复用拉伸垫，另有书柜、行李箱、耳机架与沙发。阅读加一项的五个变体分别匹配预期。普通办公也能使用书桌，一般拉伸仍用拉伸垫。听音乐、规划行程、一次疲劳未触发耳机架、行李箱或沙发。已有书桌和垫子时不重复推荐，沿用 write 和 stretch。分句和词表不能覆盖所有表达，持续性仍需导演判断。
- 五组愿望、单次、他人、否定、停止均未落新物件。第三组模型虽提议八件，但全部因证据属于朋友被拦下。满房测试原 19 件布局只剩跑鞋、篮球架、耳机架和行李箱可选。加入跑鞋后其他候选都放不下，后续 20 次只更新行为。
- [真实库隔离回放](../../../screenshots/studio-finale/replay/vault.png)使用原 scene_state 临时副本和内存中的真实记忆，追加每周在家练唱、每天晨练瑜伽两条合成观察。50 项候选，14669 字符，保留书桌、茶桌、演化记录前缀，修订递增。麦克风和拉伸垫各引用新增观察，其余选择由原记忆驱动。原库未写。另将两条合成观察作为一篇笔记调用真实模型，拆为两个 wellbeing/exercise 片段，保留连续三个月、频次与动作，四项 APPEND_TO，导演选中两件。
- S3 养鱼、S5 露营、S6 钓鱼仍无专用物件。S8 只表达做饭，桌游和拼图继续留作覆盖缺口。S9 模型从数字绘画提议素描架，证据过滤后未落位。剧本不保证每轮使用全部物件，逐件交互见[实机检查](README.md)。

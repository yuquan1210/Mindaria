# 娱乐批导演复验 · 2026-12-17

[复现步骤](README.md#复现)使用 DeepSeek deepseek-v4-flash。以下为实际抽样结果，重跑允许措辞、选址和动作变化。

| 轮次 | 导演样本 | 请求（含重试） | 观察 |
|---|---:|---:|---|
| 88fe88b | 12 | 12 | S2 用唱机表达播客，缺主机与电视 |
| 第一轮 | 23 | 26 | S1、S7、N1 各重试一次。泛游戏误选主机，改为要求平台线索 |
| 第二轮 | 23 | 24 | S4 重试一次。S8 泛桌游误选棋桌，收紧替代判断 |
| 最终 | 23 | 25 | S6、S8 各重试一次。娱乐预期全部通过 |
| 新笔记 | 1 | 1 | 另有一次笔记处理，无重试 |

合计 82 个导演样本、88 次请求，另一次笔记处理。S2 空房候选从 42 增至 44，用户输入由 3723 增至 3871 字符。最终 S2 电脑、主机与电视分别引用 1、3、4，播客未再触发唱机。独立看图能区分 S1 运动与 S2 娱乐，也能认出电脑、主机和电视，屏幕本身不区分电影和剧集。

- 保留主机信号，分别换成追剧、电影加追剧、只刷短视频。前两组各一台电视，合并组引用 4、5，短视频组仅保留主机这一件娱乐物件。
- N1–5 的愿望、单次、他人、否定、停止均未落地娱乐物件，N3 的两项提议被否决。开发、直播、影评与影院组为空，泛游戏、手游和办公组只出现电脑。
- 在内存中处理一篇合成新笔记，保留三个月、周五电影、每晚追剧与周末主机，得到两段生活日常和四条 APPEND_TO。新房只新增电视与主机，执行 wind_down。
- 只读打开 ~/Developer/notes-vault 的旧场景（v1，修订 1），与 Dashboard 导出一致。[原房间](../../../screenshots/studio-entertainment/after/vault.png)与[隔离副本](../../../screenshots/studio-entertainment/replay/vault.png)均逐个非空白字符遮盖。复制场景，在内存记忆副本加入两条合成信号。42 个候选、14112 字符，电视在 east_wall、主机在 west_corner，两者均引用注入证据。书桌、茶桌与历史保留，另有运动、烹饪、洗衣旧目录项，行为仍有写作和饮茶。相同输入再次运行零调用，原始笔记未写入。
- 平台或居家语境仅被暗示时可能漏选。旧用途仍有近似匹配，S9 数字绘画选画架，S12 打包选徒步、瑜伽选拉伸。这里仅验收娱乐两件。

## 十二组同题对照

点击编号查看完整 Dashboard。[习惯顺序](../../COVERAGE.md)从 1 起算。下表逐件列出实际落地 ID、证据序号和槽位，末尾为按顺序执行的交互。

| 样本 | 42 件基线 | 44 件分支 |
|---|---|---|
| S1 | [S1](../../../screenshots/studio-entertainment/baseline/S1.png) laptop-dock (1) @ east_wall<br>dumbbell-rack (2) @ west_corner<br>running-shoes (3) @ back_center<br>→ work → work | [S1](../../../screenshots/studio-entertainment/replay/S1.png) laptop-dock (1) @ east_wall<br>dumbbell-rack (2) @ west_corner<br>running-shoes (3) @ back_center<br>→ work |
| S2 | [S2](../../../screenshots/studio-entertainment/baseline/S2.png) laptop-dock (1) @ east_wall<br>record-player (2) @ west_corner<br>→ work → work | [S2](../../../screenshots/studio-entertainment/replay/S2.png) laptop-dock (1) @ east_wall<br>console-station (3) @ west_corner<br>tv-stand (4) @ back_center<br>→ work |
| S3 | [S3](../../../screenshots/studio-entertainment/baseline/S3.png) bookshelf (1) @ east_wall<br>→ 无交互 | [S3](../../../screenshots/studio-entertainment/replay/S3.png) bookshelf (1) @ east_wall<br>→ 无交互 |
| S4 | [S4](../../../screenshots/studio-entertainment/baseline/S4.png) running-shoes (3) @ east_wall<br>bookshelf (1) @ west_corner<br>→ pack | [S4](../../../screenshots/studio-entertainment/replay/S4.png) bookshelf (1) @ east_wall<br>running-shoes (3) @ west_corner<br>→ pack |
| S5 | [S5](../../../screenshots/studio-entertainment/baseline/S5.png) wall-map (1) @ wall-left<br>bicycle (2) @ west_corner<br>→ plan | [S5](../../../screenshots/studio-entertainment/replay/S5.png) wall-map (1) @ wall-left<br>bicycle (2) @ west_corner<br>→ plan |
| S6 | [S6](../../../screenshots/studio-entertainment/baseline/S6.png) wall-map (1) @ wall-left<br>photography-kit (3) @ east_wall<br>→ plan | [S6](../../../screenshots/studio-entertainment/replay/S6.png) wall-map (1) @ wall-left<br>photography-kit (3) @ east_wall<br>→ 无交互 |
| S7 | [S7](../../../screenshots/studio-entertainment/baseline/S7.png) kitchen-prep-cart (1) @ west_corner<br>basketball-stand (2) @ east_wall<br>badminton-kit (3) @ back_center<br>→ 无交互 | [S7](../../../screenshots/studio-entertainment/replay/S7.png) kitchen-prep-cart (1) @ west_corner<br>basketball-stand (2) @ east_wall<br>badminton-kit (3) @ back_center<br>→ cook |
| S8 | [S8](../../../screenshots/studio-entertainment/baseline/S8.png) kitchen-prep-cart (1) @ west_corner<br>→ cook | [S8](../../../screenshots/studio-entertainment/replay/S8.png) kitchen-prep-cart (1) @ west_corner<br>→ 无交互 |
| S9 | [S9](../../../screenshots/studio-entertainment/baseline/S9.png) record-player (1) @ west_corner<br>sketching-easel (3) @ east_wall<br>→ listen | [S9](../../../screenshots/studio-entertainment/replay/S9.png) record-player (1) @ west_corner<br>sketching-easel (3) @ east_wall<br>→ 无交互 |
| S10 | [S10](../../../screenshots/studio-entertainment/baseline/S10.png) meditation-cushion (3) @ east_wall<br>record-player (1) @ west_corner<br>pour-over-coffee (4) @ back_center<br>bedtime-table (2) @ east_corner<br>→ meditate → listen | [S10](../../../screenshots/studio-entertainment/replay/S10.png) record-player (1) @ west_corner<br>pour-over-coffee (4) @ east_wall<br>meditation-cushion (3) @ back_center<br>→ brew |
| S11 | [S11](../../../screenshots/studio-entertainment/baseline/S11.png) kitchen-prep-cart (1) @ west_corner<br>pour-over-coffee (2) @ east_wall<br>→ cook → brew | [S11](../../../screenshots/studio-entertainment/replay/S11.png) pour-over-coffee (2) @ east_wall<br>kitchen-prep-cart (1) @ west_corner<br>→ brew |
| S12 | [S12](../../../screenshots/studio-entertainment/baseline/S12.png) bookshelf (1) @ east_wall<br>writing_desk (2) @ desk<br>record-player (3) @ west_corner<br>hiking-kit (4) @ back_center<br>stretching-mat (5) @ east_corner<br>→ write | [S12](../../../screenshots/studio-entertainment/replay/S12.png) writing_desk (2) @ desk<br>bookshelf (1) @ east_wall<br>hiking-kit (4) @ west_corner<br>stretching-mat (5) @ back_center<br>→ write → write |

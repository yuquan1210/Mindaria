# 4B C · 导演回放

沿用[十二组原始观察](../studio-sports/replay.py)，按原顺序编号，另附各组反例。下表为 DeepSeek deepseek-v4-flash 两轮独立实测。提议括号内为证据序号，落位记录实际槽位，末列为剧本实际交互。点击组号查看完整 Dashboard。

| 基线 | 分支 | 导演提议与证据 | 落位 | 交互 |
|---|---|---|---|---|
| [S1](../../../screenshots/studio-pets/pre/S1.png) | — | laptop-dock[1]、dumbbell-rack[2]、running-shoes[3] | laptop-dock@east_wall、dumbbell-rack@west_corner、running-shoes@back_center | work |
| [S2](../../../screenshots/studio-pets/pre/S2.png) | — | laptop-dock[1]、tv-stand[4]、console-station[3] | laptop-dock@east_wall、tv-stand@west_corner、console-station@back_center | work、wind_down、play |
| [S3](../../../screenshots/studio-pets/pre/S3.png) | — | bookshelf[1]、plant_stand[2, 3] | bookshelf@east_wall、plant_stand@west_corner | 无 |
| [S4](../../../screenshots/studio-pets/pre/S4.png) | — | wall-bookshelf[1]、running-shoes[3] | wall-bookshelf@wall-books、running-shoes@east_wall | read |
| [S5](../../../screenshots/studio-pets/pre/S5.png) | — | wall-map[1]、bicycle[2] | wall-map@wall-left、bicycle@west_corner | plan、pack |
| [S6](../../../screenshots/studio-pets/pre/S6.png) | — | wall-map[1]、photography-kit[3] | wall-map@wall-left、photography-kit@east_wall | plan |
| [S7](../../../screenshots/studio-pets/pre/S7.png) | — | kitchen-prep-cart[1]、basketball-stand[2]、badminton-kit[3] | kitchen-prep-cart@west_corner、basketball-stand@east_wall、badminton-kit@back_center | cook、pack、pack |
| [S8](../../../screenshots/studio-pets/pre/S8.png) | — | kitchen-prep-cart[1] | kitchen-prep-cart@west_corner | cook |
| [S9](../../../screenshots/studio-pets/pre/S9.png) | — | record-player[1]、sketching-easel[3] | record-player@west_corner、sketching-easel@east_wall | 无 |
| [S10](../../../screenshots/studio-pets/pre/S10.png) | — | record-player[1]、pour-over-coffee[4]、meditation-cushion[3] | record-player@west_corner、pour-over-coffee@east_wall、meditation-cushion@back_center | brew、meditate |
| [S11](../../../screenshots/studio-pets/pre/S11.png) | — | kitchen-prep-cart[1]、pour-over-coffee[2] | kitchen-prep-cart@west_corner、pour-over-coffee@east_wall | cook、brew |
| [S12](../../../screenshots/studio-pets/pre/S12.png) | — | bookshelf[1]、record-player[3]、stretching-mat[5] | bookshelf@east_wall、stretching-mat@west_corner | 无 |
| — | [S1](../../../screenshots/studio-pets/replay/S1.png) | laptop-dock[1]、dumbbell-rack[2]、running-shoes[3] | laptop-dock@east_wall、dumbbell-rack@west_corner、running-shoes@back_center | work、work |
| — | [S2](../../../screenshots/studio-pets/replay/S2.png) | laptop-dock[1]、tv-stand[4]、console-station[3] | laptop-dock@east_wall、tv-stand@west_corner、console-station@back_center | work、wind_down、play |
| — | [S3](../../../screenshots/studio-pets/replay/S3.png) | bookshelf[1]、cat-tree[2] | bookshelf@east_wall、cat-tree@west_corner | read |
| — | [S4](../../../screenshots/studio-pets/replay/S4.png) | bookshelf[1]、dog-bed[2]、running-shoes[3] | bookshelf@east_wall、dog-bed@west_corner、running-shoes@back_center | read |
| — | [S5](../../../screenshots/studio-pets/replay/S5.png) | wall-map[1]、bicycle[2] | wall-map@wall-left、bicycle@west_corner | plan、pack |
| — | [S6](../../../screenshots/studio-pets/replay/S6.png) | wall-map[1]、photography-kit[3] | wall-map@wall-left、photography-kit@east_wall | plan |
| — | [S7](../../../screenshots/studio-pets/replay/S7.png) | basketball-stand[2]、badminton-kit[3] | basketball-stand@east_wall、badminton-kit@west_corner | pack、pack |
| — | [S8](../../../screenshots/studio-pets/replay/S8.png) | kitchen-prep-cart[1] | kitchen-prep-cart@west_corner | cook |
| — | [S9](../../../screenshots/studio-pets/replay/S9.png) | record-player[1]、sketching-easel[3]、sewing-station[4] | record-player@west_corner、sketching-easel@east_wall、sewing-station@back_center | 无 |
| — | [S10](../../../screenshots/studio-pets/replay/S10.png) | record-player[1]、meditation-cushion[3]、pour-over-coffee[4] | record-player@west_corner、meditation-cushion@east_wall、pour-over-coffee@back_center | meditate、listen |
| — | [S11](../../../screenshots/studio-pets/replay/S11.png) | kitchen-prep-cart[1]、pour-over-coffee[2] | kitchen-prep-cart@west_corner、pour-over-coffee@east_wall | cook、brew |
| — | [S12](../../../screenshots/studio-pets/replay/S12.png) | bookshelf[1]、writing_desk[2]、record-player[3]、stretching-mat[5] | bookshelf@east_wall、writing_desk@desk、stretching-mat@west_corner | 无 |

基线空房候选 44，S7 自动重试一次成功，S4 重试后仍有气泡契约错误，单独重跑成功。分支空房候选 46，S1–12 输入 3750–4178 字符。20 组导演（十二组、五组反例、旁观、合成笔记、真实库副本）及一篇笔记处理均一次成功。收紧证据和定稿后另跑 S3、S4、五组反例、旁观、合成笔记、真实库副本，共十组导演及一篇笔记处理，均无重试。每组再次生成均复用存档，模型零调用。

- S3 基线错选植架，分支选书架和猫爬架。S4 保留阅读和跑步，加狗窝。盲看可区分养猫与养狗，频次仍需看记忆。养鱼无素材。S3/4 首轮都先阅读，互动能力另由双件预览检查。复跑 S4 跑鞋和狗窝次序互换。
- 五组愿望、一次、他人、否定、停止及看猫视频和偶遇犬只均未落宠物件。合成笔记连续三个月喂猫、清猫砂及晚饭后遛狗，归入 life/daily，保留时间和动作，记忆支持两件。反例过滤依赖分句和词表，持续性仍由导演判断。
- [原场景](../../../screenshots/studio-pets/after/vault.png)版本 1、修订 1，书桌和茶桌与原导出一致。临时目录复制真实 scene_state，内存读取真实 memory，追加两条合成日常。[首轮脱敏结果](../../../screenshots/studio-pets/replay/vault.png)候选 44，输入 14239 字符，原两件和演化历史前缀保留，两件均引用新增证据。原库未写。首轮脚本在茶桌喝茶。
- 非宠物偏差仍有 S9 拼装模型误配缝纫机、数字绘画配画架，S12 播客提议唱机被拦截。S7 分支漏做饭，S11 仍用备餐车。本轮没有修改这些用途。满房用已有 19→20 件测试验证两件均不再提供，后续二十次仅更新行为。

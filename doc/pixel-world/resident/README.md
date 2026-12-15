# 居民四向动作 · 2026-12-15

[原正面](front.png)取自 main 0d4a1e0。[右侧与背面](turns.png)由 OpenAI ImageGen 参照原居民生成，左侧水平镜像。沿用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。在仓库根目录重导，无运行时依赖。

```sh
deps=$(mktemp -d)
npm install --prefix "$deps" sharp@0.34.5
NODE_PATH="$deps/node_modules" node doc/pixel-world/resident/export.cjs
python -m pytest tests/test_world_contract.py
python -m tests.world.facing_review
```

[导出脚本](export.cjs)按头部中心和鞋底对齐。单帧 16×24 逻辑像素，4× 对应 64×96，横排共 1024×96。每组依次为站立、两种跨步、交互。步间插入站立帧，角色每格仍走 0.27 秒。所有帧 alpha ≥128 的底边为 96，原四帧 RGBA 保持一致。放置校验继续使用原交互帧。

播放时按当前格间路段取朝向。地面物件的站点按契约总在占地下方，桌面沿用承托站点，墙面按站点中心到锚点的主轴取向。等待、冒泡沿用上一次方向，开头的等待沿用循环末方向。全程静止且无目标时朝下。

[完整视口](../../screenshots/resident-facing/)覆盖桌面 1200、窄屏 390、窄屏 DPR 2。八件房间中左右跨步和背面均清楚，书桌前头发遮挡椅背一部分，桌面和计时器可见。窄屏抬手较小，写作与泡茶使用同一姿势。另含真实存档逐字遮盖回放及 empty 离线示例。截图脚本需 Chrome、Playwright 和本机已有存档。

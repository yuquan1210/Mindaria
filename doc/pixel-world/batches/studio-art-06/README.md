# 工作室美术 06 · 最后七件地面物

2026-12-15。基线 main 5b812a3，codex/studio-art-review-06，~/.codex/worktrees/studio-art-06/mindraft。已保存[桌面](../../../screenshots/studio-art-06/before/desktop.png)、[窄屏](../../../screenshots/studio-art-06/before/narrow.png)和[高密度](../../../screenshots/studio-art-06/before/retina.png)基线。已按[固定上限](scale-contract.json)完成重导、独立复验和实时预览，用户已确认 c959a15 并授权合并 [PR #31](https://github.com/yuquan1210/mindraft/pull/31)。保持底边中心与原占地。对照书桌边缘、笔尖与椅脚空隙。

| ID、占地和动作 | 持续习惯、反例与替代边界 | 预期可见比例与辨识点 |
|---|---|---|
| bookshelf 2×1 read | 阅读，排除购书愿望，与墙架和阅读椅同用途 | 复验宽约书桌 69%，与桌近等高，两排书脊下为双抽屉 |
| plant_stand 2×1 tend | 养护，排除赏花，桌面盆栽需空桌位 | 宽约桌一半，高约桌 79%，叶冠占上六成，保留盆底脚隙 |
| seedling-tray 2×1 tend | 育苗，排除买成株，花架缺分格 | 比茶桌略窄，含牌近桌高，保留两排三列芽苗 |
| cleaning-caddy 2×1 clean | 定期打扫，排除洗衣，洗衣篮无喷瓶 | 比洗衣篮略小，提把高于瓶，布跨篮沿 |
| hiking-kit 2×1 pack | 徒步，排除通勤，地图只表规划 | 整套略窄于茶桌，包约居民六成高，靴顶低于包中线 |
| stretching-mat 3×2 stretch | 规律拉伸，排除观赛，坐垫缺展开面 | 与书桌等宽，左端卷边，练习面留空 |
| meditation-cushion 2×1 meditate | 静坐，排除一次疲劳，拉伸垫无圆座 | 底垫近茶桌宽、较矮，圆座约底宽六成，与脚凳近宽 |

## 复核结果

[桌面 1200×900](../../../screenshots/studio-art-06/after/desktop.png) · [390×860 DPR 1](../../../screenshots/studio-art-06/after/narrow.png) · [DPR 2](../../../screenshots/studio-art-06/after/retina.png) · [比例图](pixel-world-scale.png) · [4× 预检与哈希](pixel-world-preflight.txt)

[初导](../../../screenshots/studio-art-06/review-1/narrow.png)缩小五件后，篮把和包扣有断点，苗叶偏淡。[第二版](../../../screenshots/studio-art-06/review-2/desktop.png)略放大篮、苗盘和背包，四件小物改高质量采样，当时的紫色拉伸垫保留最近邻。独立复核者先盲看整房，认为左右平衡、中间留白足，建议突出清洁篮主瓶并减少鞋带碎亮点。[窄屏对照](../../../screenshots/studio-art-06/review-2/narrow.png)后采用青瓶橙喷嘴、较暗的补充瓶及双横鞋带，保留鞋口、鞋头和鞋底分界。横查其余五件，卷垫砖与巾、坐垫折巾均贴底，苗牌与盘相连，无须改动。三屏均无明显白边、漂浮或裁切。下表三对依次为桌面、窄屏和高密度的接近及交互。

| ID 与站点 | 逻辑画布 / PNG / 可见尺寸 | 制作检查 | 独立复核 | 完整视口 |
|---|---|---|---|---|
| bookshelf [13,10] | 26×38 / 104×152 / 23.5×34.25 | 与桌近等高，直边与书脊清楚，双脚分明 | 通过。经过遮左脚，使用遮抽屉，书排清楚 | [接近](../../../screenshots/studio-art-06/after/bookshelf-walk.png) [交互](../../../screenshots/studio-art-06/after/bookshelf-use.png) [接近](../../../screenshots/studio-art-06/after/bookshelf-narrow-walk.png) [交互](../../../screenshots/studio-art-06/after/bookshelf-narrow-use.png) [接近](../../../screenshots/studio-art-06/after/bookshelf-retina-walk.png) [交互](../../../screenshots/studio-art-06/after/bookshelf-retina-use.png) |
| plant_stand [10,10] | 21×34 / 84×136 / 17×27.25 | 叶冠近六成，叶脉比桌面纹理柔，盆脚清楚 | 通过。比书柜矮，使用挡盆架，叶冠完整 | [接近](../../../screenshots/studio-art-06/after/plant_stand-walk.png) [交互](../../../screenshots/studio-art-06/after/plant_stand-use.png) [接近](../../../screenshots/studio-art-06/after/plant_stand-narrow-walk.png) [交互](../../../screenshots/studio-art-06/after/plant_stand-narrow-use.png) [接近](../../../screenshots/studio-art-06/after/plant_stand-retina-walk.png) [交互](../../../screenshots/studio-art-06/after/plant_stand-retina-use.png) |
| seedling-tray [1,7] | 27×23 / 108×92 / 17×14.5 | 略窄于茶桌，六格与牌分开，窄屏芽叶细 | 通过。窄屏芽成绿点，使用保留右两列 | [接近](../../../screenshots/studio-art-06/after/seedling-tray-walk.png) [交互](../../../screenshots/studio-art-06/after/seedling-tray-use.png) [接近](../../../screenshots/studio-art-06/after/seedling-tray-narrow-walk.png) [交互](../../../screenshots/studio-art-06/after/seedling-tray-narrow-use.png) [接近](../../../screenshots/studio-art-06/after/seedling-tray-retina-walk.png) [交互](../../../screenshots/studio-art-06/after/seedling-tray-retina-use.png) |
| cleaning-caddy [13,4] | 20×21 / 80×84 / 13×14 | 与洗衣篮等宽略矮，提把连贯，黄布跨沿 | 复验通过。遮左下，窄屏喷嘴小，主要靠提手和挂布 | [接近](../../../screenshots/studio-art-06/after/cleaning-caddy-walk.png) [交互](../../../screenshots/studio-art-06/after/cleaning-caddy-use.png) [接近](../../../screenshots/studio-art-06/after/cleaning-caddy-narrow-walk.png) [交互](../../../screenshots/studio-art-06/after/cleaning-caddy-narrow-use.png) [接近](../../../screenshots/studio-art-06/after/cleaning-caddy-retina-walk.png) [交互](../../../screenshots/studio-art-06/after/cleaning-caddy-retina-use.png) |
| hiking-kit [13,7] | 32×29 / 128×116 / 17.5×16 | 包约居民六成高，双靴分开，提耳略高于包中线 | 复验通过。靴口近中线，鞋头清楚，使用挡左包，前景书柜遮脚 | [接近](../../../screenshots/studio-art-06/after/hiking-kit-walk.png) [交互](../../../screenshots/studio-art-06/after/hiking-kit-use.png) [接近](../../../screenshots/studio-art-06/after/hiking-kit-narrow-walk.png) [交互](../../../screenshots/studio-art-06/after/hiking-kit-narrow-use.png) [接近](../../../screenshots/studio-art-06/after/hiking-kit-retina-walk.png) [交互](../../../screenshots/studio-art-06/after/hiking-kit-retina-use.png) |
| stretching-mat [6,9] | 42×24 / 168×96 / 34×13 | 展开面长过居民身高，左卷边和右双线分开，使用遮住中间叶纹 | 复验见下文 | [接近](../../../screenshots/studio-art-06/after/stretching-mat-walk.png) [交互](../../../screenshots/studio-art-06/after/stretching-mat-use.png) [接近](../../../screenshots/studio-art-06/after/stretching-mat-narrow-walk.png) [交互](../../../screenshots/studio-art-06/after/stretching-mat-narrow-use.png) [接近](../../../screenshots/studio-art-06/after/stretching-mat-retina-walk.png) [交互](../../../screenshots/studio-art-06/after/stretching-mat-retina-use.png) |
| meditation-cushion [9,4] | 31×19 / 124×76 / 19×11.5 | 底宽近茶桌，圆座近椅座宽，紫色与青色拉伸垫分开 | 通过。窄屏折巾线合并，使用保留右半座和巾 | [接近](../../../screenshots/studio-art-06/after/meditation-cushion-walk.png) [交互](../../../screenshots/studio-art-06/after/meditation-cushion-use.png) [接近](../../../screenshots/studio-art-06/after/meditation-cushion-narrow-walk.png) [交互](../../../screenshots/studio-art-06/after/meditation-cushion-narrow-use.png) [接近](../../../screenshots/studio-art-06/after/meditation-cushion-retina-walk.png) [交互](../../../screenshots/studio-art-06/after/meditation-cushion-retina-use.png) |

## 来源和复现

[九张源图](source/)来自本机 Mindraft OpenAI ImageGen 记录，沿用[项目 CC0 1.0](../../../../dashboard/assets/README.md)，原提示未找回。包含未改动的书桌、阅读椅。以 alpha ≥ 96 取框，底部居中，最近邻可逐字节复现九张旧图。裁框、尺寸和局部色块见 [Swift 导出](export.swift)。保留所有旧选址轮廓，新增七张，共 33 张。未改清单、存档、候选、脚点及通用交互姿势。无业务模型请求。

24 间房 464 次候选比较一致，涉及保留轮廓的非承托物显示交叠均低于 8%。142 项 Python、15 项 Node 和 Chrome 800、1200 像素冒烟测试通过。Chrome 用 empty 合成库和示例数据验证[空房](../../../screenshots/studio-art-06/after/empty.png)、[16 件](../../../screenshots/studio-art-06/after/dense-narrow.png)、逐站行走、交互与气泡。两组实时预览分别核对七张图片字节和各站移动、停留。[真实库脱敏回放](../../../screenshots/studio-art-06/after/vault.png)只读加载 ~/Developer/notes-vault 的 v1 修订 1，与本地导出一致，状态字节未变。只有书桌和茶桌，七件由合成房覆盖。

在批次工作树根目录运行。两个预览分别开终端，第一组书柜至清洁篮，第二组徒步与两垫。

```sh
source ~/Developer/mindraft/.venv/bin/activate
export PYTHONPATH=.
b=doc/pixel-world/batches/studio-art-06
s=doc/screenshots/studio-art-06
tmp=$(mktemp -d)
git archive 5b812a3 scripts tests dashboard | tar -x -C "$tmp"
PYTHONPATH="$tmp" python "$b/review.py" "$s/before" --still
mkdir "$tmp/original"
swift "$b/export.swift" --original "$tmp/original"
for f in "$tmp/original/"*.png; do cmp "$f" "$tmp/dashboard/assets/$(basename "$f")"; done
swift "$b/export.swift"
python "$b/check_mat.py"
python -m scripts.check_sprite_scale --baseline "$tmp" --preview . --contract "$b/scale-contract.json" --output "$b"
python "$b/../studio-art-03/placements.py" "$tmp"
python "$b/review.py" "$s/after"
python -m pytest -q tests/ --ignore=tests/test_llm_real.py
node --test tests/world/*.test.mjs
python -m tests.world.browser_smoke --channel chrome --output "$tmp/smoke"
python "$b/preview.py"
python "$b/preview.py" --activity
```

### 用户复验要求 · a815adf 后

[同机位基线](../../../screenshots/studio-art-06/review-3/desktop.png)。书柜、花架保持内部比例和底边，缩小约一成。拉伸垫改为横向展开，短边卷起，空出练习区。保持原比例上限与选址。其余四件固定。

书柜从 26×38 减到 23.5×34.25，花架从 21×33.5 减到 19×30.5。书柜底部抽屉和盆底短脚仍分开。横查另外四件与居民、茶桌和洗衣篮的关系，保持 a815adf 原图。旧紫垫的砖和巾占用练习面，新垫从左侧短边展开，保留中心小叶纹和右端双线。横查冥想垫，配巾在圆座外侧，不占座面。

用内置 OpenAI ImageGen 生成[新源图](source/stretching-mat-v2.png)，沿用 CC0 1.0，[完整提示](source/prompt.txt)。首张中央透明，弃用。第二张导出时补实垫面两处半透明区域。[34×11 窄屏](../../../screenshots/studio-art-06/review-4/narrow.png)卷边太细，最终分段采样至 34×13，卷端占宽约 18%，保持底边和占地。对照[原窄屏](../../../screenshots/studio-art-06/review-3/narrow.png)与[新版](../../../screenshots/studio-art-06/after/narrow.png)。复跑上述检查和两组预览，旧版双家具选址轮廓新增归档，拉伸垫沿用原轮廓。

独立复验先盲看整房，认为桌柜平衡，青色垫面略平，窄屏两只参照篮内容物偏密。对照三版、三视口与交互后三件通过。书柜与含灯书桌近等高，窄屏书脊标签成亮点，层架边线完整。花架比柜窄，盆纹简化，使用遮脚留叶冠。拉伸垫扣除卷端后仍长于居民身高，窄屏卷边可与门垫区分，交互遮中间叶纹。仍为垫前通用手势。

### 第二次复验 · d657390 后

[桌面基线](../../../screenshots/studio-art-06/review-5/desktop.png) · [窄屏基线](../../../screenshots/studio-art-06/review-5/narrow.png)。花架再缩约一成，保持盆脚落点。瑜伽垫维持 34×13，检查叶纹附近的矩形底色残留，其他五件不变。

花架从 19×30.5 调至 17×27.25，高度约为书柜的八成，保留叶片分层和架脚间隙。上一版保留了叶纹所在 24×39 导出像素矩形的源图底色和半透明像素，周围却使用统一底色。改为提取深色叶片并左右对称采样。垫面内部只有 118 个深色叶纹像素及统一的不透明青色底。运行 [check_mat.py](check_mat.py) 对照[旧 PNG](../../../screenshots/studio-art-06/review-5/stretching-mat.png)，确认该矩形外逐像素不变，包含卷边、右端双线及外轮廓。横查本批其他物件，手工简化过的喷瓶和靴子均无保留矩形底色的处理。

独立盲看先指出房间右侧密度和两只篮子在窄屏的细节，属固定参照与布局观察。三视口及走近、交互复验两件通过。花架与育苗盘同宽，叶片、盆口和脚点清楚，窄屏盆纹合并，照料时挡住部分盆身。垫面各视口均无方框，窄屏叶纹缩为深色小标记，使用时被挡，卷边仍可读。重新验证两组预览及上述自动化、真实存档和选址检查通过。2026-12-15 用户验收七件，全目录 37/37 完成，无延期。

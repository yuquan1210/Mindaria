<p align="center">
  <img src="doc/screenshots/readme/mindaria.svg" width="306" alt="Mindaria">
</p>

<p align="center">
  <strong>A little world made of you.</strong><br>
  一个由你构成的小世界。
</p>

<p align="center">
  <a href="#先逛逛示例小屋">体验示例</a> ·
  <a href="#用自己的笔记">用自己的笔记</a> ·
  <a href="doc/USAGE.md">使用手册</a> ·
  <a href="doc/README.en.md">English</a>
</p>

**Mindaria 把你的 Markdown 笔记变成一间会慢慢变化的像素小屋。** 你照常用 Obsidian 或其他编辑器写日记。每次分析后，AI 从笔记里发现的习惯，可能变成屋里的一件物品，或是小人正在做的事。

<p align="center">
  <img src="doc/screenshots/readme/studio.gif" width="640" alt="像素小人走到窗边写日记，屋里有吉他、绿植和一双跑鞋。小屋下方的观察提到了上个月的跑步记录。">
</p>

## 一双跑鞋，两篇日记

四月，你写下「今天只跑到桥头」。五月，你记下了河对岸一家面包店的可颂。把两篇日记放在一起，你才发现，**上个月的终点，已经成了今天的半路。**

- **小屋**里也许多了一双跑鞋。点一下圆箭头，看看今天会翻到哪段旧事。
- **笔记本**把同一篇日记里的不同话题分段整理。顺着「相关笔记」，可以读到这件事的前因后续。
- **关系图**里，每个点是一篇笔记。点一条线，看看两篇记录为什么相连。
- **观察室**里有 AI 的观察和成长时间轴。你可以对照自己的记录，看看哪些判断符合你的感受。

<p align="center">
  <a href="doc/screenshots/readme/note.png"><img src="doc/screenshots/readme/note.png" width="43%" alt="日间笔记本里，《桥那头的面包店》下方列出了相关笔记《今天只跑到桥头》"></a>
  <a href="doc/screenshots/readme/graph.png"><img src="doc/screenshots/readme/graph.png" width="43%" alt="夜间关系图里，选中的连线解释了两篇跑步日记的关系"></a>
  <br><sub>画面使用虚构日记演示。小屋中的物件目前仅供观察。</sub>
</p>

## 先逛逛示例小屋

准备好 **Python 3.10+** 和 Git，在 macOS 或 Linux 终端运行以下命令。示例自带笔记，无需 API key，也不会读取你的笔记库。

```bash
git clone --depth 1 https://github.com/yuquan1210/mindaria.git
cd mindaria
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m tests.world.studio_preview
```

打开终端打印的本机地址，点「进入小屋」。用左下角的圆箭头翻两页，再点「看这两段」，读读一张报名表背后的两篇笔记。按 **Ctrl+C** 退出示例。

## 用自己的笔记

第一次安装？先执行[上面的前五条命令](#先逛逛示例小屋)，最后一条演示命令可以跳过。

Mindaria 在本机保存数据，原始 Markdown 始终只读。**分析会把笔记、记忆和相关段落发送给你选择的模型服务，可能产生费用。** 建议先用一个单独的文件夹试一两篇。

1. 在笔记库的 `raw_notes/` 下直接放入 `.md` 文件。默认跳过少于 20 个字符的草稿，不扫描子目录。
2. 在 [config.yml](config.yml) 中把 `notes_vault_path` 设为包含 `raw_notes/` 的目录。按[配置指南](doc/USAGE.md#配置笔记目录与模型)设置模型和 API key，支持 DeepSeek、Kimi、OpenAI 和 Anthropic。
3. 在刚才的终端运行 `python run.py`。它会处理所有符合条件的新笔记，随后打开小屋。

以后写完新笔记，再运行一次 `python run.py`。只想回来看看时，用 `python run.py --dashboard`，无需调用模型。

[常用命令](doc/USAGE.md#常用命令) · [数据与备份](doc/USAGE.md#数据与处理约定) · [常见问题](doc/USAGE.md#常见问题) · [产品愿景](doc/Mindraft.md#1-产品愿景) · [开发路线](doc/pixel-world/PLAN.md#roadmap)

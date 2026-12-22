<p align="center">
  <img src="screenshots/readme/mindaria.svg" width="306" alt="Mindaria">
</p>

<p align="center">
  <strong>A little world made of you.</strong>
</p>

<p align="center">
  <a href="#try-the-demo">Try the demo</a> ·
  <a href="#use-your-own-notes">Use your own notes</a> ·
  <a href="../README.md">简体中文</a>
</p>

**Mindaria turns your Markdown notes into a little pixel room that changes with your life.** Keep writing in Obsidian or your usual editor. When you run an analysis, AI looks for recurring habits in your notes. Those habits shape the room and what its tiny resident does.

<p align="center">
  <img src="screenshots/readme/studio.gif" width="640" alt="A tiny resident walks to a desk and writes in a room with a guitar, a houseplant and running shoes. Below, an observation connects two runs.">
</p>

## A pair of shoes and two journal entries

In April, you wrote about turning back at the bridge. In May, you wrote about croissants from a bakery across the river. Read those entries together and you might notice that **last month’s finish line is now your halfway point.**

- In the **room**, a pair of running shoes might appear. Flip a page to rediscover an old entry.
- The **notebook** groups passages by topic and links you to related entries, even when they were written weeks apart.
- On the **graph**, select a line to see why two notes are connected.
- In the **observatory**, compare the AI’s impressions with your own recollections and explore a timeline of your notes.

<p align="center">
  <a href="screenshots/readme/note.png"><img src="screenshots/readme/note.png" width="43%" alt="The bakery entry links back to the earlier run to the bridge."></a>
  <a href="screenshots/readme/graph.png"><img src="screenshots/readme/graph.png" width="43%" alt="The graph in night mode explains how the two entries are related."></a>
  <br><sub>These screenshots use fictional entries. The interface is in Chinese. Room objects are currently for viewing only.</sub>
</p>

## Try the demo

You’ll need **Python 3.10+** and Git. Run these commands in a macOS or Linux terminal. The demo uses sample notes, needs no API key, and leaves your vault untouched.

```bash
git clone --depth 1 https://github.com/yuquan1210/mindaria.git
cd mindaria
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m tests.world.studio_preview
```

Open the local URL printed in the terminal and choose **进入小屋** (enter the room). Use the circular arrow twice, then **看这两段** (view both passages) to explore two notes about a signup form. Press **Ctrl+C** in the terminal to stop the demo.

## Use your own notes

If you skipped the demo, run the [first five commands above](#try-the-demo) to install Mindaria.

Mindaria stores its data locally and treats your original Markdown as read-only. **Analysis sends notes, memory, and related passages to your chosen model provider and may incur charges.** Try one or two notes in a separate folder first.

1. Place your Markdown files directly in `raw_notes/` inside your vault. Subfolders and drafts under 20 characters are skipped by default.
2. In [config.yml](../config.yml), set `notes_vault_path` to the folder **containing** `raw_notes/`. Choose a matching `llm_provider` and `llm_model`. Export the provider’s API key in the same terminal. The default is DeepSeek (`DEEPSEEK_API_KEY`). Kimi, OpenAI and Anthropic are also supported. For Anthropic, install `anthropic` first.
3. Run `python run.py` to process all eligible new notes and open your room. Run it again when you have new notes.

To revisit your room without making model calls, use `python run.py --dashboard`.

[Configuration and API keys](USAGE.md#配置-api-key) · [Commands](USAGE.md#常用命令) · [Troubleshooting](USAGE.md#常见问题) (in Chinese)

# Empty studio · 2026-12-13

Baseline main a22f9a6 at ~/Developer/mindraft. Branch codex/empty-studio in
~/.codex/worktrees/empty-studio/mindraft. Remove fixed upper-left shelf and middle
window, keep both outside windows, all curtains, trim, floor and mat. Start new rooms
empty. Preserve existing saves, character, catalog IDs and evolution.
Replace the 41×27 baked shelf with wall-bookshelf for books kept within reach.
Use read at the upper-left wall, no floor footprint. The revised shelf measures 23×15 logical pixels. Its single mount allows
23 pixels of display width while retaining the saved one-tile anchor record.
Source in source/, exports in dashboard/assets/, evidence in doc/screenshots/empty-studio/.

**Last verified** · shared scale check, independent review, live director, desktop,
narrow and high-DPI Chrome, real save and offline regressions passed.
**Accepted 2026-12-13** · The owner approved the empty studio and the 23×15
wall shelf after two size revisions. No deferrals. Review duration unavailable.
**Delivery** · [Draft PR #23](https://github.com/yuquan1210/mindraft/pull/23) opened against main. Awaiting merge.

## Reproduction

Both source PNGs were edited with OpenAI ImageGen using a22f9a6 studio.png
as reference and transparent backgrounds. Exact prompts have the same stem.
Source and exported art are dedicated under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
The export takes plaster from the generated room and matches the original wall
palette inside two masks, carrying adjacent wood trim over the old brackets.
The shelf crop (252,196), 1032×667, becomes 92×60 with a 150 alpha cutoff and
no padding. Runtime anchor (24,26), station (1,3), interaction read.
The station is added only when free and reachable. A blocked point suppresses
the candidate. The independent reviewer confirmed zero changed pixels outside
the repair areas. The plant is more prominent than individual books at 390px.

Run from the branch root with requirements.txt, pytest, Pillow, Playwright and Chrome.
Use the shared checker in this branch and the approved baseline for references. The optional director call
uses the configured API with synthetic memory and a temporary vault.

```sh
B=$HOME/Developer/mindraft
W=$PWD
D=doc/pixel-world/batches/empty-studio
E=doc/screenshots/empty-studio
T=$(mktemp -d)
git show a22f9a6:dashboard/assets/studio.png > "$T/original.png"
npm install --prefix "$T" sharp@0.35.6
NODE_PATH="$T/node_modules" node "$D/export.cjs" "$T/original.png"
python -m scripts.check_sprite_scale --baseline "$B" --preview "$W" --contract "$W/$D/scale-contract.json" --output "$W/$E"
python -m pytest tests/ --ignore=tests/test_llm_real.py -q
node --test tests/world/*.test.mjs
python pixel_world_preflight.py
python -m tests.world.browser_smoke --channel chrome --output "$T/smoke"
PYTHONPATH=. python "$D/preview.py"
PYTHONPATH=. python "$D/director.py"
```

## Results

- [Scale report](../../../screenshots/empty-studio/pixel-world-preflight.txt) PASS.
  23×15 visible, ratios .885/.395 against .89/.40. Sheet uses Arial for ×
  with identical checker report. Previous source retained.
- 119 Python, 15 Node, thread tray preflight and Chrome 800/1200 smoke passed.
  Tests cover blocked or occupied mounts, furniture prerequisites, old and
  new history replay, repeated inputs and unavailable images.
- [Full screenshots](../../../screenshots/empty-studio/) from the normal Dashboard.
  Empty fixture and synthetic shelf-only scene each at 1200×900, 390×860 and 390×860 DPR 2.
  Independent reviewer passed the empty room and the shelf above the resident at
  4.6s, after a 12-tile walk. Replay with --serve empty (8744) or --serve shelf (8745)
  appended to the preview.py command. The real ~/Developer/notes-vault save
  replayed unchanged on an isolated copy with no calls. saved-desktop masks
  every non-whitespace character of scene text and uses synthetic summaries.
- DeepSeek deepseek-v4-flash, one synthetic nightly reading habit. Two development
  runs failed after one retry each (invalid interaction, then mismatched shelf and
  extra field). The final prompt distinguishes the wall shelf and floor bookcase.
  One call, zero retries, selected wall-bookshelf, walked to at_wall_books and
  used read. Repeat input made no call. Public scene v1 and manifest 2.0.0 remain
  compatible. Internal state v1 retains its original furnished baseline, v2 starts empty.

Owner revision — the 16×10.25 visible shelf in 9623982 was too small.
The revised contract was set before re-export at 20×13 (25% wider).
The anchor and reading station stay fixed. Both validators then rejected a 21px
sprite. The original room PNG and empty and saved captures are byte-identical.

Revision review PASS. Independent reviewer checked the full desktop, narrow
and DPR 2 captures, then measured the sprite and verified its hash. Colored
spines are clearer beside the plant and the shelf clears the trim, curtains
and resident. No further corrections requested by reviewer.

Second owner revision — 20×13 improved readability but still felt small.
Before export set 23×15 (+15% width), under 89% width and 40% height of
the full bookcase, to keep the single shelf smaller than the freestanding
unit and within the plaster. Check resolution and cohesion at actual sizes.

Second revision PASS. The 92×60 PNG was sampled directly from the high-resolution
source at the room's 4× density. No translucent edge pixels. Both validators
reject 24px. The independent reviewer checked all three shelf views and found
no halo or clipping. Warm wood matches the furniture, teal echoes the curtains
and foliage picks up the garden colors. Individual leaves partly merge at 390px
DPR 1. The books and brackets resolve clearly on desktop and DPR 2.
Added a synthetic comparison with desk and tea using the placement resolver.
See furnished-{desktop,narrow,retina}.png or run preview.py --serve furnished
(port 8746). The empty and legacy screenshots and background remain unchanged.
The [visual review checklist](../../WORKFLOW.md#in-room-visual-review) uses these captures as the approved example.

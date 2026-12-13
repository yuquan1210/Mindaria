# Music practice · 2026-12-13

Baseline main c9f3584 at ~/Developer/mindraft (workflow and checker local there).
Branch codex/music-practice at ~/.codex/worktrees/music-practice/mindraft.
The guitar and keyboard leave drum practice, bowed strings and harp practice unrepresented.
Keep v2, existing floor surface resolver, station and play verb. Each instrument stands
on its own feet and needs clear floor space. No wall or desk mount required.

| ID | use | minimum footprint | visible limits in scale-contract.json |
|---|---|---|---|
|practice-drums|rhythm practice|3×2|compact kit narrower than keyboard, cymbals no higher|
|cello-stand|bowing practice|1×1|guitar height, allowance for wider bouts|
|floor-harp|finger picking|2×1|below guitar scroll, wider triangular soundboard|

Source PNGs and prompts in source/, exports in dashboard/assets/, evidence in doc/screenshots/music-practice/.

**Owner acceptance · 2026-12-13** — approved practice-drums, cello-stand and
floor-harp together. No deferrals or owner-reported defects. Review duration unavailable.

**Last verified** · final scale PASS, saved-scene replay, live director, Chrome and
independent review complete. Staged PNG hashes matched the reviewed report before delivery.
**Delivery** · pushed 3a677a0 and opened [draft PR #22](https://github.com/yuquan1210/mindraft/pull/22) against main. Awaiting merge.
On resume compare git index hashes to [report](../../../screenshots/music-practice/pixel-world-preflight.txt)
and check the baseline. Workflow and checker were uncommitted in main and left there.

## Production

Original OpenAI ImageGen art for Mindraft, dedicated under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
Each source/<id>.png has its exact prompt in the matching .txt. All used transparent
backgrounds and doc/screenshots/pixel-world-option-a/furniture-scale.png as reference.
Drums calibrated first against keyboard, retaining separate cymbals and feet.
Pillow 13.0.0 export.py crops at alpha ≥128, Lanczos fits aspect, alpha ≥112 becomes
opaque, then trims and bottom-centers at 4×. Crop boxes (exclusive right and bottom)
in table order are (209,185,1216,920), (128,90,698,1775), (154,127,848,1472).
First string exports exceeded guitar height fractions (1.021 and .965).
Same sources re-exported with 140 and 132 PNG px height caps, unchanged contract.
The checker uses alpha >8. Its default font lacked ×, so labels.py reuses its
sheet routine with Arial, requiring an identical report. No runtime changes.

## Independent review and captures

[Full viewports](../../../screenshots/music-practice/) use the ordinary Dashboard
with synthetic summaries and data/scene.json. Each ID names its own three-second
play stop, 1.2s into the interaction. Suffixes desktop 1200×900, narrow 390×860,
retina 390×860 at DPR 2. Preset slots reserve the entire rectangle. Minimum
footprints above apply to dynamically allocated floor positions. The resident
keeps the existing forward-facing pose, overlapping the lower edge from in front.

| ID and evidence | preset, contact in logical px, station | independent review |
|---|---|---|
|[practice-drums](../../../screenshots/music-practice/practice-drums-desktop.png) · [narrow](../../../screenshots/music-practice/practice-drums-narrow.png)|west_corner 3×2, (56,160), [3,10]|PASS 36×26.25. Feet grounded, teal toms and cymbals distinct.|
|[cello-stand](../../../screenshots/music-practice/cello-stand-desktop.png) · [narrow](../../../screenshots/music-practice/cello-stand-narrow.png)|back_center 3×2, (120,80), [7,5]|PASS 11.75×35. Narrower than guitar, readable waist and scroll, cradle behind resident.|
|[floor-harp](../../../screenshots/music-practice/floor-harp-desktop.png) · [narrow](../../../screenshots/music-practice/floor-harp-narrow.png)|east_wall 2×2, (192,80), [11,5]|PASS 17×33. Flat base, open triangle and strings clear at offset station, clears tea table.|

Reviewer inspected six direct captures first, then final files, hashes, sheet
and live scene. No sprite fixes requested. Clarified slot sizes and repaired
label font. See [paths](../../../screenshots/music-practice/routes.txt).

## Reproduce from isolated checkout

Use a local venv with requirements.txt, pytest, Pillow, Playwright and installed Chrome.
Run preview before release. The director command separately incurs a real API call.

```sh
B=$HOME/Developer/mindraft
W=$PWD
D=doc/pixel-world/batches/music-practice
E=doc/screenshots/music-practice
export PATH="$W/.venv/bin:$PATH"
python "$D/export.py"
(cd "$B" && python -m scripts.check_sprite_scale --baseline "$B" --preview "$W" --contract "$W/$D/scale-contract.json" --output "$W/$E")
PYTHONPATH="$B" python "$D/labels.py"
python -m pytest tests/ --ignore=tests/test_llm_real.py -q
node --test tests/world/*.test.mjs
python -m tests.world.browser_smoke --channel chrome --output /tmp/music-smoke
PYTHONPATH=. python "$D/replay.py"
PYTHONPATH=. python "$D/preview.py" --verify
PYTHONPATH=. python "$D/director.py"
PYTHONPATH=. python "$D/preview.py" --serve
```

116 Python, 14 Node, Chrome 800/1200 smoke including fallback passed.
Used installed Chrome because cached headless Chromium was a different build.
Preview serves a temporary Dashboard copy and empty fixture vault at
http://127.0.0.1:8743/. Verified nine full viewport captures, station paths,
occupied slot exclusion, play and return. [Existing save](../../../screenshots/music-practice/saved.png)
uses isolated ~/Developer/notes-vault/.mindraft/scene_state.json, zero model
calls and one mask per non-whitespace character. Fixed responses on a separate
copy added drums, cello, harp one per revision via automatic placement
(west_corner, east_wall, back_center). Old props, character and history retained,
cache hit on each repeat and original save byte-identical. No raw notes touched.

DeepSeek deepseek-v4-flash scene_director, two synthetic samples, three calls.
First evening drum habit returned an empty required string even after one retry.
No state published. Second added the spoken reminder 稳住节拍, selected
practice-drums at west_corner with eight seconds of play, zero retries,
repeat cache hit. The director script reproduces the second input.
The preview combines three resolved additions to compare the instruments.
Production still adds at most one per update.

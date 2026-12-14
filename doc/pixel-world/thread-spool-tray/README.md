# Thread spool tray handoff

[Studio art 03](../batches/studio-art-03/README.md) supersedes the original export below. The current preflight uses Swift on macOS for --export and measures the 4× PNG against the revised notebook.

The selected source is revision 1 of a 1685 × 934 transparent master generated with the built-in OpenAI ImageGen tool for Mindraft. The [source master](../../../dashboard/assets/source/thread-spool-tray-src.png) and [runtime sprite](../../../dashboard/assets/thread-spool-tray.png) use the project’s [CC0 1.0 dedication](https://creativecommons.org/publicdomain/zero/1.0/).

## ImageGen prompt

> Use case stylized-concept. Create one transparent high-resolution master image for the Mindraft pixel game, a single small walnut tray with a low rectangular rim, one small spool of pale thread and a short loose thread tail. Orthographic top-down three-quarter view, neutral indoor light, crisp one-logical-pixel dark brown outline, muted walnut and warm ivory thread with contrast against a teal desk blotter (the blotter is not part of the image). Design explicitly as an 11 column by 6 row pixel grid, each pixel a perfectly flat uniform color square. The tray should fill that wide 11:6 rectangle, with at least the top left and top right corners transparent. A few broader blocks of light thread in the middle should read clearly after nearest-neighbor sampling to 11×6. Minimal palette, no extra detail. Magnify the tiny sprite to a crisp high-resolution master, centered on genuine alpha transparency with ample transparent exterior margin. No desk, no other objects, no cast shadow, no text, no frame, no gradients, no antialiasing.

## Export and placement

Crop the RGBA master to `[248, 162, 1438, 835]` using a right- and bottom-exclusive rectangle. Sample to 10 × 6 with nearest neighbor and assign alpha 0 below 128 and 255 otherwise. Place the 10 × 6 silhouette on an 11 × 6 transparent canvas with one clear column on the right, then enlarge 4× with nearest neighbor. The measured 10-pixel silhouette is 1.026× the notebook’s visible 9.75-pixel width against the approved 1.10× cap. The runtime file is 44 × 24, 8-bit RGBA with four transparent corners. The export preserves the sampled RGB values and performs no color profile conversion.

The catalog entry uses the handoff's default `sew` interaction. The synthetic fixture uses `studio-option-a` and mounts the tray to `desk-surface` at `[64, 74]`, hosted by `prop-desk`. The resident starts at `entrance` and walks seven tiles to `at_desk`. The fixture includes a reading chair in `west_corner`, the tea table in `tea` and a bookshelf in `east_wall` for silhouette checks. The current Dashboard plays its shared interaction frame for `sew`.

The mount accepts one catalog prop at a time. The preflight checks the tray, notebook and timer as individual occupants and verifies that both scene validators reject the combined fixture. The desk supports the full bottom edge of the tray. Its upper rim projects above the rear desk edge at the existing mount coordinates.

## Reproduce in an isolated checkout

With the project dependencies, Pillow, Playwright, and Chrome installed, run from the repository root.

```sh
python pixel_world_preflight.py --export
python pixel_world_preflight.py 2>&1 | tee dashboard/data/thread-spool-tray-preflight/pixel-world-preflight.txt
python -m tests.world.thread_spool_tray_preview 2>&1 | tee dashboard/data/thread-spool-tray-preflight/raw-verification.txt
```

The preflight generates the strip and synthetic scene variants in the ignored Dashboard data directory. The browser captures the actual Dashboard renderer using an empty temporary vault and fixture data. Its comparison view uses the [existing Dashboard framing](../../screenshots/option-a-prop-pilot/prop-pilot-1200.png).

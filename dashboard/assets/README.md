# Mindraft Option A room art

The original Option A studio, resident, furniture, and habit sprites were generated for Mindraft using OpenAI ImageGen and sized to Mindraft's tile grid. The artwork is published under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

The room is 256 × 192 logical pixels. The character sheet has sixteen 16 × 24 logical frames laid out horizontally in four groups (down, right, up, left). The optional `facing_offsets` in the manifest select the group, with all animations relative to its first frame. Sheets without offsets keep their original frame indices. [Resident sources and export](../../doc/pixel-world/resident/README.md). The manifest's `sprite_scale` is 4, so the room PNG is 1024 × 768 and each character frame is 64 × 96. Prop PNGs also use four times their listed dimensions. The renderer uses the logical dimensions for placement and the PNG dimensions for drawing.

Use the resident and the approved furniture as scale references when preparing new props. The logical sprite bounds are 34 × 35 for the writing desk, 19 × 14 for the tea table and set, 22 × 25 for the reading chair, and 26 × 38 for the bookshelf. [See them on the same floor line in the Dashboard renderer](../../doc/screenshots/pixel-world-option-a/furniture-scale.png).

Option A uses manifest compatibility version 2.0.0 and the v1 JSON schema. Floor props include a width and depth in tiles for placement on free floor space. The room manifest defines wall and tabletop mounts in logical pixels. The tabletop mount references its host prop and shares its interaction station.

Additive prop releases can retain the compatibility version. The scene history records newly allocated slots, which lets older scenes acquire new placement types during normal analysis. Changing an existing slot or room layout requires an explicit compatibility plan.

The first prop pilot adds a reading footstool, desk timer, and wall map to the catalog. Their ImageGen source PNGs, prompts, and reproducible 4× export settings use the same CC0 1.0 dedication as the other Option A artwork. [Prop pilot sources and export guide](../../doc/pixel-world/option-a-prop-pilot/README.md)

The music practice batch uses the existing floor slots and `play` interaction.
[Source art, CC0 license, scale contract and export steps](../../doc/pixel-world/batches/music-practice/README.md)

The empty studio keeps both outside windows and all four curtains. The small
`wall-bookshelf` uses the upper-left wall mount. The floor `bookshelf` remains
a separate asset. See the [art sources, CC0 dedication and export instructions](../../doc/pixel-world/batches/empty-studio/README.md).

[Studio art 01](../../doc/pixel-world/batches/studio-art-01/README.md) supersedes
the pilot exports for the timer and footstool, plus coffee, notebook and tea table.
The optional same-name PNGs in `placement/` preserve the pre-revision alpha
masks for server-side placement only. Keep them at the manifest canvas size.
The renderer still loads only the display files in this directory. Check actual
display overlap separately when revising art. Changing a placement mask requires
a placement review.

[Studio art 02](../../doc/pixel-world/batches/studio-art-02/README.md) revises
five floor props. [Studio art 03](../../doc/pixel-world/batches/studio-art-03/README.md)
revises the desk plant, spool tray, calendar, map and photo. It also supersedes
the Batch 01 footstool export at a smaller visible size. Use the batch
exporters for these sprites. Both batches preserve the original placement masks.

[Studio art 04](../../doc/pixel-world/batches/studio-art-04/README.md) includes
the revised instruments and supersedes the Batch 02 record player.
[Studio art 05](../../doc/pixel-world/batches/studio-art-05/README.md) covers
the easel, watercolor set, sewing station, knitting basket, chess table,
laptop dock and baking station. Both batches retain the original placement masks.

[Studio art 06](../../doc/pixel-world/batches/studio-art-06/README.md) covers
the bookcase, plant stand, seedling tray, cleaning caddy, hiking kit, stretching
mat and meditation cushion. The exporter retains the original placement masks
and uses the new mat source for display. The batch includes a pixel check for
the leaf motif and surrounding foam.

[Sports batch](../../doc/pixel-world/batches/studio-sports/README.md) adds five original CC0 sprites from hand-authored SVG masters, using floor placement and the existing pack interaction.

[Entertainment batch](../../doc/pixel-world/batches/studio-entertainment/README.md) adds two original CC0 floor sprites with hand-authored SVG masters. The television and console use independent 2×1 placements.

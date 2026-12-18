# Pixel world item batches

Use this workflow for new items and for changes to existing art, dimensions,
sampling or placement. For a revision, repeat the affected checks and review.
The coding agent owns the batch from the first draft through release
verification. The owner sees one finished batch after independent review.

Check the [engineering handoff](HANDOFF.md) for the current scope and the
[catalog](CATALOG.md) for accepted versions. Examples here are historical.
For changes to the surrounding Dashboard UI, use the [UI workflow](../dashboard/WORKFLOW.md).

### Scene compatibility

- Follow the [studio plan](PLAN.md) for independent, ongoing habits the room
  has yet to express. One director call may propose multiple items. Recompute
  placements after each success, skip blocked candidates, validate the batch
  and save once. Behavior can still change if nothing fits. The 18-item room
  is a density example, never a cap.
- As the catalog grows, check the director input size. Filter by evidence,
  footprint, anchors and reachability. Load only the images the scene uses.
  Test occupied slots, evidence matching, reachable stations and fallback
  behavior when changing the layout or director.
- Keep the manifest version for compatible additions. Preserve published IDs,
  interactions and scene history. Test changes to rooms, slots, collision
  footprints or saved references against old saves before migration. On
  failure retain the original state and report why. Only use `--reset-world`
  when the owner explicitly requests a fresh scene. Retain notes, analysis
  and memory.
- Count an item as delivered only after runtime export, manifest registration
  and in-room verification. Concept approval alone leaves these steps open.

## 1. Plan a small, related batch

Read the [studio plan](PLAN.md) and [habit catalog](CATALOG.md) first.
For each proposal record the habit, a counterexample, an existing substitute,
and the gap that remains. Check the manifest for a compatible placement.
Route spacing problems to placement review and unclear actions to behavior
review. Prefer items with a distinct use, a compatible placement, and an
existing interaction. Start with **five to eight related items** for a familiar
family. For a new family, produce one representative item first and calibrate
the other items against it after internal review. Include that example in the
same final owner review. Proceed with reversible assumptions inside the
approved scope and record the decisions for that review.

The coordinator records the batch in
`doc/pixel-world/batches/<batch-id>/README.md` on the batch branch. Record the
goal, approved baseline commit, worktree and branch, output locations, latest
completed step, and next action. List every item with its stable ID, use, slot
or footprint, interaction, and comparison sprite. Use the current room's
approved camera, palette, and art proportions. Carry unresolved taste or
catalog choices into the final owner review as explicit choices.

Save `scale-contract.json` beside the batch record before generating art. Use
one entry per candidate with `canvas` in logical pixels, `reference` as an
existing catalog ID or `resident`, and `max_width_ratio` and
`max_height_ratio` for the visible sprite. Derive the bounds from the nearest
approved example in the same family. Keep the limits fixed during production
and document the reason for any requested change in scope.

Use the [approved scale sheet](../screenshots/pixel-world-option-a/furniture-scale.png)
and original 37 items as style references. Keep the orthographic top-down view,
neutral room colors and crisp pixel edges. Check the [asset guide](../../dashboard/assets/README.md)
and [manifest](../../dashboard/assets/assets_manifest.json) for current dimensions.
The 16×12 grid uses 16 logical pixels per tile, a 16×24 resident frame and a
1024×768 room PNG at 4×. Use footprints and paths for floor placement, room
anchors for walls and tabletops, and foot points for depth. Compare usable
surfaces and seat heights on the same ground plane at Dashboard display size.

### First export review

Before editing, save a furnished Dashboard baseline with the resident, the
writing desk and the closest approved peer in view. Use the same room,
camera, action time and viewport for the first export. Check each candidate
as soon as it is available, before finishing the rest of the batch.

| Record per ID | What to check |
| --- | --- |
| Scale peer and intended size | State the expected visible width and height relative to the peer, including what may legitimately extend above it. Compare the base, support and equipment separately. Tie the contract ceilings to that intent. A self-reference only checks change from the old version. |
| Recognition at normal zoom | Name one feature needed to recognize the object. Compare the occupied and bare host for mounted items. Check desktop and narrow DPR 1 first, then narrow DPR 2. If only the enlarged sheet or high-density view makes the object recognizable, revise it. |
| Edge clarity against the writing desk | Compare the desk edge, pen diagonal and leg gaps with the candidate's straight edges, curves, diagonals and feet. Look for intermittent outlines, pale fringes, merged gaps and details lost against the background. Use approved pieces as fixed visual references. |
| Detail and internal proportions | Compare fine lines and highlights with the desk at normal zoom. Identify a landmark to preserve before simplifying the art. Check it again after export. See [the cello comparison](#studio-art-04-checks). |
| Fit in the room | Does the item draw undue attention, crowd its host or disappear into nearby colors? Compare the parts that matter for use, such as free writing area or inner seat width. |
| Decision | Producer and reviewer each record size, clarity and fit with screenshot links. Fix a wrong relative size, broken silhouette or missing identity cue before owner review. Record secondary detail loss, such as barely visible decoration on an otherwise clear teapot. |

Use [Studio art 01](batches/studio-art-01/README.md) to calibrate judgment.
The [first coffee setup](../screenshots/studio-art-01/review-1/notebook-desktop.png)
measured 24×20.5 against a tea table of 18.75×14. It passed permissive
ceilings but dominated its peer. The [approved pair](../screenshots/studio-art-01/after/notebook-desktop.png)
has equal widths and one extra logical pixel for the filter. Its 1.03× width
and 1.08× height ceilings apply to this pair. Choose limits for other
families from their own intended proportions.

Compare the [earlier timer and tea set](../screenshots/studio-art-01/review-2/timer-desktop.png)
with the [approved version](../screenshots/studio-art-01/after/timer-desktop.png)
and [narrow view](../screenshots/studio-art-01/after/timer-narrow.png).
The desk often has two export pixels of ink at 4×. A single sampled line
can vanish at Dashboard size. When that happens, try reserving a pixel for
the outline during export, strengthening contrast or simplifying secondary
details. Check that the repair keeps handles open, feet distinct and the
bottom anchor fixed. Use the [export example](batches/studio-art-01/export.swift)
selectively. A uniform stroke applied to every shape can fill small gaps.

<a id="studio-art-02-checks"></a>

#### Two checks from Studio art 02

1. **Choose a scale peer independently.** Start with the furnished screenshot
   before reading the producer’s ratios. Pick the closest object by use and
   physical size, including another item in this batch. Compare the main object
   and its support separately. Record the peer and the expected relationship.
   If the contract uses a different reference, explain the fit against both
   or revise the artwork. Keep the approved baseline for the automated check.
   In the [first room](../screenshots/studio-art-02/review-1/desktop.png),
   the cart passed against the desk but was 57% wider than the bedside table.
   In the [approved room](../screenshots/studio-art-02/after/desktop.png),
   both are 15 logical pixels wide. The camera and stand are narrower than
   the footstool. These comparisons apply to these objects only.
2. **Check prominent accessories without a caption.** On desktop and narrow
   DPR 1, describe what each conspicuous separate shape appears to be and
   how it belongs to the main object. Flag anything that looks like a stray
   object, even when the main silhouette reads clearly. The pink sleeve by
   the player looked like a loose square. After shrinking the camera,
   [the strap and prints obscured the lens](../screenshots/studio-art-02/review-1/small-camera-narrow.png).
   Try simplifying or omitting confusing extras before enlarging the whole
   sprite. Recheck the [key detail at the same zoom](../screenshots/studio-art-02/after/narrow.png).
   Fine decoration may fade if the outline and purpose stay clear.

<a id="studio-art-03-checks"></a>

#### Studio art 03 · Check the whole arrangement

Compare the visible outer edges of paired frames at the same anchor height.
Aim for similar sizes unless a difference serves a clear purpose. Check whether
a tabletop object fits the desk as a whole, including its color, free surface
and proximity to the book and pencil. The [single spool](../screenshots/studio-art-03/review-2/tray-desktop.png)
passed recognition but looked out of place. The [accepted pair](../screenshots/studio-art-03/after/tray-desktop.png)
uses a shallow base without a trailing thread. If a recognizable item still
looks out of place after refinement, try a different silhouette, palette or
arrangement. Compare alternatives on the same host at the same zoom.
Take the strongest version through final verification and owner review.

Keep previously approved art fixed during routine review. The owner explicitly
reopened the [footstool](../screenshots/studio-art-03/after/chair-desktop.png).
In that exceptional case the chair’s inner seat width helped judge the fit.

<a id="studio-art-04-checks"></a>

#### Studio art 04 · Simplify detail while preserving shape

On desktop and narrow DPR 1, compare textures, highlights and thin lines with
the desk and a similar object. Look for flecks, glints that dominate a small
surface, or several lines that read as noise. Compare a simpler version at the
same displayed height. Try fewer highlights, grouped strings or larger areas
of flat color. Keep the cue that identifies the item. Review the other items
for the same problem.

Before redrawing, record where a distinctive part begins relative to the
whole silhouette. Examples include the shoulder below an instrument neck,
the lid above a turntable or the shelf below a worktop. Check this landmark
again on the export. The producer and independent reviewer should assess
both the level of detail and the proportions.

In the [resized original](../screenshots/studio-art-04/review-2/desktop.png),
the cello's bright strings and reflections competed with its outline.
The [simpler redraw](../screenshots/studio-art-04/review-4/desktop.png)
improved the shading but moved the shoulder from about 34% to 27% down the
sprite. The [revised cello](../screenshots/studio-art-04/after/desktop.png)
restores that landmark at 38 of 110 export pixels. Compare the
[narrow room](../screenshots/studio-art-04/after/narrow.png) and
[aligned stands](../screenshots/studio-art-04/after/strings-desktop.png).
The percentage describes this cello only.

#### Check the whole group against a fixed reference

A group can look consistent while every piece is oversized. When several
peers are under review, compare them with the resident and one unchanged
piece of furniture. Compare the parts the resident uses. For example, check
the keyboard against the desk surface and the resident's reach. In the
[first room](../screenshots/studio-art-04/review-1/desktop.png), the keyboard
was 41.5 pixels wide beside a 34-pixel desk. In the
[accepted room](../screenshots/studio-art-04/after/desktop.png), it is 31.
Record the reference revision if a peer changed during the batch. Keep the
original placement baseline for the separate location comparison.

If a size correction makes an item look too small, try an intermediate
export with the same camera and floor contact. Compare the silhouette,
surrounding space and key details at narrow DPR 1. The harp went from
[33 pixels tall](../screenshots/studio-art-04/review-1/narrow.png) to
[26](../screenshots/studio-art-04/review-4/narrow.png). The owner chose
[29](../screenshots/studio-art-04/after/narrow.png). Its tip meets the trim
in this placement. Treat that contact as a separate placement observation.

## 2. Separate production and review

| Role | Responsibility |
| --- | --- |
| Coordinator | Own the brief, worktree, contract, verification, and final handoff. Act on review findings and track each candidate's status. |
| Producer | Generate source art, export the runtime PNG, stage the catalog entry, and build the isolated preview. Use a production subagent where it can access the needed tools. The coordinator can perform this role directly. |
| Independent reviewer | Run a separate review subagent after staging and verification. Start with uncaptioned room views. Share the brief, contract, runtime files, measurements and captioned evidence after the first impressions. Withhold the producer’s verdict until the reviewer reports. The producer makes any edits. |

Start the independent review with full desktop and narrow DPR 1 captures at
normal zoom. Before reading the brief or measurements, answer this question:

> If you could change up to three things about the artwork in this room,
> what would you change and why?

The reviewer can report no concerns. Record first impressions in the batch
notes and check them against the candidates during the same review.

Give one producer ownership of the shared manifest and preview fixture. If
multiple agents produce art, assign disjoint source and export files and
integrate their changes in one pass. Record the reviewer's verdict and
evidence per item. When a separate reviewer is unavailable, record which review
is pending. A new coding agent can take that review using the saved evidence.

## 3. Produce and measure the final exports

Keep the high-resolution source, generation prompt, recorded crop and export
settings, provenance and license, and stable runtime asset ID. Derive the
runtime PNG from the recorded source. Re-export a size correction from the
same art when the design already works.

Run the checker at first export and again on the final staged set. Use the same checker for every
new or revised item. Use an approved baseline checkout for the reference sprites and the
isolated batch checkout for the candidates. This is an asset-authoring command
that needs Pillow in the authoring environment.

```sh
python -m scripts.check_sprite_scale \
  --baseline /path/to/approved/baseline \
  --preview /path/to/batch/worktree \
  --contract "/path/to/batch/worktree/doc/pixel-world/batches/$batch_id/scale-contract.json" \
  --output /path/to/batch-evidence
```

Run from the Mindraft checkout containing this workflow and its checker,
with `batch_id` set and the paths resolved against the isolated batch worktree.
Require exit 0 and `PASS` before assembling the final visual evidence. Use
the report and same-scale comparison sheet from this command. The checker tests
the canvas separately and compares the **visible pixels of both sprites**.
The tray's initial export measured 1.128 times the visible notebook width
against an approved maximum of 1.10. The corrected export measured 1.026 on
the same canvas. Preserve the report's runtime PNG hashes. After an export
changes, rerun the check and replace the affected screenshots.

## 4. Place, verify, and review

- **Place every item.** Exercise the normal placement resolver with an isolated
  scene. Check the prop's floor contact or host support, facing, depth,
  occlusion, resident scale, reachable station, and existing interaction.
  Capture evidence with the final runtime sprite. Show alternate occupants
  of a single-occupancy mount in separate same-camera views and test the
  occupied mount separately.
- **Check the batch.** Run the relevant scene, manifest, compatibility, and
  browser checks. Verify the existing saved-scene path using real vault
  artifacts or an isolated copy as required by [AGENTS.md](../../AGENTS.md).
  Use a synthetic example with a clear habit for a real director check when
  the batch changes its candidates. Keep the original vault read-only and
  publish only redacted evidence. Follow the project's PR verification
  requirements before presenting the batch to the owner.
- **Review every new or revised item.** Give the reviewer the common scale sheet and
  captioned Dashboard evidence for each item, including the contact point or
  mount. It checks that each item reads as intended and meets the recorded
  limits. The report gives a pass or a specific defect with the criterion,
  evidence, and requested correction. Existing reference assets are
  comparison evidence. The production checks cover the new IDs in the
  contract.
- **Fix individual failures.** Keep passing artifacts staged. Make a focused
  correction, obtain fresh measurements and in-room evidence for the affected
  items, and have the reviewer recheck them. After a targeted retry still
  leaves a blocker, defer that item to the next batch unless a concrete
  local fix is known. Retain the deferred item and its limits in the batch
  record. Run the final contract over the staged set using the recorded
  limits. Revalidate the catalog and shared fixtures after removing or changing
  an item.

When preserving placement, compare candidate locations before and after an
alpha change. The resolver reads the same-name PNG in `dashboard/assets/placement/`
when present. Preserve existing masks. If a revised sprite needs a new mask
to keep positions stable, copy the approved baseline silhouette and verify
its canvas. Check actual displayed overlaps independently, since the placement
mask can differ from the visible outline. See the [seeded room comparison](batches/studio-art-01/placements.py).
For a later baseline, compare any previously preserved masks with the
baseline's placement files and newly preserved masks with baseline display art.

### In-room visual review

For each final export, the producer and independent reviewer should first
look at the actual Dashboard at normal zoom. Use a furnished scene with the
resident and familiar approved props for scale. A synthetic comparison can
add furniture through the resolver without changing the starter room.

1. **Size and recognition.** Can you identify the item and its purpose at a
   glance? Compare it with the resident, its host and its nearest peer. Check
   for undersizing as well as oversizing. A passing maximum ratio alone
   cannot tell you whether the object is large enough to read.
2. **Resolution.** Compare the PNG dimensions with the logical canvas
   multiplied by the manifest's `sprite_scale`. Record the visible bounds
   separately. Check desktop and narrow views at device pixel ratio (DPR) 1
   and a high-density view such as narrow DPR 2. Compare outline weight and
   sharpness with adjacent art. Look for blur, broken lines, jagged edges,
   halos and lost details, especially when the resident moves past the item.
3. **Fit.** Check perspective, palette, contrast and lighting against the
   room. Inspect contact, spacing, clipping and depth with the resident away,
   approaching and interacting. Watch for collisions with curtains, trim,
   adjacent props or the host surface.
4. **Record the verdict.** For each ID, link the full captures, note viewport
   and DPR, and describe what was legible, what blended in and any remaining
   compromises. If the item is hard to recognize or looks out of place,
   correct it before handoff. Resize from the original high-resolution source,
   rerun the shared checker, replace affected captures and get a fresh review.

For edge and contrast comparisons see the [pour-over set and notebook](../screenshots/studio-art-01/after/notebook-desktop.png)
and [timer and tea table](../screenshots/studio-art-01/after/timer-narrow.png).
Compare straight lines, diagonals, feet and shading boundaries with the desk.
Fix broken silhouettes, noticeably softer edges and small items that disappear
against their support.

The approved `wall-bookshelf` illustrates why the room matters. The 16×10.25
and 20×13 versions passed their respective size ceilings but looked too small.
The owner chose 23×15 logical pixels (92×60 PNG at 4×). Compare the shelf,
desk and resident on [desktop](../screenshots/empty-studio/furnished-desktop.png),
[narrow DPR 1](../screenshots/empty-studio/furnished-narrow.png) and
[narrow DPR 2](../screenshots/empty-studio/furnished-retina.png). Some leaf
lines merge at DPR 1 while the shelf and books remain identifiable.

### Required review screenshots

Start the batch checkout's regular Mindraft Dashboard and open its normal page
in a browser. Load the final scene through the app's usual scene path. Capture
the **entire visible Dashboard viewport** at desktop and narrow widths,
including a high-density capture. Use the normal app presentation. Keep the surrounding UI, usual
browser zoom, app theme, layout, and actual sprite sizes. Prefer synthetic
data served by the same app so the full presentation can be shared safely.
Follow [AGENTS.md](../../AGENTS.md) for any required redaction and preserve the
layout and spacing.

Lead both the independent subagent review and the owner review with these
direct browser captures. After the independent first look, provide captions
with the item IDs, viewport size, DPR,
and scene or interaction state. Use scale sheets, room crops, and close-ups as
supporting evidence.

### Live preview for every owner review

Before every handoff and re-review, serve the current batch on loopback using
the normal Dashboard and isolated sample data. Open each preview in a browser.
Verify the staged sprites, resident movement and interactions. Keep the
preview running during review. If one script cannot cover the whole batch,
provide separate previews and label the items in each.

Send clickable preview links **only in the owner chat**. Keep local preview
URLs out of PR descriptions, comments and tracked files. Record the launch
commands in the batch notes and keep full screenshots in the PR. When
resuming a review, verify the running previews still serve the current
exports. Restart stale or unavailable previews and send working links in chat.

## 5. End with one owner decision

Present the ready items with the actual Dashboard screenshots first. Include
representative desktop and narrow captures and links to each item's full
browser evidence. A labeled comparison sheet can help the owner scan the
batch. List deferred items with their reason and any genuine product decisions. Suggest
a few views to spot-check where differences are easiest to see. Every included
item has its own verification and independent review.

The owner can approve the ready batch together or request a specific change.
When feedback reveals a shared issue, inspect the same feature across the
current batch, including candidates that already passed internal review.
Correct only affected candidates and repeat independent review on the new
exports. Record which other candidates were checked. Once the owner approves, carry out the authorized delivery and
record the acceptance and PR status in the batch record.

## Resume and improve

For a new batch, start a clean chat in the Mindraft project and give the
coding agent a batch goal:

> Create five related tabletop objects for Mindraft's existing writing desk
> using the pixel world workflow in `doc/pixel-world/WORKFLOW.md`. Choose
> distinct objects that fit existing placements and interactions.
> Run the shared visible-sprite check, verify each object in the real running
> Dashboard, and use a separate subagent to review the finished evidence.
> Compare size, sharpness and visual fit with the resident and familiar
> furniture on desktop, narrow and high-density displays.
> Resolve routine issues yourself and keep the batch record current.
> Bring me one final review after verification, led by full browser viewport
> screenshots of the normal Dashboard on desktop and narrow widths.
> Keep the surrounding UI, usual browser zoom, and actual in-app sizes.
> Use comparison sheets or close-ups as supporting evidence. Start and
> verify a live Dashboard preview. Share its links only in chat, keep it
> running for review and stop at my batch approval.

To resume, give the new chat the batch ID or branch name. Read this workflow, locate
the recorded worktree, inspect the actual Git state, and compare the staged
PNG hashes to the saved evidence before relying on previous review. Continue
from the last verified step. Keep the source files, contract, evidence paths,
review findings, verification commands, latest status, and next action in the
batch record as the work progresses.

After each final review, capture the owner's review time if available, the
items accepted or deferred, and any defects the owner still had to catch.
Turn repeated objective misses into a reusable check. Keep a good approved
example and a known failure for each new family when either clarifies
judgment. Increase batch size when review time and missed defects stay low.
Update the habit catalog with accepted IDs, deferred work and evidence links.

Tiled separately documents object alignment and collision shapes. Godot
separates a game's design size from viewport scaling. Those distinctions
match Mindraft's separate checks for visual scale, placement, and rendered
viewport. [Tiled tileset properties](https://docs.mapeditor.org/en/latest/manual/editing-tilesets/) ·
[Godot multiple resolutions](https://docs.godotengine.org/en/stable/tutorials/rendering/multiple_resolutions.html)

## References

外部参考见 [Unity 像素对齐](https://docs.unity.com/en-us/engine/6000.7/manual/unity2d/2d-urp/2d-pixelperfect/prep-sprites)、[Godot 分辨率与整数缩放](https://docs.godotengine.org/en/stable/tutorials/rendering/multiple_resolutions.html)、[Tiled 锚点与碰撞](https://docs.mapeditor.org/en/latest/manual/editing-tilesets/)、[LimeZu 室内素材分批](https://limezu.itch.io/moderninteriors)、[Unity 稳定素材引用](https://docs.unity.com/en-us/engine/6000.0/manual/assets-and-media/import-assets/asset-metadata)和 [Factorio 存档迁移](https://lua-api.factorio.com/latest/auxiliary/migrations.html)。

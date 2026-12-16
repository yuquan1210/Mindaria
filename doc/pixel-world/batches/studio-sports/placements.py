"""Compare all proposed positions with the archived first sports review (e2e8e76)."""
import random
import sys
from itertools import combinations
from pathlib import Path
from tempfile import TemporaryDirectory

from scripts import scene, studio

assets = Path("dashboard/assets")
original = Path(sys.argv[1]) / "dashboard/assets"
manifest = scene._read_json(assets / "assets_manifest.json")
assert manifest == scene._read_json(original / "assets_manifest.json")
fixture = scene._read_json(Path("dashboard/fixtures/studio-scene.json"))
revised = {p.name for p in (assets / "placement").glob("*.png")}
for name in revised:
    prior = original / "placement" / name
    if not prior.exists():
        prior = original / name
    assert (assets / "placement" / name).read_bytes() == prior.read_bytes()
sports = {k + ".png" for k in scene._read_json(Path(__file__).with_name("scale-contract.json"))}


def visible_overlap(room, displayed):
    layers = []
    for prop in room["props"]:
        slot = room["room"]["slots"][prop["slot_id"]]
        asset = manifest["props"][prop["asset_id"]]
        layers.append((prop["id"], slot.get("host"), asset["src"],
                       studio.sprite(asset, slot, manifest, displayed)))
    for (a, host_a, x, first), (b, host_b, y, second) in combinations(layers, 2):
        if a != host_b and b != host_a and sports.intersection((x, y)):
            assert studio.overlap(first, second) < 0.08, (x, y, studio.overlap(first, second))


with TemporaryDirectory() as temp:
    # Read actual display alpha separately from the preserved placement masks.
    displayed = Path(temp)
    for png in assets.glob("*.png"):
        (displayed / png.name).symlink_to(png.resolve())
    count = 0
    for seed in range(24):
        rng, room = random.Random(seed), fixture
        while True:
            expected, current = [scene._scene_catalog(room, manifest, root)[0]["_locations"]
                                 for root in (original, assets)]
            assert expected == current, (seed, room["props"])
            count += 1
            if not current:
                break
            key = rng.choice(sorted(current))
            room = scene._with_added_prop(room, dict(asset_id=key, **current[key]))
            visible_overlap(room, displayed)
    print(f"24 rooms, {count} matching catalogs, displayed overlap check passed")

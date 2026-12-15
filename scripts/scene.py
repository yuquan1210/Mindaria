"""Generate and publish a validated pixel-world scene under the CLI process lock."""
import hashlib
import json
import logging
import math
from datetime import datetime, timezone

from jsonschema import validate
from jsonschema.exceptions import SchemaError, ValidationError

from scripts.llm_calls import call_with_retry
from scripts.llm_factory import get_llm
from scripts.memory import observations
from scripts.prompts import SCENE_DIRECTOR_ROLE
from scripts.schemas import scene_director_schema
from scripts.skill_loader import build_system_prompt
from scripts.studio import PURPOSE, USES, counterexample, overlap, sprite, station_guard
from scripts.utils import PROJECT_ROOT, get_scene_state_path, pixel_world_enabled, safe_write_json

logger = logging.getLogger("mindraft")

DASHBOARD_DIR = PROJECT_ROOT / "dashboard"
DIRECTOR_RULES_VERSION = 4
SCENE_STATE_VERSION = 2
SCENE_BEHAVIOR_FIELDS = ("description", "bubble", "script")

# Keep the playback timing in sync with dashboard/world/scene.mjs.
WALK_SECONDS_PER_TILE = 0.27
EMOTE_SECONDS = 1.8
MAX_LOOP_SECONDS = 60


def _read_json(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except RecursionError as exc:
        raise ValueError("JSON 嵌套层级过深") from exc


def _distances(start, open_tiles):
    """Shortest walks on the four-neighbor grid, with the renderer's neighbor order."""
    distances = {start: 0}
    queue = [start]
    for x, y in queue:
        for tile in ((x, y - 1), (x + 1, y), (x, y + 1), (x - 1, y)):
            if tile in open_tiles and tile not in distances:
                distances[tile] = distances[x, y] + 1
                queue.append(tile)
    return distances


def _fits_slot(asset, slot, tile_size, mount=None):
    limit = (mount or {}).get("max_width", slot["width"] * tile_size)
    if asset["slot_type"] != slot["type"] or asset["width"] > limit:
        return False
    if "anchor" in slot:
        x, y = slot["anchor"]
        left = x - (asset["width"] + 1) // 2
        return left >= 0 and left + asset["width"] <= 16 * tile_size and asset["height"] <= y
    return True


def _slot_tiles(slot):
    x, y, width, height = (slot[key] for key in ("x", "y", "width", "height"))
    return {(i, j) for i in range(x, x + width) for j in range(y, y + height)}


def _mount_slot(mount):
    slot = {"x": 0, "y": 0, "width": 1, "height": 1, **mount}
    slot.pop("max_width", None)  # Display limit only, never part of the saved footprint.
    slot.pop("station", None)  # A new station is recorded separately in the placement.
    return slot


def _slot_matches(asset_id, asset, slot_id, dedicated):
    return asset.get("slot_id", slot_id) == slot_id and dedicated.get(slot_id, asset_id) == asset_id


def _floor_placements(size, room, free, open_tiles, stations, start):
    width, depth = size
    room_width, room_height = len(room["grid"][0]), len(room["grid"])
    station_tiles = set(stations.values())
    # Start at the edges so the middle of the room stays available for circulation.
    for x, y in sorted(free, key=lambda p: (
        min(p[0], room_width - p[0] - width, p[1], room_height - p[1] - depth), p[1], p[0]
    )):
        slot_id = f"floor-{x}-{y}"
        station_id = f"at-{slot_id}"
        if slot_id in room["slots"] or station_id in stations:
            continue
        station = (x + (width - 1) // 2, y + depth)
        slot = {"x": x, "y": y, "width": width, "height": depth,
                "type": "surface", "station_id": station_id}
        tiles = _slot_tiles(slot)
        if not tiles <= free or station not in free:
            continue
        reachable = _distances(stations[start], open_tiles - tiles)
        if (station_tiles | {station}) <= reachable.keys():
            yield {"slot_id": slot_id, "placement": {"slot": slot, "station": list(station)}}


def _placement_candidates(room, manifest, mounts, props, available_props, floor_options, assets_dir, dedicated, character):
    free, open_tiles, stations, start = floor_options
    placed = {PURPOSE.get(prop["asset_id"]) for prop in props.values()}
    visible = {key: sprite(manifest["props"][prop["asset_id"]], room["slots"][prop["slot_id"]],
                           manifest, assets_dir) for key, prop in props.items()}
    candidates = {}
    by_size = {}
    obscures = station_guard(character, manifest, assets_dir, stations, room, props, visible)
    for asset_id, asset in manifest["props"].items():
        if (asset_id not in PURPOSE or PURPOSE[asset_id] in placed
                or not (assets_dir / asset["src"]).is_file()):
            continue
        options = [{"slot_id": key} for key, entry in available_props.items() if asset_id in entry["assets"]]
        if asset["slot_type"] in {"tabletop", "wall"}:
            for slot_id, mount in mounts.items():
                slot = _mount_slot(mount)
                if (slot_id in room["slots"] or not _slot_matches(asset_id, asset, slot_id, dedicated)
                        or not _fits_slot(asset, slot, manifest["tile_size"], mount)):
                    continue
                station_id = mount["station_id"]
                if "host" in mount and props.get(mount["host"], {}).get("station_id") != station_id:
                    continue
                placement = {"slot": slot}
                if station_id not in stations:
                    point = tuple(mount.get("station", ()))
                    if point not in free or point not in _distances(stations[start], open_tiles):
                        continue
                    placement["station"] = list(point)
                options.append({"slot_id": slot_id, "placement": placement})
        elif "footprint" in asset and "slot_id" not in asset:
            size = tuple(asset["footprint"])
            if size not in by_size:
                by_size[size] = list(_floor_placements(size, room, free, open_tiles, stations, start))
            options.extend(by_size[size])

        # Prefer an unobstructed preset, then clear dynamic locations. Tolerate
        # small contacts, but reject the lamp/desk regression (~9% intersection).
        best = 0.08
        for location in options:
            slot = (location["placement"]["slot"] if "placement" in location
                    else room["slots"][location["slot_id"]])
            if not _fits_slot(asset, slot, manifest["tile_size"], mounts.get(location["slot_id"])):
                continue
            art = sprite(asset, slot, manifest, assets_dir)
            score = sum(overlap(art, other) for key, other in visible.items() if key != slot.get("host"))
            if score < best and not obscures(slot, art, location.get("placement", {}).get("station")):
                candidates[asset_id], best = location, score
                if not score:
                    break
    return candidates


def _scene_catalog(scene, manifest, assets_dir, *, offer=True):
    """Validate the fixed room and derive the director's allowlist and walking distances."""
    if scene["manifest_version"] != manifest["version"]:
        raise ValueError("场景素材版本不兼容，请恢复兼容的素材清单或显式迁移")

    room = scene["room"]
    room_asset = manifest["rooms"][room["asset_id"]]
    mounts = room_asset.get("mounts", {})
    dedicated = {asset["slot_id"]: key for key, asset in manifest["props"].items() if "slot_id" in asset}
    character = scene["character"]
    character_asset = manifest["characters"][character["asset_id"]]
    for asset in manifest["characters"].values():
        last_offset = max(asset["facing_offsets"].values()) if "facing_offsets" in asset else 0
        if any(frame + last_offset >= asset["frames"] for frames in asset["animations"].values() for frame in frames):
            raise ValueError("素材清单中的角色动画引用了无效帧")

    floor = {(x, y) for y, row in enumerate(room["grid"]) for x, tile in enumerate(row) if tile == "."}
    stations = {station: tuple(point) for station, point in room["stations"].items()}
    start = character["start"]
    reserved = set()
    footprints = {}
    for slot_id, slot in room["slots"].items():
        if slot["type"] in {"wall", "tabletop"}:
            if slot_id not in mounts or slot != _mount_slot(mounts[slot_id]) or slot["station_id"] not in stations:
                raise ValueError(f"场景装饰锚点无效：{slot_id}")
            point = mounts[slot_id].get("station")
            if point is not None and tuple(point) != stations[slot["station_id"]]:
                raise ValueError(f"场景装饰站点无效：{slot_id}")
            footprints[slot_id] = set()
            continue
        if "anchor" in slot or "host" in slot:
            raise ValueError(f"场景地面槽位必须使用网格坐标：{slot_id}")
        x, y, width, height = (slot[key] for key in ("x", "y", "width", "height"))
        tiles = _slot_tiles(slot)
        sx, sy = stations[slot["station_id"]]
        if not tiles <= floor or tiles & reserved or sy != y + height or not x <= sx < x + width:
            raise ValueError(f"场景槽位或交互站点无效：{slot_id}")
        footprints[slot_id] = tiles
        reserved.update(tiles)
    if not set(stations.values()) <= floor - reserved:
        raise ValueError("场景站点位于障碍格或槽位内")

    open_tiles = floor.copy()
    occupied = set()
    props = {}
    assets = [room_asset, character_asset]
    for prop in scene["props"]:
        prop_id, slot_id = prop["id"], prop["slot_id"]
        slot, asset = room["slots"][slot_id], manifest["props"][prop["asset_id"]]
        if (prop_id in props or slot_id in occupied
                or not _slot_matches(prop["asset_id"], asset, slot_id, dedicated)
                or not _fits_slot(asset, slot, manifest["tile_size"], mounts.get(slot_id))):
            raise ValueError(f"场景物件与槽位不兼容：{prop_id}")
        occupied.add(slot_id)
        open_tiles.difference_update(footprints[slot_id])
        assets.append(asset)
        props[prop_id] = {"slot_id": slot_id, "asset_id": prop["asset_id"],
                          "station_id": slot["station_id"], "interactions": asset["interactions"]}
        if slot_id.startswith("floor-") and asset.get("footprint") != [slot["width"], slot["height"]]:
            raise ValueError(f"场景物件占地与槽位不符：{prop_id}")
    for slot_id in occupied:
        slot = room["slots"][slot_id]
        if "host" in slot:
            host = props.get(slot["host"])
            if (not host or host["station_id"] != slot["station_id"]
                    or not footprints[host["slot_id"]]):
                raise ValueError(f"场景桌面缺少承托物件：{slot_id}")
    for asset in assets:
        if not (assets_dir / asset["src"]).is_file():
            raise ValueError(f"缺少场景素材：{asset['src']}")

    distances = {station: _distances(point, open_tiles) for station, point in stations.items()}
    station_tiles = set(stations.values())
    if not station_tiles <= distances[start].keys():
        raise ValueError("场景存在从起点不可达的站点")
    walks = {source: {target: tiles[point] for target, point in stations.items()}
             for source, tiles in distances.items()}

    catalog = {"start_station": start, "station_ids": list(stations), "props": props}
    if not offer:
        return catalog, walks

    available_props = {}
    for slot_id, slot in room["slots"].items():
        prop_id = f"prop-{slot_id}"
        if slot_id in occupied or len(prop_id) > 60 or prop_id in props:
            continue
        choices = {
            asset_id: asset["interactions"] for asset_id, asset in manifest["props"].items()
            if (_slot_matches(asset_id, asset, slot_id, dedicated)
                and _fits_slot(asset, slot, manifest["tile_size"], mounts.get(slot_id))
                and asset.get("footprint", [1, 1])[0] <= slot["width"]
                and asset.get("footprint", [1, 1])[1] <= slot["height"]
                and (assets_dir / asset["src"]).is_file())
        }
        if choices and station_tiles <= _distances(
            stations[start], open_tiles - footprints[slot_id]
        ).keys():
            available_props[slot_id] = {
                "prop_id": prop_id, "station_id": slot["station_id"], "assets": choices,
            }
    options = floor - reserved - station_tiles, open_tiles, stations, start
    locations = _placement_candidates(room, manifest, mounts, props, available_props, options, assets_dir, dedicated, character_asset)
    recommendations = {}
    for asset_id, location in locations.items():
        slot_id = location["slot_id"]
        slot = location["placement"]["slot"] if "placement" in location else room["slots"][slot_id]
        recommendations[asset_id] = {
            "prop_id": f"prop-{slot_id}", "station_id": slot["station_id"],
            "interactions": manifest["props"][asset_id]["interactions"],
        }
    return {
        **catalog,
        "available_props": available_props,
        "candidate_props": recommendations, "_locations": locations,
    }, walks


def _with_added_prop(scene, addition):
    slot_id = addition["slot_id"]
    prop_id = f"prop-{slot_id}"
    room = scene["room"]
    if "placement" in addition:
        placement = addition["placement"]
        slot = placement["slot"]
        if slot_id in room["slots"]:
            raise ValueError(f"场景放置位置已存在：{slot_id}")
        stations = room["stations"]
        station_id = slot["station_id"]
        if "station" in placement:
            if station_id in stations:
                raise ValueError(f"场景站点已存在：{station_id}")
            stations = {**stations, station_id: placement["station"]}
        room = {**room, "slots": {**room["slots"], slot_id: slot}, "stations": stations}
    if (slot_id not in room["slots"] or len(prop_id) > 60
            or any(prop["slot_id"] == slot_id or prop["id"] == prop_id for prop in scene["props"])):
        raise ValueError(f"无法在槽位新增场景物件：{slot_id}")
    prop = {"id": prop_id, "slot_id": slot_id, "asset_id": addition["asset_id"]}
    return {**scene, "room": room, "props": [*scene["props"], prop]}


def _resolve_addition(addition, catalog):
    asset_id = addition["asset_id"]
    if "slot_id" in addition:
        raise ValueError("新物件由工作室分配槽位")
    if asset_id not in catalog["_locations"]:
        raise ValueError("新增物件必须选择可摆放的候选素材")
    return {"asset_id": asset_id, **catalog["_locations"][asset_id]}


def _validate_script(script, catalog, walks):
    start = station = catalog["start_station"]
    duration = 0.0
    for step in script:
        action = step["action"]
        if action == "walk_to":
            target = step["station_id"]
            if target not in walks[station]:
                raise ValueError(f"剧本站点未知或不可达：{target}")
            duration += walks[station][target] * WALK_SECONDS_PER_TILE
            station = target
        elif action == "emote":
            duration += EMOTE_SECONDS
        else:
            if action == "interact":
                prop = catalog["props"].get(step["prop_id"])
                if (not prop or prop["station_id"] != station
                        or step["interaction"] not in prop["interactions"]):
                    raise ValueError("剧本交互必须使用已有物件支持的动作，并在对应站点执行")
            if not math.isfinite(step["seconds"]):
                raise ValueError("剧本的停留时长必须为有限数值")
            duration += step["seconds"]
    duration += walks[station][start] * WALK_SECONDS_PER_TILE
    if not 0 < duration <= MAX_LOOP_SECONDS:
        raise ValueError("剧本含回程的播放时长必须大于 0 秒且不超过 60 秒")


def _validate_behavior(behavior, catalog, walks, *, allow_empty=False):
    for field in ("description", "bubble"):
        text = behavior[field]
        text.encode("utf-8")
        if not any(not char.isspace() and char != "\ufeff" for char in text):
            raise ValueError(f"场景文本为空：{field}")
    script = behavior["script"]
    if (behavior["emote"] == "bubble") != any(step["action"] == "emote" for step in script):
        raise ValueError("emote 字段与剧本气泡动作不一致")
    if len(script) > 12:
        raise ValueError("展开后的剧本超过 12 步")
    if script or not allow_empty:
        _validate_script(script, catalog, walks)


def _behavior(state):
    return {
        "activity": state["activity"],
        "emote": state["emote"],
        **{field: state["scene"][field] for field in SCENE_BEHAVIOR_FIELDS},
    }


def _load_state(path, fixture, scene_schema, director_schema):
    try:
        state = _read_json(path)
    except FileNotFoundError:
        if path.is_symlink():
            raise
        return None

    properties = {key: director_schema["properties"][key] for key in ("activity", "emote")}
    properties.update({key: scene_schema["properties"][key] for key in SCENE_BEHAVIOR_FIELDS})
    revision = {"type": "integer", "minimum": 1}
    input_hash = {"type": "string", "minLength": 64, "maxLength": 64, "pattern": "^[a-f0-9]+$"}
    generated_at = {"type": "string", "format": "date-time"}
    common = {"revision": revision, "input_hash": input_hash, "generated_at": generated_at}
    recorded_addition = {
        "type": "object", "additionalProperties": False, "required": ["asset_id", "slot_id"],
        "properties": {"asset_id": {"$ref": "#/$defs/id"}, "slot_id": {"$ref": "#/$defs/id"},
                       "placement": {"$ref": "#/$defs/placement"}},
    }
    entry = {**common, "changes": {
        "type": "object", "minProperties": 1, "additionalProperties": False,
        "not": {"required": ["add_prop", "add_props"]},
        "properties": {**properties, "add_prop": recorded_addition,
                       "add_props": {"type": "array", "minItems": 1, "items": recorded_addition}},
    }}
    fields = {
        **common,
        "schema_version": {"enum": [1, SCENE_STATE_VERSION]},
        "activity": properties["activity"],
        "emote": properties["emote"],
        "scene": {"$ref": "#/$defs/scene"},
        "evolution_log": {"type": "array", "minItems": 1, "items": {
            "type": "object", "additionalProperties": False, "required": list(entry), "properties": entry,
        }},
    }
    validate(state, {
        "$schema": scene_schema["$schema"],
        "$defs": {**scene_schema["$defs"], "scene": scene_schema},
        "type": "object", "additionalProperties": False, "required": list(fields), "properties": fields,
    })
    scene = state["scene"]
    if scene["manifest_version"] != fixture["manifest_version"]:
        raise ValueError("场景状态的素材版本不兼容，请恢复兼容素材或显式迁移")
    if any(scene[field] != fixture[field] for field in ("schema_version", "character")):
        raise ValueError("场景状态与基础房间或角色不符")
    log = state["evolution_log"]
    # Version 1 seeded two props before the first logged change. Keep that
    # baseline for its entire history, including future additions to old saves.
    recorded_scene = (_read_json(DASHBOARD_DIR / "fixtures" / "studio-furnished-v1.json")
                      if state["schema_version"] == 1 else fixture)
    recorded = {}
    for index, entry in enumerate(log, start=1):
        datetime.fromisoformat(entry["generated_at"])
        if entry["revision"] != index:
            raise ValueError("场景演化记录的修订号不连续")
        changes = entry["changes"]
        if "add_prop" in changes:
            recorded_scene = _with_added_prop(recorded_scene, changes["add_prop"])
        for addition in changes.get("add_props", []):
            recorded_scene = _with_added_prop(recorded_scene, addition)
        recorded.update((field, value) for field, value in changes.items() if field in properties)
    behavior = _behavior(state)
    if (len(log) != state["revision"] or log[-1]["generated_at"] != state["generated_at"]
            or recorded != behavior or any(recorded_scene[field] != scene[field] for field in ("room", "props"))):
        raise ValueError("场景状态与演化记录不一致")
    return state


def _publish_scene(export_path, scene):
    try:
        existing = _read_json(export_path)
    except (FileNotFoundError, ValueError):
        existing = None
    if json.dumps(existing, sort_keys=True) != json.dumps(scene, sort_keys=True):
        safe_write_json(export_path, scene)


def _has_observations(active):
    return (any(value.strip() for _, _, value in observations(active))
            or any(value.strip() for value in active.get("_condensed", {}).values()))


def _director_context(active, current, catalog, manifest, assets_dir):
    rows = observations(active) + [(domain, "_condensed", text)
                                   for domain, text in active.get("_condensed", {}).items()]
    evidence = [{"domain": domain, "field": field, "text": text}
                for domain, field, text in rows if text.strip()]
    for index, item in enumerate(evidence, 1):
        item["id"] = index
    public = {key: catalog[key] for key in ("start_station", "station_ids", "props")}
    candidates = {}
    covered = {PURPOSE.get(prop["asset_id"]) for prop in catalog["props"].values()}
    for key, asset in manifest["props"].items():
        if key not in PURPOSE or PURPOSE[key] in covered:
            continue
        details = {"purpose": PURPOSE[key], "interactions": asset["interactions"]}
        if key in catalog["_locations"]:
            candidates[key] = details
        elif (asset["slot_type"] == "tabletop" and "writing_desk" in catalog["_locations"]
              and (assets_dir / asset["src"]).is_file()):
            candidates[key] = {**details, "requires": "writing_desk"}
    return {"observations": evidence, "catalog": {**public, "candidate_props": candidates},
            "current_behavior": current}


def _stage(result, context, room, catalog, walks, manifest, assets_dir, schema):
    proposals = result.get("add_props", [])
    offered = context["catalog"]["candidate_props"]
    keys = set()
    order = []
    for item in proposals:
        key = item["asset_id"]
        if (key not in offered or key in keys or item["purpose"] != PURPOSE[key]
                or max(item["evidence"]) > len(context["observations"])):
            raise ValueError("新增物件、用途或观察引用无效")
        keys.add(key)
        texts = [context["observations"][int(ref) - 1]["text"] for ref in item["evidence"]]
        if not counterexample(item["purpose"], texts):
            order.append(key)

    # Resolve the desk before its first dependent without promoting unrelated items.
    if "writing_desk" in order:
        first = next(i for i, key in enumerate(order) if key == "writing_desk" or "requires" in offered[key])
        order.remove("writing_desk")
        order.insert(first, "writing_desk")

    additions = []
    for key in order:
        # A specifically requested desk accessory cannot turn into floor furniture.
        alternatives = () if manifest["props"][key]["slot_type"] == "tabletop" else USES[PURPOSE[key]]
        choice = next((k for k in (key, *alternatives) if k in catalog["_locations"]), None)
        if choice is None:
            continue
        addition = _resolve_addition({"asset_id": choice}, catalog)
        room = _with_added_prop(room, addition)
        additions.append(addition)
        catalog, walks = _scene_catalog(room, manifest, assets_dir)

    behavior = _resolve_behavior(result, context, keys, catalog, walks)
    room = {**room, **{field: behavior[field] for field in SCENE_BEHAVIOR_FIELDS}}
    validate(room, schema)
    return behavior, room, additions


def _resolve_behavior(result, context, keys, catalog, walks):
    original = context["catalog"]
    offered = original["candidate_props"]
    targets = {PURPOSE.get(p["asset_id"]): (pid, p) for pid, p in catalog["props"].items()}
    script = []
    missing = False
    for step in result["script"]:
        if step["action"] == "interact" and step["prop_id"] not in original["props"]:
            raise ValueError("新增物件必须按素材引用")
        if step["action"] == "walk_to" and step["station_id"] not in original["station_ids"]:
            raise ValueError("剧本站点必须来自现有房间")
        if step["action"] != "use_asset":
            script.append(step)
            continue
        key = step["asset_id"]
        if key not in keys or step["interaction"] not in offered[key]["interactions"]:
            raise ValueError("候选交互无效")
        if PURPOSE[key] not in targets:
            missing = True
            continue
        pid, prop = targets[PURPOSE[key]]
        script.extend([{"action": "walk_to", "station_id": prop["station_id"]},
                       {"action": "interact", "prop_id": pid, "interaction": step["interaction"],
                        "seconds": step["seconds"]}])
    behavior = {**result, "script": script}
    behavior.pop("add_props", None)
    if missing:
        # A missing target is normal. Still reject invalid text, emotes and
        # unrelated interactions instead of letting fallback hide bad output.
        _validate_behavior(behavior, catalog, walks, allow_empty=True)
        behavior = {"activity": "idle", "emote": "none", "description": "停下脚步，静静想一会儿。",
                    "bubble": "慢慢来。", "script": [{"action": "wait", "seconds": 3}]}
    _validate_behavior(behavior, catalog, walks)
    return behavior


def generate_scene(config, memory, *, dry_run=False):
    """Run independently of the summaries cache and keep the last successful scene on failure."""
    if not pixel_world_enabled(config):
        return

    state_path = get_scene_state_path(config)
    export_path = DASHBOARD_DIR / "data" / "scene.json"
    try:
        assets_dir = DASHBOARD_DIR / "assets"
        schema_dir = DASHBOARD_DIR / "world" / "schema"
        scene_schema = _read_json(schema_dir / "scene-v1.json")
        director_schema = scene_director_schema(scene_schema)
        fixture = _read_json(DASHBOARD_DIR / "fixtures" / "studio-scene.json")
        manifest = _read_json(assets_dir / "assets_manifest.json")
        validate(fixture, scene_schema)
        validate(manifest, _read_json(schema_dir / "assets-manifest-v1.json"))
        catalog, walks = _scene_catalog(fixture, manifest, assets_dir, offer=False)
        _validate_script(fixture["script"], catalog, walks)
    except (OSError, ValueError, KeyError, TypeError, SchemaError, ValidationError) as exc:
        logger.error("无法校验像素世界的基础场景或素材：%s", exc)
        return

    try:
        state = _load_state(state_path, fixture, scene_schema, director_schema)
        if state:
            catalog, walks = _scene_catalog(state["scene"], manifest, assets_dir, offer=False)
            _validate_behavior(_behavior(state), catalog, walks)
    except (OSError, ValueError, KeyError, TypeError, SchemaError, ValidationError) as exc:
        logger.error("无法读取场景状态 %s，已保留原文件：%s", state_path, exc)
        return

    try:
        if state and not dry_run:
            _publish_scene(export_path, state["scene"])
        active = memory.get("active_memory", {})
        if not _has_observations(active):
            return

        system = build_system_prompt("scene_director", SCENE_DIRECTOR_ROLE, config)
        key = [active, manifest["version"], fixture["schema_version"], DIRECTOR_RULES_VERSION, system]
        input_hash = hashlib.sha256(json.dumps(key, sort_keys=True, ensure_ascii=False).encode("utf-8")).hexdigest()
        if not dry_run and state and state["input_hash"] == input_hash:
            return

        current = _behavior(state) if state else None
        current_scene = state["scene"] if state else fixture
        catalog, walks = _scene_catalog(current_scene, manifest, assets_dir)
        context = _director_context(active, current, catalog, manifest, assets_dir)
        staged = None

        def validate_result(result):
            nonlocal staged
            staged = _stage(result, context, current_scene, catalog, walks, manifest, assets_dir, scene_schema)

        call_with_retry(
            get_llm(config), system, json.dumps(context, ensure_ascii=False), director_schema,
            validate_result=validate_result,
        )
        result, scene, additions = staged
        if dry_run:
            logger.info("[DRY-RUN] 场景导演通过校验：%s，%d 步，新增物件 %d 件",
                        result["activity"], len(result["script"]), len(additions))
            return

        changes = {field: value for field, value in result.items() if (current or {}).get(field) != value}
        if additions:
            changes["add_props"] = additions
        if changes:
            revision = state["revision"] + 1 if state else 1
            generated_at = datetime.now(timezone.utc).isoformat(timespec="seconds")
            log = state["evolution_log"] if state else []
            candidate = {
                "schema_version": state["schema_version"] if state else SCENE_STATE_VERSION,
                "revision": revision, "input_hash": input_hash,
                "generated_at": generated_at, "activity": result["activity"], "emote": result["emote"],
                "scene": scene, "evolution_log": [*log, {
                    "revision": revision, "input_hash": input_hash, "generated_at": generated_at, "changes": changes,
                }],
            }
        else:
            candidate = {**state, "input_hash": input_hash}
        safe_write_json(state_path, candidate)
        _publish_scene(export_path, candidate["scene"])
        logger.info("像素世界场景已验证，当前修订 %s", candidate["revision"])
    except Exception as exc:
        logger.error("像素世界更新失败，下次分析会重试或修复导出：%s", exc)

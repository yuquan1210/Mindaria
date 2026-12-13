import json
from unittest.mock import Mock

import pytest

from scripts import scene, utils
from scripts.memory_state import create_initial_memory


def behavior(activity="writing", script=None, description="在窗边整理思路。"):
    return {
        "activity": activity,
        "emote": "none",
        "description": description,
        "bubble": "慢慢来。",
        "script": script if script is not None else [
            {"action": "walk_to", "station_id": "at_desk"},
            {"action": "wait", "seconds": 2},
        ],
    }


def bookshelf_response():
    return {
        **behavior("reflecting", [
            {"action": "walk_to", "station_id": "at_east_wall"},
            {"action": "interact", "prop_id": "prop-east_wall", "interaction": "read", "seconds": 3},
        ], "从书架挑一本书，翻读几页。"),
        "add_prop": {"slot_id": "east_wall", "asset_id": "bookshelf"},
    }


@pytest.fixture
def world(tmp_path, monkeypatch):
    dashboard = tmp_path / "dashboard"
    dashboard.mkdir()
    for directory in ("assets", "fixtures", "world"):
        (dashboard / directory).symlink_to(scene.DASHBOARD_DIR / directory, target_is_directory=True)
    monkeypatch.setattr(scene, "DASHBOARD_DIR", dashboard)
    monkeypatch.setattr(utils, "PROJECT_ROOT", tmp_path)
    config = {"notes_vault_path": str(tmp_path / "vault")}
    director = Mock()
    director.chat_json.return_value = behavior()
    factory = Mock(return_value=director)
    monkeypatch.setattr(scene, "get_llm", factory)
    return config, utils.get_scene_state_path(config), dashboard / "data" / "scene.json", director, factory


def memory_for(domain="work", field="current_focus", value="近期在整理项目中的草稿。"):
    memory = create_initial_memory()
    memory["active_memory"].setdefault(domain, {})[field] = value
    return memory


@pytest.mark.parametrize("memory,result", [
    (memory_for(), behavior()),
    (memory_for("wellbeing", "recovery_activities", ["午饭后喝茶休息。"]), behavior(
        "resting", [
            {"action": "walk_to", "station_id": "at_tea"},
            {"action": "wait", "seconds": 2},
        ], "走到窗前，歇一会儿。")),
    (memory_for("_condensed", "growth", "习惯停下来反思学到的内容。"), {
        **behavior("reflecting", [{"action": "wait", "seconds": 1}, {"action": "emote"}], "静静地回想。"),
        "emote": "bubble",
    }),
])
def test_director_generates_only_behavior(world, memory, result):
    config, state_path, export, director, _ = world
    director.chat_json.return_value = result
    memory["history_archive"] = [{"snapshot": "历史快照"}]
    scene.generate_scene(config, memory)

    state = scene._read_json(state_path)
    projection = scene._read_json(export)
    fixture = scene._read_json(scene.DASHBOARD_DIR / "fixtures" / "studio-scene.json")
    assert projection == {**fixture, **{key: result[key] for key in ("script", "bubble", "description")}}
    assert state["scene"] == projection
    assert state["revision"] == 1
    assert state["evolution_log"][0]["changes"] == result
    prompt = json.loads(director.chat_json.call_args.kwargs["user"])
    assert set(prompt) == {"active_memory", "catalog", "current_behavior"}
    assert prompt["active_memory"] == memory["active_memory"]
    assert prompt["current_behavior"] is None
    assert ".png" not in json.dumps(prompt["catalog"])


def test_cache_repairs_projection_and_records_only_actual_changes(world):
    config, state_path, export, director, _ = world
    memory = memory_for()
    scene.generate_scene(config, memory)
    original = scene._read_json(state_path)

    export.unlink()
    memory["meta"]["version"] += 1
    scene.generate_scene(config, memory)
    assert scene._read_json(export) == original["scene"]
    utils.safe_write_json(export, {**original["scene"], "schema_version": True})
    scene.generate_scene(config, memory)
    assert type(scene._read_json(export)["schema_version"]) is int
    director.chat_json.assert_called_once()

    memory["active_memory"]["work"]["current_focus"] = "已完成初稿，开始整理反馈。"
    director.chat_json.return_value = behavior(description="写下刚收到的反馈。")
    scene.generate_scene(config, memory)
    second = scene._read_json(state_path)
    assert director.chat_json.call_count == 2
    assert json.loads(director.chat_json.call_args.kwargs["user"])["current_behavior"] == behavior()
    assert second["input_hash"] != original["input_hash"]
    assert second["evolution_log"][0] == original["evolution_log"][0]
    assert second["evolution_log"][1]["changes"] == {"description": "写下刚收到的反馈。"}
    assert second["revision"] == 2

    memory["active_memory"]["work"]["current_focus"] += "同一主题仍在延续。"
    scene.generate_scene(config, memory)
    third = scene._read_json(state_path)
    assert third == {**second, "input_hash": third["input_hash"]}
    assert third["input_hash"] != second["input_hash"]
    scene.generate_scene(config, memory)
    assert director.chat_json.call_count == 3


def test_adds_one_prop_then_updates_behavior_and_restores_projection(world):
    config, state_path, export, director, _ = world
    scene.generate_scene(config, memory_for())
    initial = scene._read_json(state_path)
    director.chat_json.return_value = bookshelf_response()
    reading = memory_for(value="每天从书架挑一本书读几页，摘录到笔记本。")
    scene.generate_scene(config, reading)
    evolved = scene._read_json(state_path)
    added = {"id": "prop-east_wall", "slot_id": "east_wall", "asset_id": "bookshelf"}
    assert evolved["scene"]["props"] == [*initial["scene"]["props"], added]
    for field in ("room", "character", "manifest_version"):
        assert evolved["scene"][field] == initial["scene"][field]
    assert evolved["scene"]["script"][-1]["prop_id"] == added["id"]
    assert evolved["evolution_log"][0] == initial["evolution_log"][0]
    assert evolved["evolution_log"][1]["changes"]["add_prop"] == bookshelf_response()["add_prop"]
    assert scene._read_json(export) == evolved["scene"]

    export.unlink()
    scene.generate_scene(config, reading)
    assert scene._read_json(export) == evolved["scene"]
    assert scene._read_json(state_path) == evolved
    assert director.chat_json.call_count == 2

    director.chat_json.return_value = behavior(description="回到书桌继续写。")
    scene.generate_scene(config, memory_for(value="看完几页，回到书桌补写。"))
    latest = scene._read_json(state_path)
    assert latest["scene"]["props"] == evolved["scene"]["props"]
    assert "add_prop" not in latest["evolution_log"][-1]["changes"]
    context = json.loads(director.chat_json.call_args.kwargs["user"])
    assert "add_prop" not in context["current_behavior"]
    assert "bookshelf" not in context["catalog"]["candidate_props"]
    assert context["catalog"]["props"][added["id"]]["interactions"] == ["read"]


def test_filled_original_slots_keep_inventory_through_twenty_updates(world):
    config, state_path, export, director, _ = world
    props = {
        "desk": "writing_desk", "tea": "tea_table",
        "east_wall": "bookshelf",
        "west_corner": "plant_stand",
        "back_center": "reading-chair",
        "east_corner": "hiking-kit",
        "west_wall": "laundry-basket",
        "south_wall": "meditation-cushion",
    }
    for slot_id, asset_id in props.items():
        addition = {"slot_id": slot_id, "asset_id": asset_id}
        director.chat_json.return_value = {**behavior(), "add_prop": addition}
        scene.generate_scene(config, memory_for(value=f"最近的习惯：{asset_id}。"))
        assert scene._read_json(state_path)["evolution_log"][-1]["changes"]["add_prop"] == addition
    full = scene._read_json(state_path)
    assert len(full["scene"]["props"]) == len(full["scene"]["room"]["slots"])

    for revision in range(len(props) + 1, len(props) + 21):
        response = behavior(description=f"继续写作，第 {revision} 次修订。")
        occupied = {"slot_id": "east_wall", "asset_id": "bookshelf"}
        director.chat_json.side_effect = [{**response, "add_prop": occupied}, response] if revision == len(props) + 1 else None
        director.chat_json.return_value = response
        memory = memory_for(value=f"第 {revision} 次记下写作进度。")
        scene.generate_scene(config, memory)
        state = scene._read_json(state_path)
        assert state["revision"] == revision
        assert state["scene"]["props"] == full["scene"]["props"]
        assert set(state["evolution_log"][-1]["changes"]) == {"description"}
        catalog = json.loads(director.chat_json.call_args.kwargs["user"])["catalog"]
        assert catalog["candidate_props"]["wall-photo"]["prop_id"] == "prop-wall-left"
    assert director.chat_json.call_count == len(props) + 21
    assert state["evolution_log"][:len(props)] == full["evolution_log"]
    assert scene._read_json(export) == state["scene"]


def test_asset_only_additions_replay_mounts_and_extend_floor_capacity(world):
    config, state_path, export, director, factory = world
    for slot_id, asset_id in {
        "desk": "writing_desk", "tea": "tea_table",
        "east_wall": "bookshelf", "west_corner": "plant_stand", "back_center": "reading-chair",
        "east_corner": "hiking-kit", "west_wall": "laundry-basket", "south_wall": "meditation-cushion",
    }.items():
        director.chat_json.return_value = {
            **behavior(), "add_prop": {"slot_id": slot_id, "asset_id": asset_id},
        }
        scene.generate_scene(config, memory_for(value=asset_id))
    saved = scene._read_json(state_path)
    assert len(saved["scene"]["props"]) == 8

    for asset_id in ("desk-plant", "wall-photo", "wall-calendar", "cleaning-caddy"):
        director.chat_json.return_value = {**behavior(), "add_prop": {"asset_id": asset_id}}
        memory = memory_for(value=asset_id)
        scene.generate_scene(config, memory)
        state = scene._read_json(state_path)
        assert state["scene"]["props"][-1]["asset_id"] == asset_id
        assert "placement" in state["evolution_log"][-1]["changes"]["add_prop"]

    assert len(state["scene"]["props"]) == 12
    assert state["evolution_log"][:8] == saved["evolution_log"]
    assert state["scene"]["props"][:8] == saved["scene"]["props"]
    slots = state["scene"]["room"]["slots"]
    assert slots["desk-surface"]["host"] == "prop-desk"
    assert slots["wall-left"]["type"] == slots["wall-right"]["type"] == "wall"
    floor_slot = slots[state["scene"]["props"][-1]["slot_id"]]
    assert (floor_slot["width"], floor_slot["height"]) == (2, 1)
    assert floor_slot["station_id"] in state["scene"]["room"]["stations"]

    factory.reset_mock()
    export.unlink()
    scene.generate_scene(config, memory)
    factory.assert_not_called()
    assert scene._read_json(export) == state["scene"]


@pytest.mark.parametrize("invalid", [
    {**behavior(), "room": {}},
    {**behavior(), "add_prop": [{"slot_id": "east_wall", "asset_id": "bookshelf"}]},
    {**behavior(), "add_prop": {"slot_id": "east_wall", "asset_id": "bookshelf", "id": "fake-id"}},
    {**behavior(), "add_prop": {"slot_id": "desk", "asset_id": "bookshelf"}},
    {**behavior(), "add_prop": {"slot_id": "outside", "asset_id": "bookshelf"}},
    {**behavior(), "add_prop": {"slot_id": "east_wall", "asset_id": "missing"}},
    {**behavior(), "add_prop": {"slot_id": "east_wall", "asset_id": "writing_desk"}},
    {**bookshelf_response(), "add_prop": {"slot_id": "west_corner", "asset_id": "bookshelf"}},
    behavior(description="\ufeff"),
    behavior(description="\ud800"),
    behavior(script=[{"action": "walk_to", "station_id": "outside"}]),
    behavior(script=[{"action": "teleport"}]),
    behavior(script=[{"action": "interact", "prop_id": "prop-desk", "interaction": "write", "seconds": 2}]),
    behavior(script=[{"action": "walk_to", "station_id": "at_desk"},
                     {"action": "interact", "prop_id": "unknown", "interaction": "write", "seconds": 2}]),
    behavior(script=[{"action": "walk_to", "station_id": "at_desk"},
                     {"action": "interact", "prop_id": "prop-desk", "interaction": "sip", "seconds": 2}]),
    behavior(script=[{"action": "walk_to", "station_id": "at_desk"}]
             + [{"action": "wait", "seconds": 9.5}] * 6),
])
def test_invalid_director_retries_and_keeps_prior_scene(world, invalid):
    config, state_path, export, director, _ = world
    scene.generate_scene(config, memory_for())
    before = state_path.read_bytes(), export.read_bytes()
    director.chat_json.reset_mock(return_value=True)
    director.chat_json.return_value = invalid
    changed = memory_for(value="今天结束得更早，留出休息时间。")
    scene.generate_scene(config, changed)
    assert director.chat_json.call_count == 2
    assert before == (state_path.read_bytes(), export.read_bytes())

    director.chat_json.side_effect = [invalid, behavior(description="写两行就休息。")]
    scene.generate_scene(config, changed)
    assert director.chat_json.call_count == 4
    assert scene._read_json(export)["description"] == "写两行就休息。"


def test_disconnected_fixed_room_is_rejected_before_call(world):
    fixture = scene._read_json(scene.DASHBOARD_DIR / "fixtures" / "studio-scene.json")
    manifest = scene._read_json(scene.DASHBOARD_DIR / "assets" / "assets_manifest.json")
    fixture["room"]["grid"][3:11] = ["#....#.........#"] * 8
    with pytest.raises(ValueError, match="不可达"):
        scene._scene_catalog(fixture, manifest, scene.DASHBOARD_DIR / "assets")


def test_slot_that_would_block_a_station_is_not_offered(world):
    fixture = scene._read_json(scene.DASHBOARD_DIR / "fixtures" / "studio-scene.json")
    manifest = scene._read_json(scene.DASHBOARD_DIR / "assets" / "assets_manifest.json")
    # The table blocks the southern exit. Without it the station remains reachable.
    fixture["room"]["grid"][5] = "#.........#.#..#"
    assert "east_wall" in scene._scene_catalog(fixture, manifest, scene.DASHBOARD_DIR / "assets")[0]["available_props"]
    fixture = scene._with_added_prop(fixture, {"asset_id": "tea_table", "slot_id": "tea"})
    catalog, _ = scene._scene_catalog(fixture, manifest, scene.DASHBOARD_DIR / "assets")
    assert "east_wall" not in catalog["available_props"]
    assert "west_corner" in catalog["available_props"]


def test_empty_disabled_first_failure_and_dry_run(world):
    config, state_path, export, director, factory = world
    scene.generate_scene(config, create_initial_memory())
    scene.generate_scene(config, memory_for(value="    "))
    scene.generate_scene({**config, "pixel_world": {"enabled": False}}, memory_for())
    factory.assert_not_called()
    director.chat_json.side_effect = ValueError("unavailable")
    scene.generate_scene(config, memory_for())
    assert director.chat_json.call_count == 2
    assert not state_path.exists() and not export.exists()

    director.chat_json.side_effect = None
    director.chat_json.return_value = bookshelf_response()
    scene.generate_scene(config, memory_for(), dry_run=True)
    assert director.chat_json.call_count == 3
    assert not state_path.exists() and not export.exists()


@pytest.mark.parametrize("problem", [
    "bad JSON", "wrong type", "wrong manifest", "bad revision", "changed prop ID", "changed history",
])
def test_corrupt_or_incompatible_state_is_retained(world, problem, caplog):
    config, state_path, export, director, factory = world
    director.chat_json.return_value = bookshelf_response()
    scene.generate_scene(config, memory_for())
    state = scene._read_json(state_path)
    if problem == "bad JSON":
        state_path.write_text("{", encoding="utf-8")
    elif problem == "wrong type":
        utils.safe_write_json(state_path, [])
    elif problem == "wrong manifest":
        state["scene"]["manifest_version"] = "9.0.0"
        utils.safe_write_json(state_path, state)
    elif problem == "changed prop ID":
        state["scene"]["props"][-1]["id"] = "replacement"
        utils.safe_write_json(state_path, state)
    elif problem == "changed history":
        state["evolution_log"][0]["changes"]["add_prop"]["slot_id"] = "west_corner"
        utils.safe_write_json(state_path, state)
    else:
        state["revision"] += 1
        utils.safe_write_json(state_path, state)
    before = state_path.read_bytes(), export.read_bytes()

    factory.reset_mock()
    scene.generate_scene(config, memory_for())
    factory.assert_not_called()
    assert before == (state_path.read_bytes(), export.read_bytes())
    assert "已保留原文件" in caplog.text


@pytest.mark.parametrize("failed_target", ["state", "export"])
def test_interrupted_write_recovers_on_next_analysis(world, monkeypatch, failed_target):
    config, state_path, export, director, _ = world
    scene.generate_scene(config, memory_for())
    old_state, old_export = state_path.read_bytes(), export.read_bytes()
    target = state_path if failed_target == "state" else export

    def write(path, data):
        if path == target:
            raise OSError("disk full")
        utils.safe_write_json(path, data)

    director.chat_json.return_value = bookshelf_response()
    changed = memory_for(value="每晚阅读。")
    with monkeypatch.context() as patch:
        patch.setattr(scene, "safe_write_json", write)
        scene.generate_scene(config, changed)
    assert export.read_bytes() == old_export
    assert (state_path.read_bytes() == old_state) == (failed_target == "state")

    scene.generate_scene(config, changed)
    assert scene._read_json(export) == scene._read_json(state_path)["scene"]
    assert scene._read_json(state_path)["revision"] == 2
    assert len(scene._read_json(export)["props"]) == 1
    assert scene._read_json(state_path)["evolution_log"][-1]["changes"]["add_prop"] == bookshelf_response()["add_prop"]
    assert director.chat_json.call_count == (3 if failed_target == "state" else 2)


def test_rebuild_clears_scene_and_preserves_raw_notes(world):
    config, state_path, export, _, _ = world
    raw = state_path.parents[1] / "raw_notes" / "note.md"
    raw.parent.mkdir(parents=True)
    raw.write_text("原始笔记", encoding="utf-8")
    scene.generate_scene(config, memory_for())
    removed = utils.reset_analysis_state(config)
    assert set(removed) == {str(state_path), str(export)}
    assert raw.read_text(encoding="utf-8") == "原始笔记"


def test_reset_world_allows_clean_restart_without_clearing_notes_or_memory(world):
    config, state_path, export, director, _ = world
    memory = memory_for()
    paths = {
        utils.get_memory_path(config): json.dumps(memory),
        state_path.parents[1] / "raw_notes" / "note.md": "原始笔记",
        state_path.parents[1] / "ai_notes" / "analysis.md": "分析产物",
        export.with_name("summaries.json"): "{}",
    }
    for path, content in paths.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
    scene.generate_scene(config, memory)
    scene.generate_scene(config, memory_for(value="复盘写作习惯。"))

    utils.reset_world_state(config)
    utils.reset_world_state(config)
    assert not state_path.exists() and not export.exists()
    director.chat_json.reset_mock()
    scene.generate_scene(config, memory)
    assert scene._read_json(state_path)["revision"] == 1
    assert json.loads(director.chat_json.call_args.kwargs["user"])["current_behavior"] is None
    assert all(path.read_text(encoding="utf-8") == content for path, content in paths.items())


def test_empty_studio_furnishes_one_item_at_a_time(world):
    config, state_path, export, director, _ = world
    scene.generate_scene(config, memory_for())
    assert scene._read_json(export)["props"] == []
    assert scene._read_json(state_path)["schema_version"] == 2
    placed = []
    for asset, slot, action in [
        ("wall-bookshelf", "wall-books", "read"),
        ("tea_table", "tea", "sip"),
        ("writing_desk", "desk", "write"),
        ("desk-notebook", "desk-surface", "write"),
    ]:
        catalog, _ = scene._scene_catalog(scene._read_json(export),
            scene._read_json(scene.DASHBOARD_DIR / "assets/assets_manifest.json"), scene.DASHBOARD_DIR / "assets")
        candidates = catalog["candidate_props"]
        assert ("desk-notebook" in candidates) == ("writing_desk" in placed)
        assert not set(placed).intersection(candidates)
        assert candidates[asset]["prop_id"] == "prop-" + slot
        director.chat_json.return_value = {
            **behavior(script=[
                {"action": "walk_to", "station_id": candidates[asset]["station_id"]},
                {"action": "interact", "prop_id": "prop-" + slot, "interaction": action, "seconds": 2},
            ]),
            "add_prop": {"asset_id": asset},
        }
        scene.generate_scene(config, memory_for(value=asset))
        placed.append(asset)
        assert [p["asset_id"] for p in scene._read_json(export)["props"]] == placed
    assert scene._read_json(export)["room"]["stations"]["at_wall_books"] == [1, 3]


def test_legacy_history_replays_before_and_after_new_additions(world):
    config, state_path, export, director, _ = world
    scene.generate_scene(config, memory_for())
    old = scene._read_json(state_path)
    old["schema_version"] = 1
    old["scene"]["props"] = scene._read_json(scene.DASHBOARD_DIR / "fixtures/studio-furnished-v1.json")["props"]
    utils.safe_write_json(state_path, old)
    director.chat_json.return_value = {**behavior(), "add_prop": {"asset_id": "wall-bookshelf"}}
    reading = memory_for(value="每天从墙上小书架取书阅读。")
    scene.generate_scene(config, reading)
    current = scene._read_json(state_path)
    assert current["schema_version"] == 1
    assert current["evolution_log"][:-1] == old["evolution_log"]
    assert current["scene"]["props"][:-1] == old["scene"]["props"]
    export.unlink()
    scene.generate_scene(config, reading)
    assert scene._read_json(export) == current["scene"]
    assert director.chat_json.call_count == 2


def test_shelf_requires_a_free_reading_station_and_exclusive_mount(world):
    assets = scene.DASHBOARD_DIR / "assets"
    manifest = scene._read_json(assets / "assets_manifest.json")
    empty = scene._read_json(scene.DASHBOARD_DIR / "fixtures/studio-scene.json")
    catalog, _ = scene._scene_catalog(empty, manifest, assets)
    assert catalog["available_props"]["desk"]["assets"] == {"writing_desk": ["write"]}
    assert catalog["available_props"]["tea"]["assets"] == {"tea_table": ["sip"]}
    shelf = scene._resolve_addition({"asset_id": "wall-bookshelf"}, catalog)
    assert shelf["placement"]["slot"]["width"] == 1
    assert "max_width" not in shelf["placement"]["slot"]
    reading = scene._with_added_prop(empty, shelf)
    manifest["props"]["wall-bookshelf"]["width"] = 21
    assert "wall-bookshelf" not in scene._scene_catalog(empty, manifest, assets)[0]["candidate_props"]
    with pytest.raises(ValueError, match="不兼容"):
        scene._scene_catalog(reading, manifest, assets)
    manifest["props"]["wall-bookshelf"]["width"] = 20
    with pytest.raises(ValueError, match="已存在"):
        scene._with_added_prop(reading, shelf)
    assert "wall-bookshelf" not in scene._scene_catalog(reading, manifest, assets)[0]["candidate_props"]
    # Older layouts may already have an allocated floor position directly below the mount.
    occupied = scene._with_added_prop(empty, {
        "slot_id": "floor-1-3", "asset_id": "guitar-stand",
        "placement": {
            "slot": dict(type="surface", x=1, y=3, width=1, height=1, station_id="at-floor-1-3"),
            "station": [1, 4],
        },
    })
    catalog, _ = scene._scene_catalog(occupied, manifest, assets)
    assert "wall-bookshelf" not in catalog["candidate_props"]
    assert "bookshelf" in catalog["candidate_props"]

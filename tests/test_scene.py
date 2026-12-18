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


def proposals(*keys):
    return [{"asset_id": key, "purpose": scene.PURPOSE[key], "evidence": [1]} for key in keys]


def bookshelf_response():
    return {
        **behavior("reflecting", [
            {"action": "use_asset", "asset_id": "bookshelf", "interaction": "read", "seconds": 3},
        ], "从书架挑一本书，翻读几页。"),
        "add_props": proposals("bookshelf"),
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
    assert set(prompt) == {"observations", "catalog", "current_behavior"}
    assert prompt["observations"][0]["id"] == 1
    assert prompt["observations"][0]["text"] in str(memory["active_memory"])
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
    assert evolved["evolution_log"][1]["changes"]["add_props"] == [{"asset_id": "bookshelf", "slot_id": "east_wall"}]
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
    assert "add_props" not in latest["evolution_log"][-1]["changes"]
    context = json.loads(director.chat_json.call_args.kwargs["user"])
    assert "add_props" not in context["current_behavior"]
    assert "bookshelf" not in context["catalog"]["candidate_props"]
    assert context["catalog"]["props"][added["id"]]["interactions"] == ["read"]


def test_filled_original_slots_keep_inventory_through_twenty_updates(world):
    config, state_path, export, director, _ = world
    props = {
        "desk": "writing_desk", "tea": "tea_table",
        "east_wall": "bookshelf",
        "west_corner": "practice-drums",
        "back_center": "chess-table",
        "east_corner": "hiking-kit",
        "south_wall": "laundry-basket",
        "west_wall": "meditation-cushion",
    }
    for slot_id, asset_id in props.items():
        addition = {"slot_id": slot_id, "asset_id": asset_id}
        director.chat_json.return_value = {**behavior(), "add_props": proposals(asset_id)}
        scene.generate_scene(config, memory_for(value=f"最近的习惯：{asset_id}。"))
        assert scene._read_json(state_path)["evolution_log"][-1]["changes"]["add_props"] == [addition]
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
        assert catalog["candidate_props"]["wall-photo"]["purpose"] == "photo-display"
    assert director.chat_json.call_count == len(props) + 21
    assert state["evolution_log"][:len(props)] == full["evolution_log"]
    assert scene._read_json(export) == state["scene"]


def test_asset_only_additions_replay_mounts_and_extend_floor_capacity(world):
    config, state_path, export, director, factory = world
    for slot_id, asset_id in {
        "desk": "writing_desk", "tea": "tea_table",
        "east_wall": "bookshelf", "west_corner": "practice-drums", "back_center": "chess-table",
        "east_corner": "hiking-kit", "south_wall": "laundry-basket", "west_wall": "meditation-cushion",
    }.items():
        director.chat_json.return_value = {
            **behavior(), "add_props": proposals(asset_id),
        }
        scene.generate_scene(config, memory_for(value=asset_id))
    saved = scene._read_json(state_path)
    assert len(saved["scene"]["props"]) == 8

    for asset_id in ("desk-plant", "wall-photo", "wall-calendar", "cleaning-caddy"):
        director.chat_json.return_value = {**behavior(), "add_props": proposals(asset_id)}
        memory = memory_for(value=asset_id)
        scene.generate_scene(config, memory)
        state = scene._read_json(state_path)
        assert state["scene"]["props"][-1]["asset_id"] == asset_id
        assert "placement" in state["evolution_log"][-1]["changes"]["add_props"][0]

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
        state["evolution_log"][0]["changes"]["add_props"][0]["slot_id"] = "west_corner"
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

    director.chat_json.return_value = {**bookshelf_response(), "add_props": proposals("bookshelf", "tea_table")}
    changed = memory_for(value="每晚阅读和喝茶。")
    with monkeypatch.context() as patch:
        patch.setattr(scene, "safe_write_json", write)
        scene.generate_scene(config, changed)
    assert export.read_bytes() == old_export
    assert (state_path.read_bytes() == old_state) == (failed_target == "state")

    scene.generate_scene(config, changed)
    assert scene._read_json(export) == scene._read_json(state_path)["scene"]
    assert scene._read_json(state_path)["revision"] == 2
    assert len(scene._read_json(export)["props"]) == 2
    assert len(scene._read_json(state_path)["evolution_log"][-1]["changes"]["add_props"]) == 2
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


def test_empty_studio_supports_single_additions(world):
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
                {"action": "use_asset", "asset_id": asset, "interaction": action, "seconds": 2},
            ]),
            "add_props": proposals(asset),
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
    director.chat_json.return_value = {**behavior(), "add_props": proposals("wall-bookshelf")}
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
    manifest["props"]["wall-bookshelf"]["width"] = 24
    assert "wall-bookshelf" not in scene._scene_catalog(empty, manifest, assets)[0]["candidate_props"]
    with pytest.raises(ValueError, match="不兼容"):
        scene._scene_catalog(reading, manifest, assets)
    manifest["props"]["wall-bookshelf"]["width"] = 23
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


def test_two_habits_one_revision(world):
    config, state_path, export, director, _ = world
    memory = memory_for(value="每天写作，每晚喝茶，持续一年。")
    director.chat_json.return_value = {
        **behavior(), "add_props": [
            {"asset_id": "writing_desk", "purpose": "writing", "evidence": [1]},
            {"asset_id": "tea_table", "purpose": "tea", "evidence": [1]},
        ],
    }
    scene.generate_scene(config, memory)
    director.chat_json.assert_called_once()
    state = scene._read_json(state_path)
    assert state["revision"] == 1
    assert [p["asset_id"] for p in state["scene"]["props"]] == ["writing_desk", "tea_table"]
    assert [p["slot_id"] for p in state["evolution_log"][0]["changes"]["add_props"]] == ["desk", "tea"]
    export.unlink()
    scene.generate_scene(config, memory)
    assert scene._read_json(export) == state["scene"]
    assert scene._read_json(state_path) == state
    director.chat_json.assert_called_once()


def batch(keys, target=None, interaction="play"):
    script = None if not target else [
        {"action": "use_asset", "asset_id": target, "interaction": interaction, "seconds": 2}]
    return {**behavior(script=script), "add_props": proposals(*keys)}


def test_nine_choices_same_result_split_or_together(world):
    config, state_path, export, director, _ = world
    keys = ("writing_desk bookshelf tea_table practice-drums guitar-stand stretching-mat "
            "wall-calendar desk-timer desk-plant").split()
    director.chat_json.return_value = batch(keys, "guitar-stand")
    scene.generate_scene(config, memory_for())
    together = scene._read_json(export)
    context = json.loads(director.chat_json.call_args.kwargs["user"])
    assert context["catalog"]["candidate_props"]["desk-timer"]["requires"] == "writing_desk"
    assert [p["asset_id"] for p in together["props"]] == keys[:-1]
    assert together["script"][0]["station_id"] == "at_back_center"
    assert together["script"][1]["prop_id"] == "prop-back_center"
    split = {**config, "notes_vault_path": str(state_path.parent / "split")}
    for index, group in enumerate((keys[:4], keys[4:])):
        director.chat_json.return_value = batch(group, "guitar-stand" if index else None)
        scene.generate_scene(split, memory_for(value=str(index)))
    assert scene._read_json(export) == together
    assert director.chat_json.call_count == 3


def test_host_order_and_reading_synonyms(world):
    config, _, export, director, _ = world
    director.chat_json.return_value = batch(
        ["desk-timer", "writing_desk", "wall-bookshelf", "bookshelf", "reading-chair"], "bookshelf", "read")
    scene.generate_scene(config, memory_for())
    room = scene._read_json(export)
    assert [p["asset_id"] for p in room["props"]] == ["writing_desk", "desk-timer", "wall-bookshelf"]
    assert room["script"][-1]["prop_id"] == "prop-wall-books"
    director.chat_json.return_value = behavior()
    scene.generate_scene(config, memory_for(value="仍在读书"))
    offered = json.loads(director.chat_json.call_args.kwargs["user"])["catalog"]["candidate_props"]
    assert not {"reading-chair", "bookshelf", "desk-plant"} & offered.keys()


@pytest.mark.parametrize("invalid", [
    proposals("tea_table", "tea_table"),
    [{**proposals("tea_table")[0], "slot_id": "tea"}],
    [{**proposals("tea_table")[0], "purpose": "coffee"}],
    [{**proposals("tea_table")[0], "evidence": [2]}],
    [{**proposals("tea_table")[0], "evidence": []}],
    [{**proposals("tea_table")[0], "asset_id": "unknown"}],
])
def test_invalid_batch_retries_without_partial_state(world, invalid):
    config, state_path, export, director, _ = world
    director.chat_json.return_value = {**behavior(), "add_props": proposals("writing_desk") + invalid}
    scene.generate_scene(config, memory_for())
    assert director.chat_json.call_count == 2
    assert not state_path.exists() and not export.exists()


def test_no_host_and_blocked_drums_fall_back_without_retry(world):
    config, state_path, export, director, _ = world
    director.chat_json.return_value = batch(["desk-timer"], "desk-timer", "write")
    scene.generate_scene(config, memory_for())
    assert scene._read_json(export)["props"] == []
    keys = ("writing_desk tea_table bookshelf stretching-mat kitchen-prep-cart keyboard-piano "
            "laundry-basket meditation-cushion cleaning-caddy hiking-kit record-player "
            "baking-station photography-kit practice-drums cello-stand").split()
    director.chat_json.return_value = batch(keys, "practice-drums")
    scene.generate_scene(config, memory_for(value="每天练鼓和大提琴"))
    room = scene._read_json(export)
    assert [p["asset_id"] for p in room["props"]] == keys[:-2] + ["cello-stand"]
    assert room["script"] == [{"action": "wait", "seconds": 3}]
    assert scene._read_json(state_path)["revision"] == director.chat_json.call_count == 2


def test_nineteen_then_sports_then_full_twenty_updates(world):
    config, state_path, export, director, _ = world
    keys = ("hiking-kit chess-table kitchen-prep-cart cello-stand reading-chair watercolor-set "
            "reading-footstool seedling-tray wall-map pour-over-coffee knitting-basket floor-harp "
            "tea_table baking-station wall-photo meditation-cushion photography-kit laundry-basket guitar-stand").split()
    director.chat_json.return_value = batch(keys)
    scene.generate_scene(config, memory_for())
    full = scene._read_json(export)
    assert [p["asset_id"] for p in full["props"]] == keys
    # The remaining gap fits only some single-tile items. Recompute after each addition.
    director.chat_json.return_value = batch(["running-shoes", "basketball-stand"])
    scene.generate_scene(config, memory_for(value="每周跑步和打篮球"))
    offered = json.loads(director.chat_json.call_args.kwargs["user"])["catalog"]["candidate_props"]
    assert set(offered) == {"running-shoes", "basketball-stand", "headphone-stand", "suitcase"}
    full = scene._read_json(export)
    assert [p["asset_id"] for p in full["props"]] == keys + ["running-shoes"]
    for i in range(20):
        director.chat_json.return_value = behavior(description=f"思考第{i}天。")
        scene.generate_scene(config, memory_for(value=str(i)))
        assert not json.loads(director.chat_json.call_args.kwargs["user"])["catalog"]["candidate_props"]
    assert scene._read_json(state_path)["revision"] == director.chat_json.call_count == 22
    assert scene._read_json(export)["props"] == full["props"]


@pytest.mark.parametrize("version", [1, 2])
def test_old_single_placement_and_new_batch_replay(world, version):
    config, state_path, export, director, _ = world
    director.chat_json.return_value = batch(["wall-calendar"])
    scene.generate_scene(config, memory_for())
    state = scene._read_json(state_path)
    state["schema_version"] = version
    if version == 1:
        old = scene._read_json(scene.DASHBOARD_DIR / "fixtures/studio-furnished-v1.json")
        state["scene"]["props"][:0] = old["props"]
    changes = state["evolution_log"][0]["changes"]
    changes["add_prop"] = changes.pop("add_props")[0]
    utils.safe_write_json(state_path, state)
    director.chat_json.return_value = batch(["cello-stand", "wall-map"])
    memory = memory_for(value="每天拉琴，规划旅行。")
    scene.generate_scene(config, memory)
    updated = scene._read_json(state_path)
    assert updated["evolution_log"][:-1] == state["evolution_log"]
    assert updated["scene"]["props"][:-2] == state["scene"]["props"]
    export.unlink()
    scene.generate_scene(config, memory)
    assert scene._read_json(export) == updated["scene"]
    assert director.chat_json.call_count == 2


def test_desk_lamp_and_catalog_coverage(world):
    config, _, export, director, _ = world
    manifest = scene._read_json(scene.DASHBOARD_DIR / "assets/assets_manifest.json")
    assert scene.PURPOSE.keys() == manifest["props"].keys()
    keys = ("writing_desk tea_table desk-plant wall-photo wall-calendar bookshelf pour-over-coffee "
            "laptop-dock meditation-cushion bedtime-table laundry-basket").split()
    director.chat_json.return_value = batch(keys)
    scene.generate_scene(config, memory_for())
    room = scene._read_json(export)
    assert room["props"][-2]["slot_id"] == "south_wall"
    assert room["props"][-1]["slot_id"] != "west_wall"


def test_seeded_year_retains_early_habit_and_archive(world):
    from scripts.memory import compress_memory, DOMAINS

    config, _, export, director, _ = world
    fixtures = scene.PROJECT_ROOT / "tests/fixtures/vaults"
    memory = scene._read_json(fixtures / "seeded-history/.mindraft/memory.json")
    archive = list(memory["history_archive"])
    routines = memory["active_memory"]["life"]["current_routines"]
    routines.extend([f"第{i}天，坚持每天练大提琴。" for i in range(100)])
    routines.extend([f"第{i}天，整理记录。" for i in range(100, 365)])
    compressor = Mock()
    compressor.chat_json.return_value = {**dict.fromkeys(DOMAINS, ""), "life": "一直每天练大提琴。"}
    assert compress_memory(memory, compressor, config)
    assert memory["history_archive"][:-1] == archive
    assert any("练大提琴" in str(call.kwargs["user"]) for call in compressor.chat_json.call_args_list)

    def from_condensed(system, user):
        rows = json.loads(user)["observations"]
        evidence = next(row for row in rows if "练大提琴" in row["text"])
        assert evidence["field"] == "_condensed"
        result = batch(["cello-stand"], "cello-stand")
        result["add_props"][0]["evidence"] = [evidence["id"]]
        return result

    director.chat_json.side_effect = from_condensed
    scene.generate_scene(config, memory)
    assert [p["asset_id"] for p in scene._read_json(export)["props"]] == ["cello-stand"]


@pytest.mark.parametrize("name", ["empty", "everyday-mixed", "incremental"])
def test_fixture_observations_rebuild(world, name):
    config, _, export, director, _ = world
    folder = scene.PROJECT_ROOT / "tests/fixtures/vaults" / name
    memory = create_initial_memory()
    for part in ("raw_notes", "next_notes"):
        notes = sorted((folder / part).glob("*.md"))
        memory["active_memory"]["life"]["current_routines"].extend(path.read_text() for path in notes)
        scene.generate_scene(config, memory)
        if export.exists():
            export.unlink()
            scene.generate_scene(config, memory)
            assert scene._read_json(export)["props"] == []
    assert director.chat_json.call_count == {"empty": 0, "everyday-mixed": 1, "incremental": 2}[name]


def test_rules_and_prompt_invalidate_cache_without_phantom_revision(world, monkeypatch):
    config, state_path, _, director, _ = world
    memory = memory_for()
    scene.generate_scene(config, memory)
    initial = scene._read_json(state_path)
    monkeypatch.setattr(scene, "DIRECTOR_RULES_VERSION", scene.DIRECTOR_RULES_VERSION + 1)
    scene.generate_scene(config, memory)
    monkeypatch.setattr(scene, "SCENE_DIRECTOR_ROLE", scene.SCENE_DIRECTOR_ROLE + "\n")
    scene.generate_scene(config, memory)
    scene.generate_scene(config, memory)
    assert director.chat_json.call_count == 3
    current = scene._read_json(state_path)
    assert current["input_hash"] != initial["input_hash"]
    assert current["evolution_log"] == initial["evolution_log"]


def test_missing_target_does_not_hide_invalid_interaction(world):
    config, state_path, _, director, _ = world
    result = batch(["desk-timer"], "desk-timer", "write")
    result["script"].append({"action": "interact", "prop_id": "fake", "interaction": "write", "seconds": 2})
    director.chat_json.return_value = result
    scene.generate_scene(config, memory_for())
    assert director.chat_json.call_count == 2
    assert not state_path.exists()


def test_explicit_negative_clauses_do_not_furnish_or_hide_valid_habit(world):
    config, _, export, director, _ = world
    director.chat_json.return_value = batch(
        ["baking-station", "floor-harp", "guitar-stand", "tea_table", "cello-stand"], "cello-stand")
    scene.generate_scene(config, memory_for(value=(
        "我想学烘焙，朋友每天弹竖琴，去年已停止练吉他。只去过一次茶馆。我每晚拉大提琴。")))
    assert [p["asset_id"] for p in scene._read_json(export)["props"]] == ["cello-stand"]
    director.chat_json.assert_called_once()


def test_easel_cannot_hide_resident_at_back_center(world):
    from scripts.studio import sprite, station_guard

    assets = scene.DASHBOARD_DIR / "assets"
    manifest = scene._read_json(assets / "assets_manifest.json")
    room = scene._read_json(scene.DASHBOARD_DIR / "fixtures/studio-scene.json")["room"]
    resident = manifest["characters"]["resident"]
    stations = {k: tuple(v) for k, v in room["stations"].items()}
    obscures = station_guard(resident, manifest, assets, stations, room, {}, {})
    for x, expected in [(6, True), (8, False)]:
        slot = dict(x=x, y=6, width=2, height=1)
        art = sprite(manifest["props"]["sketching-easel"], slot, manifest, assets)
        assert obscures(slot, art, None) is expected


def test_coffee_art_revision_preserves_placement_next_to_desk():
    assets = scene.DASHBOARD_DIR / "assets"
    manifest = scene._read_json(assets / "assets_manifest.json")
    room = scene._read_json(scene.DASHBOARD_DIR / "fixtures/studio-scene.json")
    for key in ("cello-stand", "floor-harp", "bookshelf", "meditation-cushion", "writing_desk"):
        catalog, _ = scene._scene_catalog(room, manifest, assets)
        room = scene._with_added_prop(room, scene._resolve_addition({"asset_id": key}, catalog))
    catalog, _ = scene._scene_catalog(room, manifest, assets)
    # The smaller display sprite alone would select west_wall.
    assert catalog["_locations"]["pour-over-coffee"]["slot_id"] == "south_wall"


def test_directional_frames_stay_inside_the_sheet():
    assets = scene.DASHBOARD_DIR / "assets"
    room = scene._read_json(scene.DASHBOARD_DIR / "fixtures/studio-scene.json")
    manifest = scene._read_json(assets / "assets_manifest.json")
    actor = manifest["characters"]["resident"]
    actor["frames"] -= 1
    with pytest.raises(ValueError, match="无效帧"):
        scene._scene_catalog(room, manifest, assets)
    del actor["facing_offsets"]
    actor["frames"] = 4
    scene._scene_catalog(room, manifest, assets, offer=False)


SPORTS = {
    "dumbbell-rack": "力量训练",
    "running-shoes": "跑步",
    "bicycle": "骑行",
    "basketball-stand": "打篮球",
    "badminton-kit": "打羽毛球",
}


@pytest.mark.parametrize("target", SPORTS)
def test_sports_independent_habits_pack_and_replay(world, target):
    config, state_path, export, director, _ = world
    signal = "每周坚持" + "、".join(SPORTS.values())
    director.chat_json.return_value = batch(SPORTS, target, "pack")
    scene.generate_scene(config, memory_for(value=signal))
    room = scene._read_json(export)
    assert [p["asset_id"] for p in room["props"]] == list(SPORTS)
    prop = next(p for p in room["props"] if p["asset_id"] == target)
    assert room["script"][0]["station_id"] == room["room"]["slots"][prop["slot_id"]]["station_id"]
    assert room["script"][1] == dict(action="interact", prop_id=prop["id"], interaction="pack", seconds=2)
    director.chat_json.return_value = behavior()
    scene.generate_scene(config, memory_for(value=signal + "，又过了一周"))
    offered = json.loads(director.chat_json.call_args.kwargs["user"])["catalog"]["candidate_props"]
    assert SPORTS.keys().isdisjoint(offered)
    assert scene._read_json(state_path)["scene"]["props"] == room["props"]


@pytest.mark.parametrize("pattern", [
    "我想尝试{}", "我只试过一次{}", "朋友每周{}", "从不{}", "已经停止{}",
    "每周健身，想买跑鞋，只看自行车比赛，只看篮球比赛，每周参加球类活动",
])
def test_sports_counterexamples_veto_bad_proposals(world, pattern):
    config, _, export, director, _ = world
    director.chat_json.return_value = batch(SPORTS, "bicycle", "pack")
    scene.generate_scene(config, memory_for(value="。".join(pattern.format(x) for x in SPORTS.values())))
    room = scene._read_json(export)
    assert room["props"] == []
    assert room["script"] == [{"action": "wait", "seconds": 3}]
    director.chat_json.assert_called_once()


@pytest.mark.parametrize("signal,expected", [
    ("每周在家看电影，每天追剧", ["tv-stand"]),
    ("我每晚追剧，朋友每周玩主机游戏", ["tv-stand"]),
    ("我每周玩主机游戏，只刷短视频", ["console-station"]),
    ("我周末玩 Switch，平日摘录影评", ["console-station"]),
    ("我每周开发主机游戏，看游戏直播，去电影院看电影", []),
    ("我每周玩游戏，每天玩手机游戏、用电脑办公", []),
    ("朋友每周在家看电影。家人每天玩主机游戏", []),
    ("我只试过一次在家看电影。已经停止玩主机游戏", []),
    ("我打算追剧，想买游戏主机", []),
    ("我从不在家看电影。我不玩主机游戏", []),
])
def test_entertainment_checks_cited_activities_separately(world, signal, expected):
    config, _, export, director, _ = world
    director.chat_json.return_value = batch(["tv-stand", "console-station"])
    scene.generate_scene(config, memory_for(value=signal))
    assert [p["asset_id"] for p in scene._read_json(export)["props"]] == expected
    director.chat_json.assert_called_once()


def test_entertainment_distinct_evidence_replay_and_action(world):
    config, state, export, director, _ = world
    observations = ["我每周家庭观影", "我每晚玩主机游戏", "每天听播客"]
    memory = memory_for("life", "current_routines", observations)
    proposal = batch(["tv-stand", "console-station", "record-player"], "tv-stand", "wind_down")
    for i, prop in enumerate(proposal["add_props"], 1):
        prop["evidence"] = [i]
    proposal["script"].append(dict(action="use_asset", asset_id="console-station", interaction="play", seconds=2))
    director.chat_json.return_value = proposal
    scene.generate_scene(config, memory)
    room = scene._read_json(export)
    assert [p["asset_id"] for p in room["props"]] == ["tv-stand", "console-station"]
    assert [s["interaction"] for s in room["script"] if s["action"] == "interact"] == ["wind_down", "play"]
    export.unlink()
    scene.generate_scene(config, memory)
    assert scene._read_json(export) == room
    director.chat_json.assert_called_once()
    director.chat_json.return_value = behavior()
    scene.generate_scene(config, memory_for(value="我最近还在追剧，周末玩主机游戏"))
    offered = json.loads(director.chat_json.call_args.kwargs["user"])["catalog"]["candidate_props"]
    assert {"tv-stand", "console-station"}.isdisjoint(offered)
    assert scene._read_json(state)["scene"]["props"] == room["props"]


@pytest.mark.parametrize("signal,expected", [
    ("每周玩桌游，每天听播客", []),
    ("每周玩桌游，也下围棋。听播客也听音乐", ["chess-table", "record-player"]),
])
def test_entertainment_does_not_substitute_unrelated_props(world, signal, expected):
    config, _, export, director, _ = world
    director.chat_json.return_value = batch(["chess-table", "record-player"])
    scene.generate_scene(config, memory_for(value=signal))
    assert [p["asset_id"] for p in scene._read_json(export)["props"]] == expected


@pytest.mark.parametrize("signal,expected", [
    ("每天喂猫，打算养狗", ["cat-tree"]),
    ("我从不养猫，每晚牵狗出门散步", ["dog-bed"]),
    ("我每天清理猫砂，每晚遛狗", ["cat-tree", "dog-bed"]),
    ("我每天看猫视频，散步常偶遇犬只", []),
    ("我想养猫，计划带狗出门", []),
    ("我只喂过一次猫，只遛过一次狗", []),
    ("朋友每周喂猫，邻居每天遛狗", []),
    ("我不养猫，从不遛狗", []),
    ("我已经停止养猫，不再遛狗", []),
    ("我买了猫砂，周末看别人遛狗", []),
])
def test_pet_evidence(world, signal, expected):
    config, _, export, director, _ = world
    director.chat_json.return_value = batch(["cat-tree", "dog-bed"])
    scene.generate_scene(config, memory_for(value=signal))
    assert [p["asset_id"] for p in scene._read_json(export)["props"]] == expected
    director.chat_json.assert_called_once()


def test_pet_stations_and_replay(world):
    config, _, export, director, _ = world
    memory = memory_for("life", "current_routines", ["每天喂猫", "每晚遛狗"])
    pets = ["cat-tree", "dog-bed"]
    proposal = batch(pets, "cat-tree", "clean")
    proposal["add_props"][1]["evidence"] = [2]
    proposal["script"].append(dict(action="use_asset", asset_id="dog-bed", interaction="pack", seconds=2))
    director.chat_json.return_value = proposal
    scene.generate_scene(config, memory)
    room = scene._read_json(export)
    assert [p["asset_id"] for p in room["props"]] == pets
    assert [s["interaction"] for s in room["script"] if s["action"] == "interact"] == ["clean", "pack"]
    export.unlink()
    scene.generate_scene(config, memory)
    assert scene._read_json(export) == room
    director.chat_json.assert_called_once()
    director.chat_json.return_value = behavior()
    scene.generate_scene(config, memory_for(value="我每天都遛狗和喂猫"))
    offered = json.loads(director.chat_json.call_args.kwargs["user"])["catalog"]["candidate_props"]
    assert set(pets).isdisjoint(offered)
    assert scene._read_json(export)["props"] == room["props"]


FINAL_HABITS = [
    ("healthy-meal-station", "按营养计划称量并分装备餐", "做饭", "cook"),
    ("vocal-mic", "练唱", "线上会议", "play"),
    ("headphone-stand", "听播客", "听音乐", "listen"),
    ("suitcase", "出行打包", "规划行程", "pack"),
    ("vanity-table", "护肤", "普通洗漱", "wind_down"),
    ("sofa", "在沙发放松", "一次疲劳", "wind_down"),
]


@pytest.mark.parametrize("key,positive,negative,action", FINAL_HABITS)
def test_studio_final_habits(world, key, positive, negative, action):
    config, _, export, director, _ = world
    for pattern in ["我想尝试{}", "朋友每周都在{}", "我只试过一次{}", "我从不{}", "我已经停止{}"]:
        assert scene.counterexample(scene.PURPOSE[key], [pattern.format(positive)])
    proposal = batch([key], key, action)
    director.chat_json.return_value = proposal
    scene.generate_scene(config, memory_for(value="每周" + negative))
    assert not scene._read_json(export)["props"]
    memory = memory_for(value="每周" + positive)
    scene.generate_scene(config, memory)
    room = scene._read_json(export)
    assert [p["asset_id"] for p in room["props"]] == [key]
    assert room["script"][1]["interaction"] == action
    export.unlink()
    scene.generate_scene(config, memory)
    assert scene._read_json(export) == room
    assert director.chat_json.call_count == 2


@pytest.mark.parametrize("signal,proposed,expected", [
    ("每周按营养计划称量并分装备餐", "kitchen-prep-cart healthy-meal-station", "healthy-meal-station"),
    ("每天按营养称量分装食材", "kitchen-prep-cart healthy-meal-station", "healthy-meal-station"),
    ("每天做饭，每周按营养计划分装备餐", "kitchen-prep-cart healthy-meal-station",
     "kitchen-prep-cart healthy-meal-station"),
    ("每天听有声书，每天练普拉提", "record-player stretching-mat headphone-stand",
     "stretching-mat headphone-stand"),
    ("每晚听音乐，每周练唱、数字绘画、拼装模型", "sewing-station sketching-easel watercolor-set record-player vocal-mic",
     "record-player vocal-mic"),
    ("每周旅行打包，我没有规划行程", "wall-map suitcase", "suitcase"),
    ("每天备考，每周出行打包", "writing_desk hiking-kit wall-map suitcase", "writing_desk suitcase"),
])
def test_specific_activities_do_not_imply_other_props(world, signal, proposed, expected):
    config, _, export, director, _ = world
    director.chat_json.return_value = batch(proposed.split())
    scene.generate_scene(config, memory_for(value=signal))
    assert [p["asset_id"] for p in scene._read_json(export)["props"]] == expected.split()


@pytest.mark.parametrize("key,habit,related,action", [
    ("writing_desk", "备考", "写作", "write"),
    ("stretching-mat", "练瑜伽", "拉伸", "stretch"),
])
def test_existing_studio_assets_cover_related_habits(world, key, habit, related, action):
    config, _, export, director, _ = world
    for pattern in ["我想尝试{}", "朋友每周都在{}", "我只试过一次{}", "我从不{}", "我已经停止{}"]:
        assert scene.counterexample(scene.PURPOSE[key], [pattern.format(habit)])
    director.chat_json.return_value = batch([key], key, action)
    scene.generate_scene(config, memory_for(value="每天" + habit))
    room = scene._read_json(export)
    assert [p["asset_id"] for p in room["props"]] == [key]
    assert room["script"][1]["interaction"] == action
    director.chat_json.return_value = behavior(script=room["script"])
    scene.generate_scene(config, memory_for(value=f"每天{related}，每周{habit}"))
    catalog = json.loads(director.chat_json.call_args.kwargs["user"])["catalog"]
    assert key not in catalog["candidate_props"]
    assert scene._read_json(export)["props"] == room["props"]
    assert director.chat_json.call_count == 2

"""First-run diagnostics and isolation of the shared Dashboard export directory."""
import json
import sys
from http.server import ThreadingHTTPServer
from threading import Thread
from urllib.error import HTTPError
from urllib.request import urlopen
from unittest.mock import Mock

import pytest

import run
from scripts import analyze
from scripts.memory_state import create_initial_memory
from scripts.serve import make_handler
from scripts.utils import get_memory_path, get_scene_state_path, safe_write_json
from tests.test_analyze import FakeLLM


def test_help_shows_product_name(monkeypatch, capsys):
    monkeypatch.setattr(sys, "argv", ["run.py", "--help"])
    with pytest.raises(SystemExit) as exit_info:
        run.main()
    assert exit_info.value.code == 0
    assert "Mindaria" in capsys.readouterr().out


@pytest.mark.parametrize("key", ["", "  ", "${DEEPSEEK_API_KEY}", "your_deepseek_api_key_here"])
def test_missing_key_fails_before_mutation(tmp_path, monkeypatch, capsys, key):
    (tmp_path / "raw_notes").mkdir()
    config = {"notes_vault_path": str(tmp_path), "llm_provider": "deepseek", "api_keys": {"deepseek": key}}
    monkeypatch.setattr(run, "load_config", lambda: config)
    monkeypatch.setattr(sys, "argv", ["run.py"])
    monkeypatch.setattr(run, "get_process_lock", lambda: pytest.fail("analysis started"))
    with pytest.raises(SystemExit) as error:
        run.main()
    assert error.value.code == 2
    assert "DEEPSEEK_API_KEY" in capsys.readouterr().err
    assert not (tmp_path / ".mindraft").exists()


def test_wrong_path_does_not_create_a_new_vault(tmp_path, monkeypatch, capsys):
    vault = tmp_path / "typo"
    monkeypatch.setattr(run, "load_config", lambda: {"notes_vault_path": str(vault)})
    monkeypatch.setattr(sys, "argv", ["run.py", "--analyze"])
    with pytest.raises(SystemExit):
        run.main()
    assert "notes_vault_path" in capsys.readouterr().err
    assert not vault.exists()


def test_two_vaults_share_project_but_never_serve_each_others_data(tmp_path, monkeypatch):
    dashboard = tmp_path / "dashboard"
    data = dashboard / "data"
    monkeypatch.setattr(analyze, "DASHBOARD_DATA_DIR", data)
    first, second = ({"notes_vault_path": str(tmp_path / name)} for name in ["first", "second"])
    (tmp_path / "second").mkdir()
    memory = create_initial_memory()
    memory["meta"]["processed_notes"] = ["one.md"]
    memory["active_memory"]["work"]["goals"] = ["private"]
    safe_write_json(get_memory_path(first), memory)
    monkeypatch.setattr(analyze, "get_llm", lambda _: FakeLLM())
    analyze.generate_dashboard_data(first)
    scene = {"description": "private"}
    safe_write_json(get_scene_state_path(first), {"scene": scene})
    safe_write_json(data / "scene.json", scene)
    files = list(data.glob("*.json"))
    assert len(files) == 7
    with ThreadingHTTPServer(("127.0.0.1", 0), make_handler(second, dashboard)) as server:
        thread = Thread(target=server.serve_forever)
        thread.start()
        base = f"http://127.0.0.1:{server.server_port}/data/"

        def hidden(name):
            with pytest.raises(HTTPError) as error:
                urlopen(base + name)
            assert error.value.code == 404

        try:
            for path in files:
                hidden(path.name)
                legacy = json.loads(path.read_bytes())
                legacy.pop("vault_id", None)
                safe_write_json(path, legacy)
                hidden(path.name)
            # Refresh replaces just two files. The rest must never bleed through.
            empty = create_initial_memory()
            analyze.export_note_data(second, empty)
            assert json.load(urlopen(base + "stats.json"))["total_notes"] == 0
            hidden("summaries.json")
            hidden("scene.json")
            model = Mock(side_effect=AssertionError("empty vault requested a summary"))
            monkeypatch.setattr(analyze, "get_llm", model)
            analyze.generate_dashboard_data(second)
            model.assert_not_called()
            assert json.load(urlopen(base + "config.json"))["dashboard_title"] == "Mindaria"
            assert json.load(urlopen(base + "summaries.json"))["daily_insight"] == ""
            hidden("scene.json")
            (tmp_path / "second").rename(tmp_path / "previous")
            (tmp_path / "second").mkdir()
            hidden("summaries.json")
            # An already running server observes a later export by the other vault.
            monkeypatch.setattr(analyze, "get_llm", lambda _: FakeLLM())
            analyze.generate_dashboard_data(first)
            for path in files:
                hidden(path.name)
        finally:
            server.shutdown()
            thread.join()


def test_authentication_failure_does_not_repeat_provider_credentials():
    from scripts.llm_calls import validated_call_with_retry

    error = RuntimeError("rejected sample-secret")
    error.status_code = 401
    callback = Mock(side_effect=error)
    with pytest.raises(ValueError, match="API key") as result:
        validated_call_with_retry(callback, {})
    assert "sample-secret" not in str(result.value)
    assert callback.call_count == 2

"""Tests del script de exportación de la demo, sin llamar a OpenAI ni a Langfuse."""

import json

import pytest

from scripts.export_demo_data import build_pair_record, fetch_observations
from tests.test_trace_format import fixture

TRACE = {"trace_id": "trace-1", "public_url": None, "total_latency_ms": 8000, "total_tokens": 0, "spans": []}
RESULT = {"sections_changed": ["3. Honorarios"], "topics_touched": ["precio"], "summary_of_the_change": "x"}
EXPECTED = {
    "title": {"es": "Servicios de Mantenimiento", "en": "Maintenance Services"},
    "complexity": "simple",
    "es": ["Cláusula 3"],
    "en": ["Clause 3"],
}


def test_fetch_retries_until_complete():
    root_only = [o for o in fixture() if o["id"] == "root"]
    responses = [root_only, fixture()]
    calls = []

    def fake_fetch(trace_id):
        calls.append(trace_id)
        return responses[len(calls) - 1]

    # La etapa extraction_agent del fixture no tiene generations: se agregan para que esté completo
    complete = fixture()
    complete.append({**complete[-1], "id": "g4", "parentObservationId": "s4"})
    responses[1] = complete

    assert fetch_observations("trace-1", fetch=fake_fetch, interval_s=0) == complete
    assert len(calls) == 2


def test_fetch_times_out_with_trace_id():
    with pytest.raises(RuntimeError, match="trace-1"):
        fetch_observations("trace-1", fetch=lambda trace_id: fixture(), timeout_s=0, interval_s=0)


def test_pair_record_shape():
    record = build_pair_record(4, RESULT, TRACE, EXPECTED)
    assert record["id"] == "pair-4"
    assert record["title"] == EXPECTED["title"]
    assert record["complexity"] == "simple"
    assert record["images"]["original"] == "/data/img/documento_4__original.png"
    assert record["images"]["amendment"] == "/data/img/documento_4__enmienda.png"
    assert record["expected_changes"] == {"es": ["Cláusula 3"], "en": ["Clause 3"]}
    assert record["result"] == RESULT
    assert record["trace"] == TRACE


def test_record_has_no_secrets(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "sk-test-123")
    monkeypatch.setenv("LANGFUSE_SECRET_KEY", "sk-lf-xyz")
    dumped = json.dumps(build_pair_record(4, RESULT, TRACE, EXPECTED))
    assert "sk-test-123" not in dumped
    assert "sk-lf-xyz" not in dumped


def test_parse_io_decodes_json_strings():
    from scripts.export_demo_data import _parse_io

    # La API v2 devuelve input/output como strings crudos
    assert _parse_io('{"path": "a.png"}') == {"path": "a.png"}
    assert _parse_io('"texto transcripto"') == "texto transcripto"
    assert _parse_io("texto sin comillas") == "texto sin comillas"
    assert _parse_io(None) is None


def test_record_keeps_only_file_names_in_stage_paths():
    local = r"C:\Users\someone\proj\data\test_contracts\documento_4__original.png"
    trace = {**TRACE, "spans": [{"name": "parse_original_contract", "input": {"path": local}, "children": []}]}
    record = build_pair_record(4, RESULT, trace, EXPECTED)
    assert record["trace"]["spans"][0]["input"]["path"] == "documento_4__original.png"
    assert "someone" not in json.dumps(record)


def test_pipeline_gets_paths_relative_to_project_root():
    from scripts.export_demo_data import CONTRACTS_DIR, _relative_path
    assert _relative_path(CONTRACTS_DIR / "documento_1__original.png") == "data/test_contracts/documento_1__original.png"

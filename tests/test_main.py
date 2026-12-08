"""Tests de run_pipeline y run_pipeline_with_trace sin llamar a OpenAI."""

import pytest

import src.main as main
from src.models import ContractChangeOutput

FAKE_RESULT = ContractChangeOutput(
    sections_changed=["3. Honorarios"], topics_touched=["precio"], summary_of_the_change="x"
)


@pytest.fixture(autouse=True)
def fake_stages(monkeypatch):
    monkeypatch.setattr(main, "validate_image", lambda path: "image/png")
    monkeypatch.setattr(main, "run_stages", lambda *args: FAKE_RESULT)


def test_run_pipeline_returns_result_only():
    assert main.run_pipeline("a.png", "b.png") == FAKE_RESULT


def test_run_pipeline_with_trace_returns_tuple():
    result, trace_id = main.run_pipeline_with_trace("a.png", "b.png")
    assert result.sections_changed == ["3. Honorarios"]
    assert trace_id is None or isinstance(trace_id, str)

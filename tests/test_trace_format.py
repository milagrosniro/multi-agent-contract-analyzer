"""Tests de build_trace con observaciones simuladas de la API de Langfuse."""

from scripts.trace_format import build_trace

STAGES = ["parse_original_contract", "parse_amendment_contract", "contextualization_agent", "extraction_agent"]


def at(seconds: float) -> str:
    return f"2026-12-08T10:00:{seconds:06.3f}Z"


def obs(id, name, type, start, end, parent=None, model=None, usage=None):
    return {
        "id": id, "name": name, "type": type, "startTime": at(start), "endTime": at(end),
        "parentObservationId": parent, "input": {"in": name}, "output": f"out {name}",
        "model": model, "usageDetails": usage,
    }


def fixture(with_agent_generations=True):
    observations = [
        obs("root", "contract-analysis", "SPAN", 0, 8),
        obs("s1", STAGES[0], "SPAN", 0, 3.9),
        obs("g1", "vision_transcription", "GENERATION", 0.1, 3.8, "s1", "gpt-4o",
            {"input": 100, "output": 20, "total": 120}),
        obs("s2", STAGES[1], "SPAN", 0, 3.7),
        obs("g2", "vision_transcription", "GENERATION", 0.1, 3.6, "s2", "gpt-4o",
            {"input": 50, "output": 5, "total": 55}),
        obs("s3", STAGES[2], "AGENT", 3.9, 5.5),
        obs("s4", STAGES[3], "AGENT", 5.5, 8),
    ]
    if with_agent_generations:
        observations += [
            obs("c3", "RunnableSequence", "CHAIN", 3.9, 5.5, "s3"),
            obs("g3", "ChatOpenAI", "GENERATION", 4, 5.4, "c3", "gpt-4o", {"input": 300, "output": 80, "total": 380}),
        ]
    for o in observations[1:]:
        if o["parentObservationId"] is None:
            o["parentObservationId"] = "root"
    return observations


def test_stages_in_order():
    t = build_trace(fixture(), "trace-1", "https://lf/public")
    assert [s["name"] for s in t["spans"]] == STAGES


def test_tokens_summed_from_children():
    observations = fixture()
    # Segunda generation dentro de la primera etapa
    observations.append(obs("g1b", "vision_transcription", "GENERATION", 0.2, 3.0, "s1", "gpt-4o",
                            {"input": 50, "output": 5, "total": 55}))
    t = build_trace(observations, "trace-1", None)
    assert t["spans"][0]["tokens"] == {"input": 150, "output": 25, "total": 175}
    assert t["total_tokens"] == 175 + 55 + 380


def test_relative_times():
    t = build_trace(fixture(), "trace-1", None)
    assert t["spans"][0]["start_ms"] == 0
    assert t["spans"][0]["end_ms"] == 3900
    assert t["spans"][2]["start_ms"] == 3900
    assert t["total_latency_ms"] == 8000
    assert t["trace_id"] == "trace-1" and t["public_url"] is None


def test_grandchild_generation_counts_for_stage():
    t = build_trace(fixture(), "trace-1", None)
    stage = t["spans"][2]
    assert [c["name"] for c in stage["children"]] == ["ChatOpenAI"]
    assert stage["model"] == "gpt-4o"


def test_missing_usage_is_zero_and_model_none():
    t = build_trace(fixture(), "trace-1", None)
    stage = t["spans"][3]
    assert stage["tokens"] == {"input": 0, "output": 0, "total": 0}
    assert stage["model"] is None
    assert stage["children"] == []

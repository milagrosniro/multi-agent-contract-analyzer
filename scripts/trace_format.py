"""Convierte las observaciones de una traza de Langfuse al formato que lee la demo web."""

from datetime import datetime

EMPTY_TOKENS = {"input": 0, "output": 0, "total": 0}


def _ms(value: str) -> float:
    """Fecha ISO-8601 de Langfuse -> milisegundos."""
    return datetime.fromisoformat(value.replace("Z", "+00:00")).timestamp() * 1000


def _tokens(observation: dict) -> dict:
    usage = observation.get("usageDetails") or {}
    return {key: int(usage.get(key) or 0) for key in EMPTY_TOKENS}


def _descendants(parent_id: str, by_parent: dict) -> list[dict]:
    """Todas las observaciones que cuelgan de parent_id, a cualquier profundidad."""
    found = []
    for child in by_parent.get(parent_id, []):
        found.append(child)
        found.extend(_descendants(child["id"], by_parent))
    return found


def build_trace(observations: list[dict], trace_id: str, public_url: str | None) -> dict:
    """Arma la traza de la demo: las 4 etapas con tiempos relativos y tokens sumados."""
    by_parent: dict = {}
    for observation in observations:
        by_parent.setdefault(observation.get("parentObservationId"), []).append(observation)

    root = by_parent[None][0]
    origin = _ms(root["startTime"])

    def relative(value: str) -> int:
        return round(_ms(value) - origin)

    spans = []
    for stage in sorted(by_parent.get(root["id"], []), key=lambda o: o["startTime"]):
        # Los tokens están en las generations hijas (visión o LangChain), no en la etapa
        generations = sorted(
            (o for o in _descendants(stage["id"], by_parent) if o["type"] == "GENERATION"),
            key=lambda o: o["startTime"],
        )
        children = [
            {
                "name": g["name"],
                "model": g.get("model"),
                "tokens": _tokens(g),
                "start_ms": relative(g["startTime"]),
                "end_ms": relative(g["endTime"]),
            }
            for g in generations
        ]
        spans.append({
            "name": stage["name"],
            "type": stage["type"],
            "start_ms": relative(stage["startTime"]),
            "end_ms": relative(stage["endTime"]),
            "input": stage.get("input"),
            "output": stage.get("output"),
            "model": children[0]["model"] if children else None,
            "tokens": {key: sum(c["tokens"][key] for c in children) for key in EMPTY_TOKENS},
            "children": children,
        })

    return {
        "trace_id": trace_id,
        "public_url": public_url,
        "total_latency_ms": relative(root["endTime"]),
        "total_tokens": sum(s["tokens"]["total"] for s in spans),
        "spans": spans,
    }

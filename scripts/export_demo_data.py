"""Corre el pipeline real con los 4 pares y exporta los datos que lee la demo web.

Uso (desde la raíz del proyecto): python -m scripts.export_demo_data
Gasta API de OpenAI y deja las 4 trazas públicas en Langfuse. Cada par se corre una sola vez.
"""

import json
import os
import shutil
import sys
import time
from datetime import datetime, timezone
from pathlib import Path, PureWindowsPath

from langfuse import get_client

from scripts.trace_format import build_trace
from src.main import run_pipeline_with_trace

ROOT = Path(__file__).resolve().parent.parent
CONTRACTS_DIR = ROOT / "data" / "test_contracts"
OUTPUT_DIR = ROOT / "frontend" / "public" / "data"
EXPECTED_FILE = Path(__file__).resolve().parent / "expected_changes.json"
PAIRS = [1, 2, 3, 4]


def _relative_path(path: Path) -> str:
    """Ruta relativa a la raíz del proyecto: es la que queda grabada en la traza pública."""
    return path.relative_to(ROOT).as_posix()


def _parse_io(value):
    """La API v2 devuelve input/output como strings crudos: si son JSON, se decodifican."""
    if not isinstance(value, str):
        return value
    try:
        return json.loads(value)
    except json.JSONDecodeError:
        return value


def _langfuse_fetch(trace_id: str) -> list[dict]:
    """Baja las observaciones de una traza con el formato que espera build_trace."""
    response = get_client().api.observations.get_many(
        trace_id=trace_id, fields="core,basic,io,model,usage", limit=100
    )
    return [
        {
            "id": o.id,
            "name": o.name,
            "type": o.type,
            "startTime": o.start_time.isoformat(),
            "endTime": (o.end_time or o.start_time).isoformat(),
            "parentObservationId": o.parent_observation_id,
            "input": _parse_io(o.input),
            "output": _parse_io(o.output),
            "model": o.model,
            "usageDetails": o.usage_details,
        }
        for o in response.data
    ]


def _is_complete(observations: list[dict]) -> bool:
    """True si la raíz tiene sus 4 etapas y cada etapa tiene al menos una generation."""
    by_parent: dict = {}
    for o in observations:
        by_parent.setdefault(o.get("parentObservationId"), []).append(o)

    def has_generation(parent_id: str) -> bool:
        return any(
            child["type"] == "GENERATION" or has_generation(child["id"])
            for child in by_parent.get(parent_id, [])
        )

    roots = by_parent.get(None, [])
    if len(roots) != 1:
        return False
    stages = by_parent.get(roots[0]["id"], [])
    return len(stages) == 4 and all(has_generation(stage["id"]) for stage in stages)


def fetch_observations(trace_id: str, fetch=None, timeout_s: float = 90, interval_s: float = 3) -> list[dict]:
    """Espera a que Langfuse termine de ingerir la traza (puede tardar unos segundos)."""
    fetch = fetch or _langfuse_fetch
    deadline = time.monotonic() + timeout_s
    while True:
        observations = fetch(trace_id)
        if _is_complete(observations):
            return observations
        if time.monotonic() >= deadline:
            raise RuntimeError(f"La traza {trace_id} sigue incompleta en Langfuse después de {timeout_s} s")
        time.sleep(interval_s)


def _strip_local_paths(trace: dict) -> dict:
    """Deja solo el nombre de archivo en input.path: la ruta local expone el usuario de la máquina."""
    spans = []
    for span in trace.get("spans", []):
        span = dict(span)
        if isinstance(span.get("input"), dict) and isinstance(span["input"].get("path"), str):
            span["input"] = {**span["input"], "path": PureWindowsPath(span["input"]["path"]).name}
        spans.append(span)
    return {**trace, "spans": spans}


def build_pair_record(n: int, result: dict, trace: dict, expected: dict) -> dict:
    """Arma el JSON de un par tal como lo lee el frontend."""
    return {
        "id": f"pair-{n}",
        "title": expected["title"],
        "complexity": expected["complexity"],
        "images": {
            "original": f"/data/img/documento_{n}__original.png",
            "amendment": f"/data/img/documento_{n}__enmienda.png",
        },
        "result": result,
        "expected_changes": {"es": expected["es"], "en": expected["en"]},
        "trace": _strip_local_paths(trace),
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    os.chdir(ROOT)  # las rutas relativas que recibe el pipeline se resuelven desde la raíz
    expected = json.loads(EXPECTED_FILE.read_text(encoding="utf-8"))
    (OUTPUT_DIR / "img").mkdir(parents=True, exist_ok=True)
    langfuse = get_client()

    for n in PAIRS:
        original = CONTRACTS_DIR / f"documento_{n}__original.png"
        amendment = CONTRACTS_DIR / f"documento_{n}__enmienda.png"
        print(f"Par {n}: corriendo el pipeline...")
        result, trace_id = run_pipeline_with_trace(
            _relative_path(original), _relative_path(amendment), publish=True
        )
        if trace_id is None:
            print("Error: Langfuse no está configurado (faltan las claves en .env)", file=sys.stderr)
            return 1
        langfuse.flush()

        observations = fetch_observations(trace_id)
        trace = build_trace(observations, trace_id, langfuse.get_trace_url(trace_id=trace_id))
        record = build_pair_record(n, result.model_dump(), trace, expected[str(n)])

        out_file = OUTPUT_DIR / f"pair-{n}.json"
        out_file.write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding="utf-8")
        shutil.copy(original, OUTPUT_DIR / "img" / original.name)
        shutil.copy(amendment, OUTPUT_DIR / "img" / amendment.name)
        print(f"Par {n}: listo -> {out_file.relative_to(ROOT)}")

    return 0


if __name__ == "__main__":
    sys.exit(main())

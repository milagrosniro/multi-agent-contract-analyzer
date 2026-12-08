# Portfolio Demo Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Página pública bilingüe que reproduce corridas reales del Contract Analyzer (pipeline, JSON, esperado vs. detectado y traza de Langfuse) a partir de datos exportados una vez.

**Architecture:** Un script Python (`scripts/export_demo_data.py`) corre el pipeline existente sobre los 4 pares, marca cada traza como pública, baja sus observaciones de Langfuse y escribe `frontend/public/data/pair-{n}.json`. Un sitio estático React + Vite + Tailwind lee esos JSON y anima la corrida. No hay backend.

**Tech Stack:** Python 3.14, langfuse 5.0.2, pytest · Node 20.19, React + TypeScript, Vite, Tailwind CSS, Vitest + Testing Library · Vercel.

**Spec:** `docs/superpowers/specs/2026-12-08-portfolio-frontend-design.md`

## Global Constraints

- Rama `feat/portfolio-frontend`; no tocar `main`. Merge solo con aprobación de Milagros.
- Commits **sin** línea `Co-Authored-By` (preferencia de la usuaria, pisa la atribución por defecto).
- La salida del CLI `python -m src.main <original> <enmienda>` no cambia.
- Nada de datos inventados ni retocados: `result` y `trace` salen tal cual de la corrida; cada par se exporta **una sola vez** (el script no tiene opción para re-correr un par).
- Ninguna clave ni valor de `.env` en archivos exportados ni en el frontend.
- Estilo: fondo `#faf8f4`, texto `#1c2333`, acento `#1f4e79`, "en curso" `#b07d2b`; títulos serif, cuerpo sans; JSON en panel blanco con borde `#e6dfd2`.
- Autoría: **María Milagros Niro** · LinkedIn `https://www.linkedin.com/in/mar%C3%ADa-milagros-niro-dev/` · GitHub `https://github.com/milagrosniro/multi-agent-contract-analyzer`.
- Interfaz ES/EN; contratos y salidas del modelo quedan en español.
- Dependencias con versión exacta: Python en `requirements-dev.txt` con `==`; npm con `--save-exact`.
- Código simple y comentado como el de `src/` (Milagros lo va a explicar con sus palabras).

## Review Focus

- Langfuse tarda en ingerir: si el script lee la traza justo después de `flush()`, faltan observaciones → debe reintentar hasta ver las 4 etapas con sus generations, o fallar con mensaje claro (test en Task 3).
- Un `pair-{n}.json` ausente o roto → la pestaña muestra un mensaje de error, no una pantalla en blanco (test en Task 4).
- Cambiar de par o volver a apretar ▶ Analizar en plena reproducción → la animación se reinicia limpia, sin estados mezclados (test en Task 5).
- Etapas u observaciones sin `model` ni tokens → se muestra "—", nunca `NaN` ni `undefined` (tests en Task 2 y Task 6).
- Textos largos (transcripción completa de un contrato) en el panel de detalle → scroll interno, sin romper el ancho en celular (test en Task 6).

---

### Task 1: `run_pipeline_with_trace` en el backend + pytest

**Files:**
- Modify: `src/main.py` (función `run_pipeline`)
- Create: `requirements-dev.txt`, `tests/__init__.py`, `tests/test_main.py`

**Interfaces:**
- Produces: `run_pipeline_with_trace(original_path: str, amendment_path: str, publish: bool = False) -> tuple[ContractChangeOutput, str | None]` — devuelve el resultado y el `trace_id` (vía `langfuse.get_current_trace_id()` dentro del span raíz). Con `publish=True` llama `langfuse.set_current_trace_as_public()` dentro del span raíz.
- `run_pipeline(original_path, amendment_path) -> ContractChangeOutput` queda con la misma firma y comportamiento: `return run_pipeline_with_trace(original_path, amendment_path)[0]`.

- [ ] **Step 1:** `pip install pytest`, crear `requirements-dev.txt` con `-r requirements.txt` y `pytest==<versión instalada>`.
- [ ] **Step 2: Tests que fallan** en `tests/test_main.py` (monkeypatch de `src.main.validate_image` a no-op y de `src.main.run_stages` para devolver un `ContractChangeOutput(sections_changed=["3. Honorarios"], topics_touched=["precio"], summary_of_the_change="x")`; sin claves de Langfuse en el entorno):
  - `test_run_pipeline_returns_result_only`: `run_pipeline("a.png","b.png")` es ese `ContractChangeOutput`.
  - `test_run_pipeline_with_trace_returns_tuple`: devuelve `(result, trace_id)` con `result.sections_changed == ["3. Honorarios"]` y `trace_id is None or isinstance(trace_id, str)`.
- [ ] **Step 3:** `python -m pytest tests/test_main.py -v` → FAIL (`run_pipeline_with_trace` no existe).
- [ ] **Step 4:** Implementar según Interfaces; el bloque `try/except` y `root_span.update(...)` actuales se mueven sin cambios.
- [ ] **Step 5:** `python -m pytest -v` → PASS. Verificar el CLI: `python -m src.main data/test_contracts/nope.png data/test_contracts/nope.png` imprime el mismo `Error: ...` y sale con código 1 (sin gastar API).
- [ ] **Step 6:** Commit `feat: expose trace id from pipeline for demo export`.

### Task 2: Transformar observaciones de Langfuse en `trace`

**Files:**
- Create: `scripts/__init__.py`, `scripts/trace_format.py`, `tests/test_trace_format.py`

**Interfaces:**
- Consumes: observaciones como `list[dict]` con claves de la API v2 de Langfuse: `id, name, type, startTime, endTime, parentObservationId, input, output, model, usageDetails` (`usageDetails` puede faltar o ser `{}`; keys `input`, `output`, `total`).
- Produces: `build_trace(observations: list[dict], trace_id: str, public_url: str | None) -> dict` con forma:
  `{"trace_id", "public_url", "total_latency_ms": int, "total_tokens": int, "spans": [Stage]}`
  `Stage = {"name", "type", "start_ms": int, "end_ms": int, "input", "output", "model": str | None, "tokens": {"input": int, "output": int, "total": int}, "children": [Child]}`
  `Child = {"name", "model": str | None, "tokens": {...}, "start_ms": int, "end_ms": int}`
  Reglas: la raíz es la observación sin `parentObservationId`; las etapas son sus hijos directos, ordenados por `startTime`; `children` = todos los descendientes de tipo `GENERATION` de la etapa; tokens de la etapa = suma de sus `children`; `model` de la etapa = el de su primer child o `None`; `*_ms` relativos al inicio de la raíz; `total_latency_ms` = duración de la raíz.

- [ ] **Step 1: Tests que fallan** con un fixture de 1 raíz `contract-analysis`, 4 etapas (`parse_original_contract`, `parse_amendment_contract`, `contextualization_agent`, `extraction_agent`) y una GENERATION por etapa (la de los parsers anidada como `vision_transcription`; la de los agentes, nieta de la etapa vía un span de LangChain):
  - `test_stages_in_order`: `[s["name"] for s in t["spans"]]` es la lista de 4 nombres en ese orden.
  - `test_tokens_summed_from_children`: etapa con children de 100/20/120 y 50/5/55 → `{"input":150,"output":25,"total":175}`; `t["total_tokens"]` = suma de todas las etapas.
  - `test_relative_times`: la primera etapa empieza 0 ms después de la raíz en el fixture → `start_ms == 0`; `end_ms` coincide con el fixture.
  - `test_missing_usage_is_zero_and_model_none`: etapa sin generations → `tokens == {"input":0,"output":0,"total":0}`, `model is None`, `children == []`.
- [ ] **Step 2:** `python -m pytest tests/test_trace_format.py -v` → FAIL.
- [ ] **Step 3:** Implementar `build_trace` (fechas ISO-8601 con `datetime.fromisoformat`).
- [ ] **Step 4:** Tests → PASS.
- [ ] **Step 5:** Commit `feat: convert langfuse observations into demo trace format`.

### Task 3: Script de exportación

**Files:**
- Create: `scripts/export_demo_data.py`, `scripts/expected_changes.json`, `tests/test_export_demo_data.py`

**Interfaces:**
- Consumes: `run_pipeline_with_trace` (Task 1), `build_trace` (Task 2).
- Produces (los consume el frontend, Task 4):
  - `frontend/public/data/pair-{n}.json` con forma `{"id": "pair-n", "title": {"es","en"}, "complexity": "simple"|"complex", "images": {"original": "/data/img/documento_n__original.png", "amendment": "/data/img/documento_n__enmienda.png"}, "result": ContractChangeOutput.model_dump(), "expected_changes": {"es": [str], "en": [str]}, "trace": <build_trace>, "generated_at": ISO-8601}`
  - copias de las 8 PNG en `frontend/public/data/img/`.
- Funciones:
  - `fetch_observations(trace_id: str, fetch=None, timeout_s: float = 90, interval_s: float = 3) -> list[dict]`: llama `get_client().api.observations.get_many(trace_id=trace_id, fields="core,basic,io,model,usage", parse_io_as_json=True, limit=100)` (o el `fetch` inyectado en tests) hasta que haya 4 hijos de la raíz y ≥1 `GENERATION` bajo cada uno; si se agota el tiempo → `RuntimeError` con un mensaje que nombre el `trace_id`.
  - `build_pair_record(n: int, result: dict, trace: dict, expected: dict) -> dict`.
  - `main() -> int`: corre los pares 1..4 en orden con `publish=True`, `public_url = get_client().get_trace_url(trace_id=...)`, `flush()`, escribe archivos. Sin argumentos para elegir pares.
- `scripts/expected_changes.json`: `{"1": {"title": {...}, "complexity": "complex", "es": [...], "en": [...]}, ...}` copiado a mano de `data/test_contracts/README.md` (sección "Cambios esperados"; títulos: Licencia de Software / Software License, Servicios de Consultoría / Consulting Services, Servicio SaaS / SaaS Service, Servicios de Mantenimiento / Maintenance Services). El par 1 incluye la cláusula 1 marcada en ES "no figura en el documento oficial" / EN "not listed in the official document".

- [ ] **Step 1: Tests que fallan:**
  - `test_fetch_retries_until_complete`: un `fetch` falso que devuelve primero solo la raíz y luego el set completo → devuelve el set completo y se llamó 2 veces (`interval_s=0`).
  - `test_fetch_times_out_with_trace_id`: `fetch` siempre incompleto, `timeout_s=0` → `RuntimeError` cuyo mensaje contiene el `trace_id`.
  - `test_pair_record_shape`: `build_pair_record(4, ...)` tiene `id == "pair-4"`, `images["original"] == "/data/img/documento_4__original.png"`, `expected_changes` = el del input y `result` sin modificar.
  - `test_record_has_no_secrets`: con `OPENAI_API_KEY="sk-test-123"` y `LANGFUSE_SECRET_KEY="sk-lf-xyz"` en el entorno (monkeypatch), `json.dumps(record)` no contiene ninguno de los dos valores.
- [ ] **Step 2:** `python -m pytest tests/test_export_demo_data.py -v` → FAIL.
- [ ] **Step 3:** Implementar según Interfaces. **No** ejecutar `main()` todavía (gasta API; se corre en Task 8).
- [ ] **Step 4:** `python -m pytest -v` → PASS.
- [ ] **Step 5:** Commit `feat: add demo data export script`.

### Task 4: Scaffold del frontend, datos, i18n, barra, presentación y pie

**Files:**
- Create: `frontend/` (Vite `react-ts`), `frontend/src/types.ts`, `frontend/src/data.ts`, `frontend/src/i18n.tsx`, `frontend/src/components/{Nav,Hero,Footer}.tsx`, `frontend/src/fixtures/pair-4.json`, `frontend/src/__tests__/app.test.tsx`
- Modify: `frontend/src/App.tsx`, `frontend/src/index.css`, `frontend/index.html`

**Interfaces:**
- Produces:
  - `types.ts`: `PairData`, `Trace`, `Stage`, `Child`, `Tokens`, `ContractResult` que reflejan exactamente los JSON de Task 3 (snake_case tal cual).
  - `data.ts`: `PAIR_IDS = ["pair-1","pair-2","pair-3","pair-4"] as const`; `loadPair(id: string): Promise<PairData>` (fetch `/data/${id}.json`; lanza `Error` si `!res.ok`).
  - `i18n.tsx`: `type Lang = "es" | "en"`; `<LangProvider>`; `useLang(): { lang: Lang; setLang(l: Lang): void; t(key: keyof typeof strings.es): string }`. Todos los textos de interfaz viven en `strings.es` / `strings.en` (mismo set de claves). Idioma inicial: `navigator.language` empieza con `es` → `es`, si no `en`.
  - `fixtures/pair-4.json`: JSON con la forma de Task 3 y valores plausibles, **solo para tests** (nunca se sirve).
- Setup: Tailwind con los colores de Global Constraints como tokens del tema; Vitest + jsdom + Testing Library; `npm i --save-exact`.

- [ ] **Step 1: Tests que fallan** en `app.test.tsx`:
  - `toggles language`: al renderizar `<App/>` con `navigator.language="es-AR"` el título de la presentación está en español; clic en el botón `EN` → el mismo elemento muestra el texto en inglés.
  - `nav links`: existen enlaces con `href` exactos de LinkedIn y GitHub (Global Constraints) y el pie muestra "María Milagros Niro".
  - `missing pair shows error`: con `fetch` mockeado que devuelve 404 para `pair-1`, la sección demo muestra `t("pairLoadError")` (no queda vacía).
- [ ] **Step 2:** `npx vitest run` → FAIL.
- [ ] **Step 3:** Implementar Nav (nombre, ES/EN, enlaces), Hero (título, problema en una línea, chips: GPT-4o Vision · LangChain · Pydantic · Langfuse) y Footer; `App` con un placeholder de la sección demo que carga el par activo y muestra el error.
- [ ] **Step 4:** `npx vitest run` → PASS; `npm run build` sin errores.
- [ ] **Step 5:** Commit `feat: scaffold demo site with i18n, nav, hero and footer`.

### Task 5: Demo — pestañas, imágenes y reproducción animada

**Files:**
- Create: `frontend/src/lib/playback.ts`, `frontend/src/components/demo/{Demo,PairTabs,ImagePair,Stepper}.tsx`, `frontend/src/__tests__/playback.test.ts`, `frontend/src/__tests__/demo.test.tsx`

**Interfaces:**
- Consumes: `PairData`, `loadPair`, `useLang`.
- Produces:
  - `type StageStatus = "done" | "running" | "pending"`.
  - `stageStatusAt(spans: Stage[], elapsedMs: number): StageStatus[]` — `done` si `end_ms <= elapsedMs`, `running` si `start_ms <= elapsedMs < end_ms`, si no `pending`.
  - `PLAYBACK_SPEED = 1` (tiempos reales 1:1; si se cambia, la UI lo indica con `t("playbackSpeedNote")`).
  - `<Demo>` expone a sus hijos (Task 6) el par activo, `elapsedMs` y `finished: boolean`.
- Comportamiento: ▶ Analizar arranca un reloj (`requestAnimationFrame`) desde 0 hasta `trace.total_latency_ms`; cambiar de pestaña o volver a apretar ▶ reinicia en 0. Las dos etapas de parsing se muestran como "Transcripción de imágenes" con sus dos sub-ítems. Imágenes lado a lado (apiladas en mobile), ampliables con clic.

- [ ] **Step 1: Tests que fallan:**
  - `playback.test.ts`: con 4 etapas `[0–3900], [0–3700], [3900–5500], [5500–8000]`: `stageStatusAt(s, 0)` → `["running","running","pending","pending"]`; `stageStatusAt(s, 4000)` → `["done","done","running","pending"]`; `stageStatusAt(s, 8000)` → todo `done`.
  - `demo.test.tsx` (timers falsos, fixture): tras ▶ y avanzar 4000 ms, el Agente 1 aparece "en curso"; al cambiar a otra pestaña todas las etapas vuelven a "pendiente"; apretar ▶ dos veces seguidas no duplica estados (una sola etapa "en curso" de agente a la vez).
- [ ] **Step 2:** `npx vitest run` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `npx vitest run` → PASS.
- [ ] **Step 5:** Commit `feat: add pair tabs and animated pipeline playback`.

### Task 6: Demo — JSON, esperado vs. detectado, traza y detalle de etapa

**Files:**
- Create: `frontend/src/components/demo/{JsonPanel,ExpectedVsDetected,TraceWaterfall,StageDetail}.tsx`, `frontend/src/lib/format.ts`, `frontend/src/__tests__/results.test.tsx`

**Interfaces:**
- Consumes: estado de `<Demo>` (Task 5).
- Produces: `formatTokens(n: number | null | undefined): string` (`"—"` si no es número finito; si no, separador de miles según idioma) y `formatMs(ms): string` (`"3,9 s"` en ES, `"3.9 s"` en EN).
- Comportamiento: cuando `finished`, aparecen el JSON (`result`, con resaltado simple), las dos columnas "Esperado" / "Detectado por el sistema" (`expected_changes[lang]` vs `result.sections_changed` + `summary_of_the_change`) sin puntaje, la cascada de la traza (una barra por etapa, posición/ancho proporcional a `start_ms`/`end_ms` sobre `total_latency_ms`; tokens y latencia por etapa; totales) y el enlace `t("viewOriginalTrace")` a `trace.public_url` (oculto si es `null`). Clic en una etapa (stepper o barra) abre `StageDetail`: input, output y `children` (modelo y tokens); textos largos en `<pre>` con `max-h` y `overflow-auto`.

- [ ] **Step 1: Tests que fallan** (`results.test.tsx`, fixture, `finished`):
  - `formatTokens(undefined) === "—"`, `formatTokens(4916)` → `"4.916"` en ES y `"4,916"` en EN.
  - el JSON renderizado contiene `"3. Honorarios"`; la columna esperado muestra cada item de `expected_changes.es`.
  - la cascada tiene 4 barras y muestra el total de tokens del fixture; ningún texto de la página contiene `NaN` ni `undefined`.
  - el enlace de la traza tiene `href === fixture.trace.public_url`; con `public_url: null` no se renderiza.
  - clic en `extraction_agent` abre el detalle con su output; el contenedor del texto tiene clase `overflow-auto`.
- [ ] **Step 2:** `npx vitest run` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `npx vitest run` → PASS.
- [ ] **Step 5:** Commit `feat: show result, expected changes and langfuse trace`.

### Task 7: Arquitectura, decisiones técnicas, mobile y build para Vercel

**Files:**
- Create: `frontend/src/components/{Architecture,Decisions,Limitations}.tsx`, `frontend/vercel.json`, `frontend/src/__tests__/sections.test.tsx`

**Interfaces:**
- `Architecture`: diagrama del flujo del README (imagen original + enmienda → validate_image → parse ×2 → Agente 1 → Agente 2 → ContractChangeOutput, Langfuse lateral) como SVG/HTML propio; resaltar la etapa al pasar el mouse.
- `Decisions`: las filas de "Decisiones técnicas" del `README.md` raíz, traducidas a ES/EN en `i18n.tsx`.
- `Limitations`: sección con texto en `strings.*.limitationsBody`, por ahora `"TODO-after-export"`; se escribe en Task 8.
- `vercel.json`: SPA estática (`"buildCommand": "npm run build"`, `"outputDirectory": "dist"`); en Vercel el Root Directory es `frontend`.

- [ ] **Step 1: Tests que fallan:** `sections.test.tsx` — el diagrama tiene los nodos "Agente 1"/"Agent 1" y "Agente 2"/"Agent 2" según idioma; `Decisions` tiene tantas filas como el README (10).
- [ ] **Step 2:** `npx vitest run` → FAIL. **Step 3:** implementar. **Step 4:** PASS.
- [ ] **Step 5:** Verificar a 375 px de ancho (devtools o Playwright si está) que no hay scroll horizontal en ninguna sección; `npm run build` OK; `npm run preview` y revisar a ojo.
- [ ] **Step 6:** Commit `feat: add architecture, decisions and deploy config`.

### Task 8: Corrida real, limitaciones y publicación (con Milagros)

**Files:**
- Create: `frontend/public/data/pair-{1..4}.json`, `frontend/public/data/img/*.png` (generados)
- Modify: `frontend/src/i18n.tsx` (`limitationsBody`), `README.md` (sección "Demo" con el link)

- [ ] **Step 1:** Milagros confirma antes de correr (gasta ~20k tokens de OpenAI y publica 4 trazas en Langfuse, irreversible). Luego: `python -m scripts.export_demo_data` → 4 JSON + 8 PNG. Una sola corrida; si falla un par por error de red/API, se re-ejecuta el script completo, y si eso no es aceptable para ella, se decide en el momento.
- [ ] **Step 2:** Verificar: `grep -r "sk-" frontend/public/data` sin resultados; abrir 1 `public_url` en una ventana privada y ver la traza.
- [ ] **Step 3:** Escribir `limitationsBody` ES/EN **según lo que muestren los JSON** (p. ej. si el par 1 detectó o no la cláusula 1), sin contradecirlos. Quitar el `TODO-after-export` (un test de `sections.test.tsx` agrega: el texto no contiene `TODO`).
- [ ] **Step 4:** `npx vitest run` y `npm run build` → OK. Commit `chore: add exported demo data and limitations`.
- [ ] **Step 5:** Push de la rama; Milagros crea el proyecto en Vercel (Root Directory `frontend`) y comparte la URL de preview. Revisión en celular y desktop.
- [ ] **Step 6:** Agregar el link en `README.md`, commit, y con la aprobación de Milagros: merge a `main`.

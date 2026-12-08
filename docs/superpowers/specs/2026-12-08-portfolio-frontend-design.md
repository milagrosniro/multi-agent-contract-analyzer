# Diseño — Página demo del Contract Analyzer (portfolio)

Fecha: 2026-12-08 · Estado: listo para aprobación

## Intención y por qué

Milagros quiere publicar el Proyecto Integrador (LegalMove) en LinkedIn para conseguir trabajo como
AI Engineer. Hoy el sistema solo corre por terminal (`python -m src.main <original> <enmienda>`), así que
un recruiter no puede verlo funcionar. Se necesita una **página pública** que, en el primer minuto,
muestre qué problema resuelve, cómo funciona el pipeline multi-agente y que el resultado es real
(JSON validado + traza de Langfuse).

## Objetivos

- URL pública, gratis, que carga al instante (sin "despertar" un servidor).
- Mostrar los 4 pares de `data/test_contracts/` ya procesados: imágenes, recorrido del pipeline,
  JSON final y traza (tiempos y tokens por etapa).
- Demo animada: un botón **▶ Analizar** reproduce la corrida real paso a paso con sus tiempos reales.
- Bilingüe ES/EN con selector.
- Se ve profesional en desktop y en celular (muchos recruiters abren LinkedIn desde el teléfono).

## No-objetivos (por ahora)

- Análisis en vivo / subir contratos propios. Queda para una etapa 2 con un backend FastAPI
  (`POST /analyze`) que devuelva el mismo formato de datos que los archivos estáticos.
- Login, base de datos, analytics.

## Anti-objetivos (sería un fracaso aunque funcione)

- **Datos inventados o retocados a mano.** Todo lo que muestra la página sale de una corrida real
  del pipeline y de Langfuse. Si el Agente 2 omite algo en la corrida exportada, se muestra tal cual.
- **Elegir a dedo la mejor corrida.** Cada par se corre **una sola vez** y se publica ese resultado
  (decisión de Milagros). El texto de "limitaciones conocidas" se escribe **después** de exportar,
  según lo que muestren los datos, para que nunca contradiga lo que se ve en la página.
- Exponer claves (OpenAI / Langfuse) en el frontend o en el repo.
- Romper el CLI actual ni el comportamiento que se defiende en el Proyecto Integrador.
- Una página genérica "de template" que no se explique sola.

## Restricciones

- Backend existente en Python: `src/main.py` (`run_pipeline`, spans de Langfuse v5),
  `src/image_parser.py`, `src/agents/*`, `src/models.py` (`ContractChangeOutput`).
- Langfuse **v5.0.2** (API distinta a la del curso: verificar contra la versión instalada).
- Milagros no programa en JavaScript ni Python con fluidez: Claude escribe el código y ella lo
  explica con sus palabras. El código tiene que ser simple y legible.
- Commits sin línea `Co-Authored-By`.
- **Todo el trabajo va en la rama `feat/portfolio-frontend`.** `main` queda como la versión que se
  defiende; se mergea solo cuando Milagros apruebe todo. El cambio en `src/main.py` tiene que ser
  mínimo y no alterar la salida del CLI.
- Autoría en la página: **María Milagros Niro**,
  LinkedIn `https://www.linkedin.com/in/mar%C3%ADa-milagros-niro-dev/`,
  GitHub `https://github.com/milagrosniro/multi-agent-contract-analyzer`.

## Enfoques considerados

| Enfoque | A favor | En contra | Decisión |
|---|---|---|---|
| **React + Vite + Tailwind, sitio estático en Vercel** | Stack que los recruiters reconocen, carga instantánea, gratis, extensible a modo en vivo | JS nuevo para Milagros | **Elegido** |
| Streamlit | Python, típico en demos de IA | Se duerme (~30 s de arranque), aspecto genérico | Descartado |
| Next.js | Facilita API routes | Nada que aportar sin backend JS; el backend ya es Python | Descartado |

Sobre la API: **no se crea en esta etapa** (decisión de Milagros, siguiendo la recomendación).
Los datos se generan una vez con un script y la página los lee como archivos JSON.

## Lo que decidió Milagros

- Página con ejemplos ya cargados (sin llamadas en vivo).
- Sin API por ahora.
- Bilingüe ES/EN.
- Estructura: **landing con scroll** (opción A) con el **bloque de demo animada** (opción C).
- Estilo: **legal-tech claro y editorial** — fondo crema (~`#faf8f4`), texto azul marino oscuro
  (~`#1c2333`), acento azul (~`#1f4e79`) y ocre (~`#b07d2b`) para "en curso", títulos con serifa,
  cuerpo sans-serif, JSON en panel blanco con borde suave.

## Arquitectura

```
[PC de Milagros]  scripts/export_demo_data.py
                    ├─ corre el pipeline real con los 4 pares
                    ├─ baja de Langfuse la traza de cada corrida (por trace_id)
                    └─ escribe frontend/public/data/pair-{1..4}.json  (+ copia las 8 PNG)

[Vercel]  frontend/  (React + Vite + Tailwind)  ──lee──►  /data/*.json
```

### 1. Script de exportación (`scripts/export_demo_data.py`)

- Reutiliza el pipeline existente; no lo duplica. Necesita el `trace_id` de cada corrida: se obtiene
  dentro del span raíz (p. ej. `langfuse.get_current_trace_id()`) con un cambio mínimo y compatible en
  `src/main.py`, o equivalente. El CLI debe seguir funcionando igual.
- Después de `flush()`, consulta la traza en la API de Langfuse y extrae por observación:
  nombre, tipo, inicio/fin (latencia), input, output, modelo y tokens (in/out/total).
- Escribe un JSON por par. Formato orientativo:

```json
{
  "id": "pair-4",
  "title": { "es": "Mantenimiento", "en": "Maintenance" },
  "complexity": "simple",
  "images": { "original": "/data/img/documento_4__original.png", "amendment": "/data/img/documento_4__enmienda.png" },
  "result": { "sections_changed": [], "topics_touched": [], "summary_of_the_change": "" },
  "trace": {
    "trace_id": "…", "total_latency_ms": 0, "total_tokens": 0,
    "spans": [
      { "name": "parse_original_contract", "start_ms": 0, "end_ms": 0,
        "input": {}, "output": "…", "model": "gpt-4o", "tokens": { "input": 0, "output": 0, "total": 0 } }
    ]
  },
  "generated_at": "ISO-8601"
}
```

- **`trace.spans` = las 4 etapas** (decisión de Claude). Hoy el modelo y los tokens no están en los spans
  de etapa sino en observaciones hijas (`vision_transcription` dentro de cada `parse_*`, y las generations
  de LangChain que crea `CallbackHandler`). El script suma los tokens de las hijas en la etapa y guarda
  además `children: [{name, model, tokens, start_ms, end_ms}]` para el panel de detalle.
- **Enlace a la traza real** (decisión de Claude): el script marca cada traza como pública en Langfuse y
  guarda `trace.public_url`. Así el recruiter puede ver la traza original. Expone el host y el id del
  proyecto, pero no las claves. Los contratos son ficticios.
- Los campos `result` y `trace` son **los mismos** que devolvería la futura API, para que la etapa 2
  solo cambie de dónde se leen.
- Nunca escribe claves ni datos de `.env` en la salida.

### 2. Página (`frontend/`)

Secciones, de arriba a abajo:

1. **Barra:** nombre, selector ES/EN, enlaces a GitHub y LinkedIn.
2. **Presentación:** título, problema de LegalMove en una línea, chips del stack
   (GPT-4o Vision, LangChain, Pydantic, Langfuse).
3. **Demo:** pestañas con los 4 pares; imágenes original y enmienda lado a lado (ampliables).
   Botón **▶ Analizar** reproduce las etapas en orden con sus tiempos reales de la traza
   (✔ hecho / ● en curso / ○ pendiente). Al terminar: JSON final + vista de la traza
   (barras de tiempo tipo cascada, tokens y latencia por etapa).
   Clic en una etapa → panel con lo que recibió y lo que devolvió.
   **Esperado vs. detectado** (decisión de Milagros): junto al JSON, la lista de cambios esperados del
   par, tomada del doc oficial de diferencias y de `data/test_contracts/README.md` (para el par 4).
   Se agrega como campo `expected_changes: { es: [...], en: [...] }` en el JSON del par, cargado a mano
   desde esas fuentes (es la referencia, no la salida del modelo). Sin puntaje automático: dos columnas
   para que el lector compare. Si el modelo detecta algo que el doc oficial no lista (p. ej. la
   cláusula 1 del par 1), la página lo puede señalar como nota.
   Enlace **"Ver traza original en Langfuse"** por par (`trace.public_url`).
4. **Arquitectura:** diagrama del flujo (el del README), interactivo o al menos claro.
5. **Decisiones técnicas** y **limitaciones conocidas** (p. ej. la variabilidad del Agente 2 con
   "intransferible" en el par 1), contadas con honestidad.
6. **Pie:** enlaces y autoría.

Textos de interfaz en ES/EN. Los contratos y las salidas del modelo quedan en español (son datos
reales); la versión EN aclara que el sistema analiza contratos en español.

## Queda a criterio del constructor

- Librerías puntuales (i18n, animación, diagrama), siempre que sean pocas y estables.
- Tipografías concretas dentro del estilo elegido.
- Cómo se ve exactamente la cascada de la traza.
- Si la velocidad de la animación respeta los tiempos reales 1:1 o con un factor (indicándolo).
- Despliegue en Vercel desde el mismo repo (carpeta `frontend/`).

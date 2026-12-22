# Diseño — Rediseño "Redline" de la página demo

Fecha: 2026-12-22 · Estado: listo para aprobación
Extiende: `2026-12-08-portfolio-frontend-design.md` (todo lo de ese documento sigue vigente salvo el estilo).

## Intención y por qué

A Milagros no le gusta el diseño actual (crema + serif + tarjetas): se ve genérico, "hecho por IA".
Quiere una página que parezca hecha por un diseñador UX/UI para que los recruiters la recuerden.
Eligió la dirección **Redline**: la página entera está escrita y diagramada como un contrato
corregido por un abogado. El diseño cuenta lo que hace el sistema antes de leer una línea.

Boceto aprobado: `.superpowers/brainstorm/1861-1797936261/content/redline-page.html` (estático,
de referencia visual; no es código a copiar tal cual).

## Objetivos

- Reemplazar el estilo visual completo del sitio por el sistema Redline (abajo).
- Reorganizar las secciones como un contrato: PRIMERA · Objeto, SEGUNDA · Demostración, TERCERA · Arquitectura,
  CUARTA · Considerandos, QUINTA · Salvedades, Firma. Las secciones se numeran con ordinales en mayúscula, como las cláusulas de un contrato argentino (EN: FIRST, SECOND, THIRD, FOURTH, FIFTH). Sin el signo §.
- **Nuevo: cláusula con redline real.** Al terminar la reproducción, mostrar cada cláusula que el
  Agente 2 marcó en `sections_changed` con el diff palabra por palabra entre las dos transcripciones
  reales (output de `parse_original_contract` y `parse_amendment_contract`).
- Mantener: ES/EN, animación con tiempos reales, esperado vs. detectado, JSON, traza + link público,
  detalle de etapa al hacer clic, mobile sin scroll horizontal.

## No-objetivos

- Cambiar el backend, el script de exportación o el formato de `pair-{n}.json` (el diff se calcula en
  el navegador con datos que ya están en el JSON).
- Modo en vivo.

## Anti-objetivos

- Que el redline invente o edite texto: sale solo de las transcripciones. Si una cláusula no se puede
  ubicar en las transcripciones, no se dibuja el redline de esa cláusula (se lista solo su nombre).
- Que el redline compita con el Agente 2: se muestra **solo** en las cláusulas que el agente marcó,
  y la nota al margen lo explica ("el tachado sale de las transcripciones reales, solo en las cláusulas
  que el Agente 2 marcó como cambiadas").
- Kitsch: nada de texturas de papel, sellos, máquinas de escribir ni sombras exageradas. La metáfora
  se sostiene con tipografía, márgenes, numeración y el rojo.
- Volver a los tics de "página hecha por IA": degradados, glassmorphism, tarjetas redondeadas con
  sombra suave por todos lados, emojis como íconos, hero centrado con chips.

## Sistema visual (Redline)

- **Colores:** papel `#fbfaf7`, tinta `#161616`, gris `#8a8580`, filete `#dcd7ce`, rojo corrección
  `#c8102e` (tachados, marcas, "en curso"), verde agregado `#0f5132` sobre `#e3efe7`.
  Resaltado del título: `#cfe3d6` al 38% inferior de la línea.
- **Tipografías (Google Fonts):** Instrument Serif (títulos y texto de cláusulas), Instrument Sans
  (cuerpo), IBM Plex Mono (navegación, numeración, notas al margen, JSON, traza). Sin Inter.
- **Grilla:** 3 columnas en desktop — ordinal (`PRIMERA`) + nombre (≈110 px) · contenido · margen de
  notas (≈230 px). En mobile, una columna: la numeración arriba del título y las notas debajo.
- **Elementos:** bordes rectos (radio 0), filetes de 1 px, sombra solo en la "hoja" de la cláusula
  (`6px 6px 0 #efece6`). Botón principal negro, texto mono.
- **Título del hero:** "Revisar una enmienda ~~lleva una tarde~~ *lleva 8 segundos.*" (EN: "Reviewing
  an amendment ~~takes an afternoon~~ *takes 8 seconds.*"). El tachado se anima una vez al cargar
  (respetando `prefers-reduced-motion`). **El número sale de los datos** (decisión de Claude, para no
  contradecir la traza que se ve abajo): promedio de `trace.total_latency_ms` de los pares cargados,
  redondeado a segundos ("lleva ~12 segundos"). Mientras cargan los datos dice "lleva segundos"
  (EN: "takes seconds").

## Secciones

1. **Barra:** `CONTRACT ANALYZER — LEGALMOVE` · ES/EN (el activo en negativo) · GitHub · LinkedIn.
2. **PRIMERA · Objeto:** título con tachado, bajada, nota al margen ("Proyecto integrador · AI Engineering
   (Henry). Todo lo que ves abajo son corridas reales, sin editar.").
3. **SEGUNDA · Demostración:** índice de 4 pares (tabla de 4 celdas con borde; activo en negativo),
   escaneos lado a lado (ampliables), botón **▶ Analizar este par**, registro de etapas en el margen
   (✓ / ● rojo / ○, con tiempos). Al terminar: cláusulas con redline → esperado vs. detectado (dos
   columnas con borde) → **Anexo A · Salida JSON** y **Anexo B · Traza en Langfuse** (regla con barras
   por etapa sobre el tiempo total, la etapa elegida en rojo, link a la traza pública). Clic en una
   etapa (registro o barra) abre su detalle (input, output, llamadas al modelo).
4. **TERCERA · Arquitectura:** "Cinco cláusulas, en orden." Lista numerada 3.1–3.5 con título serif,
   descripción y archivo del repo en mono. Nota al margen sobre observabilidad.
5. **CUARTA · Considerandos:** las 10 decisiones como "*Considerando* que …, se …" (EN: "*Whereas* …").
6. **QUINTA · Salvedades:** limitaciones (texto se escribe en la Task 8, después de la corrida real).
7. **Firma:** "María Milagros Niro" en serif itálica sobre una línea, debajo "AI Engineer · GitHub ·
   LinkedIn".

## Redline de cláusulas (lógica nueva)

- Entrada: `result.sections_changed` (formato "N. Título", ver `src/models.py`) y los outputs de texto
  de las etapas `parse_original_contract` y `parse_amendment_contract`.
- Partir cada transcripción en cláusulas por líneas que empiezan con `N.` (número + punto); la cláusula
  va desde su encabezado hasta el siguiente encabezado numerado.
- Para cada sección marcada, tomar el número inicial y buscar esa cláusula en ambas transcripciones:
  - en las dos → diff por palabras (LCS sobre tokens separados por espacios; sin librería);
  - solo en la enmienda → todo como agregado (cláusula nueva);
  - solo en el original → todo como tachado (cláusula eliminada);
  - en ninguna, o la sección no empieza con número → no se dibuja; queda solo en "Detectado".
- Etiqueta por cláusula: MODIFICADA / AGREGADA / ELIMINADA (EN: MODIFIED / ADDED / REMOVED).
- Las diferencias de mayúsculas, espacios y puntuación pegada cuentan como cambios (no se "limpia"
  ninguna palabra: se muestra lo que transcribió el modelo).
- **Datos reales ya exportados** (22/12, `frontend/public/data/`): las transcripciones vienen en texto
  plano, con cada encabezado `N. Título` en su propia línea. Latencias: 11,8 / 9,5 / 7,1 / 8,1 s.
  Los tests del diff usan extractos de estas transcripciones reales.
- **Markdown del modelo** (decisión de Claude, por robustez aunque hoy no aparece): GPT-4o puede escribir `**3. Honorarios**` o
  `### 3. Honorarios`. Para detectar encabezados se ignoran `#`, `*` y espacios al inicio de la línea;
  al mostrar, se ocultan los marcadores `**`, `*` y `#` de inicio, pero se conservan todas las palabras.
  Los tests cubren encabezados con y sin esos marcadores.
- **Cláusula marcada sin diferencias** (decisión de Claude): si el Agente 2 marca una cláusula y las
  dos transcripciones son idénticas, se muestra el texto sin marcas con la etiqueta
  "SIN DIFERENCIAS EN LA TRANSCRIPCIÓN" (EN: "NO DIFFERENCE IN THE TRANSCRIPTION"). Es honesto y no
  contradice al agente: muestra los dos datos tal cual.

## Restricciones

- Rama `feat/portfolio-frontend`; commits sin `Co-Authored-By`.
- Reusar `types.ts`, `data.ts`, `i18n.tsx`, `lib/playback.ts`, `lib/format.ts`. Los tests existentes se
  actualizan donde cambien textos o estructura, sin perder lo que verifican (Review Focus del plan
  anterior).
- Dependencias: ninguna nueva (Tailwind 4 ya instalado; las fuentes por Google Fonts).

## Enfoques considerados

| Enfoque | Decisión |
|---|---|
| Rediseñar los componentes existentes y agregar un módulo de diff | **Elegido** (única opción sensata: conserva la lógica probada y los tests) |
| Reescribir el sitio desde cero | Descartado: tira 21 tests y lógica que funciona, sin ganancia |

## Pendiente después de esto

- La revisión final del código de la rama quedó interrumpida (terminó la sesión): se corre sobre la
  rama completa al terminar el rediseño, antes de la Task 8.

## Queda a criterio del constructor

- Detalles finos de espaciado, tamaños por breakpoint y microinteracciones (hover de filas, foco).
- Cómo se ven las cláusulas largas (puede recortarse con "ver cláusula completa").
- Si el registro de etapas pasa arriba del contenido en mobile.

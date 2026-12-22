# Redline Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar el estilo del sitio demo por el sistema "Redline" (la página como contrato corregido) y agregar el redline real de las cláusulas que marcó el Agente 2.

**Architecture:** Se rediseñan los componentes existentes de `frontend/src` sin tocar la carga de datos, el i18n, el reloj ni los formatos. Un módulo puro nuevo (`lib/redline.ts`) parte las transcripciones en cláusulas y hace el diff por palabras; un componente lo dibuja. Un layout común (`Section`) da la grilla ordinal / contenido / margen.

**Tech Stack:** React 19 + TypeScript, Vite 7, Tailwind 4, Vitest + Testing Library. Sin dependencias nuevas.

**Spec:** `docs/superpowers/specs/2026-12-22-redline-redesign-design.md` (extiende `docs/superpowers/specs/2026-12-08-portfolio-frontend-design.md`). Boceto: `.superpowers/brainstorm/1861-1797936261/content/redline-page.html`.

## Global Constraints

- Rama `feat/portfolio-frontend`; commits **sin** `Co-Authored-By`.
- Colores: papel `#fbfaf7`, tinta `#161616`, gris `#8a8580`, filete `#dcd7ce`, rojo `#c8102e`, verde `#0f5132` sobre `#e3efe7`, resaltado título `#cfe3d6`.
- Fuentes (Google Fonts): Instrument Serif, Instrument Sans, IBM Plex Mono. Sin Inter.
- Radio 0 en todo; filetes de 1 px; única sombra: la hoja de cláusula `6px 6px 0 #efece6`.
- Prohibido: degradados decorativos, glassmorphism, tarjetas redondeadas con sombra suave, emojis como íconos, hero centrado con chips, texturas de papel, sellos.
- El redline solo muestra palabras de las transcripciones, solo en cláusulas de `result.sections_changed`.
- Se conservan los `data-testid` existentes: `step-*`, `trace-bar`, `trace-totals`, `json-panel`, `expected-changes`, `stage-detail`, `stage-output`, `architecture`, `decisions`, `limitations`.
- Mobile 375 px sin scroll horizontal; `prefers-reduced-motion` desactiva la animación del tachado.
- Textos de interfaz en ES/EN en `i18n.tsx` (o arrays bilingües junto al componente, como `Decisions.tsx`).

## Review Focus

- Cláusula larga (par 1, cláusula 1) en la hoja → se lee completa en mobile sin desbordar; el texto envuelve (test en Task 3: la hoja tiene `break-words`).
- Encabezado repetido o un número que aparece en el cuerpo de otra cláusula (p. ej. "30 días") → no se confunde con un encabezado: solo cuenta `N.` al inicio de línea seguido de título (test en Task 1).
- Sección marcada sin número ("Preámbulo") → no rompe: se omite del redline (test en Task 1).
- Cambiar de idioma con la reproducción terminada → etiquetas MODIFICADA/MODIFIED cambian, el texto de las cláusulas no (test en Task 3).
- Datos aún cargando → el título dice "lleva segundos" y no `NaN` (test en Task 2).

---

### Task 1: `lib/redline.ts` — cláusulas y diff por palabras

**Files:**
- Create: `frontend/src/lib/redline.ts`, `frontend/src/__tests__/redline.test.ts`

**Interfaces:**
- Produces:
  - `type DiffOp = 'same' | 'del' | 'ins'`; `interface DiffToken { text: string; op: DiffOp }`
  - `type ClauseStatus = 'modified' | 'added' | 'removed' | 'unchanged'`
  - `interface ClauseRedline { section: string; heading: string; status: ClauseStatus; tokens: DiffToken[] }`
  - `splitClauses(text: string): Map<string, { heading: string; body: string }>` — clave = número ("3"). Encabezado = línea que, ignorando `#`, `*` y espacios iniciales, coincide con `^(\d+)\.\s+\S`; `heading` es la línea sin marcadores `#`/`*`; `body` = líneas hasta el siguiente encabezado, recortado.
  - `wordDiff(a: string, b: string): DiffToken[]` — LCS sobre tokens `split(/\s+/)`; tokens consecutivos con la misma op se unen con un espacio.
  - `buildClauseRedlines(sections: string[], original: string, amendment: string): ClauseRedline[]` — número = `^\d+` de la sección; omite secciones sin número o no encontradas en ningún texto; `tokens` de `added` todos `ins`, de `removed` todos `del`; `unchanged` cuando el diff no tiene `del`/`ins`.

- [ ] **Step 1: Tests que fallan** (`redline.test.ts`), con extractos reales del par 1 (copiar de `frontend/public/data/pair-1.json`, spans 0 y 1):
  - `splits clauses by numbered headings`: `splitClauses(ORIGINAL).get('2')` → `{ heading: '2. Plazo', body: 'El presente contrato tendrá una duración de 12 meses a partir de la fecha de firma.' }`; el preámbulo no es clave.
  - `ignores markdown markers in headings`: `splitClauses('**3. Honorarios**\nUSD 2.500\n### 4. Plazo\n12 meses').get('3')?.heading === '3. Honorarios'` y existe `'4'`.
  - `does not treat numbers inside a body as headings`: un cuerpo con línea `30 días de anticipación.` no crea clave `'30'`.
  - `diffs words`: `wordDiff('pagar USD 12.000 anuales', 'pagar USD 15.000 anuales')` → `[{same:'pagar USD'},{del:'12.000'},{ins:'15.000'},{same:'anuales'}]` (como `{text, op}`).
  - `builds redlines for modified, added and unchanged clauses`: con `sections = ['2. Plazo', '7. Protección de Datos']` sobre original/enmienda reales del par 1 → `[0].status === 'modified'` y contiene `{op:'del',text:'12'}` y `{op:'ins',text:'24'}`; `[1].status === 'added'` y todos sus tokens `ins`; una sección cuyo texto es igual en ambos → `unchanged`.
  - `skips sections without number or not found`: `buildClauseRedlines(['Preámbulo', '9. Inexistente'], o, a)` → `[]`.
- [ ] **Step 2:** `cd frontend && npx vitest run src/__tests__/redline.test.ts` → FAIL (módulo inexistente).
- [ ] **Step 3:** Implementar según Interfaces.
- [ ] **Step 4:** Mismo comando → PASS.
- [ ] **Step 5:** Commit `feat: split transcriptions into clauses and diff them by word`.

### Task 2: Sistema visual, layout de secciones, barra, PRIMERA y firma

**Files:**
- Create: `frontend/src/components/Section.tsx`, `frontend/src/components/Signature.tsx`
- Modify: `frontend/index.html` (fuentes), `frontend/src/index.css` (tokens), `frontend/src/components/{Nav,Hero}.tsx`, `frontend/src/App.tsx`, `frontend/src/i18n.tsx`, `frontend/src/lib/format.ts`, `frontend/src/__tests__/app.test.tsx`
- Delete: `frontend/src/components/Footer.tsx` (reemplazado por `Signature`)

**Interfaces:**
- Produces:
  - `<Section number="01" name={t('secObject')} margin={ReactNode?}>{children}</Section>` — grilla `110px 1fr 230px` en `md+`, una columna en mobile; muestra el ordinal (`t("ordinal_01")` = PRIMERA / FIRST … QUINTA / FIFTH) + nombre en mono gris. Sin el signo §; filete inferior.
  - `averageLatencySeconds(pairs: PairData[]): number | null` en `lib/format.ts` — promedio de `trace.total_latency_ms`/1000 redondeado; `null` si no hay pares.
  - Los pares cargados pasan a vivir en `App` (se sube el estado de `Demo`): `usePairs(): { pairs: Record<string, PairData | undefined>; failed: Record<string, boolean> }` en `frontend/src/data.ts`; `Demo` y `Hero` lo reciben por props.
- Copy fijado: título ES "Revisar una enmienda ~~lleva una tarde~~ *lleva ~{n} segundos.*" / EN "Reviewing an amendment ~~takes an afternoon~~ *takes ~{n} seconds.*"; sin datos: "lleva segundos." / "takes seconds."; nota al margen ES "Proyecto integrador · AI Engineering (Henry). Todo lo que ves abajo son corridas reales, sin editar." / EN "Capstone project · AI Engineering (Henry). Everything below comes from real runs, unedited."; firma "María Milagros Niro" + "AI Engineer · GitHub · LinkedIn".

- [ ] **Step 1: Tests que fallan** (actualizar `app.test.tsx`):
  - `toggles language`: h1 contiene "Revisar una enmienda" y, tras `EN`, "Reviewing an amendment".
  - `title uses the real average latency`: con el fixture (8000 ms) el h1 contiene "~8 segundos".
  - `title has no number while loading`: con `fetch` que nunca resuelve, el h1 contiene "lleva segundos" y no `NaN`.
  - `averageLatencySeconds([])` es `null`; con dos pares de 7100 y 11800 ms → `9`.
  - `nav links` y `missing pair shows error` se mantienen; la firma (`contentinfo`) muestra "María Milagros Niro".
- [ ] **Step 2:** `npx vitest run` → FAIL en los tests nuevos.
- [ ] **Step 3:** Implementar: tokens de color/fuente en `@theme` (Global Constraints), `Nav` (activo ES/EN en negativo, mono 12 px, filete inferior), `Hero` dentro de `<Section number="01">` con `<del>` rojo (animación `stroke` de izquierda a derecha una vez, desactivada con `motion-reduce`) e `<ins>` itálica con resaltado, `Signature` como `<footer>`.
- [ ] **Step 4:** `npx vitest run` → PASS; `npm run build` OK.
- [ ] **Step 5:** Commit `feat: redline visual system, section layout, hero and signature`.

### Task 3: SEGUNDA · Demostración

**Files:**
- Create: `frontend/src/components/demo/ClauseSheet.tsx`, `frontend/src/__tests__/clauses.test.tsx`
- Modify: `frontend/src/components/demo/{Demo,PairTabs,ImagePair,Stepper,JsonPanel,ExpectedVsDetected,TraceWaterfall,StageDetail}.tsx`, `frontend/src/i18n.tsx`, `frontend/src/__tests__/{demo,results}.test.tsx` (solo si cambian textos), `frontend/src/fixtures/pair-4.json` (outputs de parse con el texto real completo del par 4)

**Interfaces:**
- Consumes: `buildClauseRedlines` (Task 1), `Section` y `usePairs` (Task 2).
- `ClauseSheet({ redline }: { redline: ClauseRedline })`: hoja blanca con borde `#e4e0d8` y sombra fija; encabezado mono `CLÁUSULA 3 · HONORARIOS` (de `redline.heading`) + etiqueta roja `t('clause_' + status)`; cuerpo serif 19 px con `<del>` rojo y `<ins>` verde sobre fondo; clase `break-words`.
- Layout: `<Section number="02" name={t('secDemo')} margin={<Stepper/> + nota "Cómo leer esto">}`. Título "Cuatro contratos, una corrida cada uno." / "Four contracts, one run each." Índice de pares como 4 celdas con borde (activa en negativo; 2×2 en mobile), escaneos, botón negro mono "▶ Analizar este par" / "▶ Analyze this pair". Al terminar, en orden: hojas de cláusula → esperado vs. detectado (dos columnas con borde, rótulos "ESPERADO · DOCUMENTO OFICIAL" / "DETECTADO · AGENTE 2") → "ANEXO A · SALIDA JSON" y "ANEXO B · TRAZA EN LANGFUSE" (regla con barras negras, la etapa seleccionada en rojo, ticks 0 / mitad / total) → detalle de etapa.
- Etiquetas: `clause_modified` MODIFICADA/MODIFIED, `clause_added` AGREGADA/ADDED, `clause_removed` ELIMINADA/REMOVED, `clause_unchanged` SIN DIFERENCIAS EN LA TRANSCRIPCIÓN / NO DIFFERENCE IN THE TRANSCRIPTION. Nota margen ES "El texto tachado y agregado sale de las transcripciones reales, solo en las cláusulas que el Agente 2 marcó como cambiadas." / EN equivalente.

- [ ] **Step 1: Tests que fallan** (`clauses.test.tsx`, timers falsos, reproducción terminada con el fixture del par 4):
  - `shows the redlined clause flagged by agent 2`: existe una hoja con "3. Honorarios" (normalizado a mayúsculas o no, según el componente), etiqueta "MODIFICADA", un `<del>` con "2.500" y un `<ins>` con "2.800".
  - `does not show clauses before playback ends`: antes de terminar no hay hojas.
  - `labels follow the language, clause text does not`: tras `EN` la etiqueta dice "MODIFIED" y el `<del>` sigue diciendo "2.500".
  - `clause sheet wraps long text`: la hoja tiene clase `break-words`.
- [ ] **Step 2:** `npx vitest run` → FAIL.
- [ ] **Step 3:** Implementar y re-estilar los componentes del demo según Interfaces (sin cambiar sus `data-testid` ni su lógica).
- [ ] **Step 4:** `npx vitest run` → todos PASS (los de `demo`/`results` también).
- [ ] **Step 5:** Commit `feat: redline demo section with clause sheets and annexes`.

### Task 4: TERCERA · Arquitectura, CUARTA · Considerandos, QUINTA · Salvedades

**Files:**
- Modify: `frontend/src/components/{Architecture,Decisions,Limitations}.tsx`, `frontend/src/i18n.tsx`, `frontend/src/__tests__/sections.test.tsx`

**Interfaces:**
- `Architecture`: `<Section number="03">`, título "Cinco cláusulas, en orden." / "Five clauses, in order."; lista 3.1–3.5 (número rojo mono, título serif 22 px, descripción, archivo mono gris); nota al margen "Observabilidad: cada cláusula es un span en Langfuse…". Se mantiene la interacción hover/foco solo como resaltado de fila (sin panel lateral).
- `Decisions`: `<Section number="04" name="Considerandos"/"Whereas">`, título "Decisiones técnicas." / "Technical decisions."; cada decisión como una frase: ES "*Considerando* que {razón en minúscula}, {decisión}." / EN "*Whereas* {reason}, {decision}." Agregar a cada entrada del array `whereas: Record<Lang, string>` con la frase completa (la redacción la hace el implementador a partir de `title`/`why`).
- `Limitations`: `<Section number="05" name="Salvedades"/"Caveats">`, título "Limitaciones conocidas." / "Known limitations."; cuerpo `t('limitationsBody')` (sigue `TODO-after-export`; se escribe en la Task 8 del plan anterior).

- [ ] **Step 1: Tests que fallan** (`sections.test.tsx`): la arquitectura muestra "3.3" y "Agente 1 · Analista Senior" (EN "Agent 1 · Senior Analyst"); `decisions` tiene 10 `listitem` y el primero empieza con "Considerando" (EN "Whereas"); `limitations` existe.
- [ ] **Step 2:** `npx vitest run` → FAIL. **Step 3:** implementar. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: architecture, whereas and caveats in redline style`.

### Task 5: Revisión visual y build

**Files:** ninguno nuevo (ajustes de estilo donde haga falta).

- [ ] **Step 1:** `npm run build`; `npx vite preview --port 4173`; con Chrome vía `playwright-core` (scratchpad, `executablePath` de Chrome local) cargar la página a 375 px y 1280 px, apretar ▶ en el par 1 y en el par 4, esperar al final y medir `document.documentElement.scrollWidth - innerWidth`.
  Expected: `0` en ambos anchos; capturas sin solapamientos, comparadas con el boceto.
- [ ] **Step 2:** Corregir lo que se vea mal (solo estilo) y repetir Step 1.
- [ ] **Step 3:** `npx vitest run` → PASS. Commit `style: polish redline layout for mobile and desktop` (si hubo cambios).

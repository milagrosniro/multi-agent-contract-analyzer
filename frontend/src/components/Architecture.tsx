import { useState } from 'react'
import { useLang } from '../i18n'
import type { Lang } from '../types'

interface Node {
  id: string
  label: Record<Lang, string>
  detail: Record<Lang, string>
  file: string
}

// Mismo flujo que el diagrama del README
const NODES: Node[] = [
  {
    id: 'validate',
    label: { es: 'Validación de imágenes', en: 'Image validation' },
    detail: {
      es: 'Revisa que las dos imágenes existan y sean PNG o JPEG reales antes de la primera llamada paga a la API.',
      en: 'Checks that both images exist and are real PNG or JPEG files before the first paid API call.',
    },
    file: 'src/image_parser.py · validate_image',
  },
  {
    id: 'parse',
    label: { es: 'Parsing con GPT-4o Vision ×2', en: 'GPT-4o Vision parsing ×2' },
    detail: {
      es: 'Codifica cada imagen en base64 y la transcribe fielmente, respetando cláusulas y secciones.',
      en: 'Encodes each image in base64 and transcribes it faithfully, keeping clauses and sections.',
    },
    file: 'src/image_parser.py · parse_contract_image',
  },
  {
    id: 'agent1',
    label: { es: 'Agente 1 · Analista Senior', en: 'Agent 1 · Senior Analyst' },
    detail: {
      es: 'Recibe los dos textos y arma un mapa que empareja las secciones y señala dónde mirar. No identifica cambios.',
      en: 'Receives both texts and builds a map that pairs sections and flags where to look. It does not identify changes.',
    },
    file: 'src/agents/contextualization_agent.py',
  },
  {
    id: 'agent2',
    label: { es: 'Agente 2 · Auditor', en: 'Agent 2 · Auditor' },
    detail: {
      es: 'Recibe el mapa (el índice) y los dos textos (la evidencia) y extrae adiciones, eliminaciones y modificaciones.',
      en: 'Receives the map (the index) and both texts (the evidence) and extracts additions, removals and modifications.',
    },
    file: 'src/agents/extraction_agent.py',
  },
  {
    id: 'output',
    label: { es: 'ContractChangeOutput', en: 'ContractChangeOutput' },
    detail: {
      es: 'JSON validado con Pydantic mediante structured output: secciones, temas y resumen del cambio.',
      en: 'JSON validated with Pydantic through structured output: sections, topics and change summary.',
    },
    file: 'src/models.py',
  },
]

export function Architecture() {
  const { lang, t } = useLang()
  const [active, setActive] = useState('agent1')
  const activeNode = NODES.find((n) => n.id === active)!

  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="font-serif text-3xl">{t('architectureTitle')}</h2>
      <div data-testid="architecture" className="mt-6 grid gap-6 md:grid-cols-[1fr_1fr]">
        <div>
          <div className="mb-2 grid grid-cols-2 gap-2 text-center text-xs text-muted">
            <span className="rounded border border-dashed border-line p-2">{t('original')}</span>
            <span className="rounded border border-dashed border-line p-2">{t('amendment')}</span>
          </div>
          <ol className="space-y-2">
            {NODES.map((node, i) => (
              <li key={node.id}>
                {i > 0 && <div className="text-center text-muted" aria-hidden>↓</div>}
                <button
                  onMouseEnter={() => setActive(node.id)}
                  onFocus={() => setActive(node.id)}
                  onClick={() => setActive(node.id)}
                  aria-pressed={active === node.id}
                  className={`w-full rounded border p-3 text-left transition ${
                    active === node.id ? 'border-accent bg-white shadow-sm' : 'border-line bg-white/60'
                  }`}
                >
                  {node.label[lang]}
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-3 rounded border border-dashed border-line p-2 text-center text-xs text-muted">
            {t('architectureLangfuse')}
          </p>
        </div>
        <div className="self-start rounded border border-line bg-white p-5 md:sticky md:top-20">
          <h3 className="font-serif text-xl">{activeNode.label[lang]}</h3>
          <p className="mt-2 text-ink/80">{activeNode.detail[lang]}</p>
          <p className="mt-4 font-mono text-xs text-muted">{activeNode.file}</p>
        </div>
      </div>
    </section>
  )
}

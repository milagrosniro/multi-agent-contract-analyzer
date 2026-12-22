import { useLang } from '../i18n'
import type { Lang } from '../types'
import { MarginNote, Section } from './Section'

interface Clause {
  number: string
  label: Record<Lang, string>
  detail: Record<Lang, string>
  file: string
}

// Mismo flujo que el diagrama del README, escrito como cláusulas numeradas
const CLAUSES: Clause[] = [
  {
    number: '3.1',
    label: { es: 'Validación de imágenes', en: 'Image validation' },
    detail: {
      es: 'Revisa que las dos imágenes existan y sean PNG o JPEG reales antes de la primera llamada paga a la API.',
      en: 'Checks that both images exist and are real PNG or JPEG files before the first paid API call.',
    },
    file: 'src/image_parser.py · validate_image',
  },
  {
    number: '3.2',
    label: { es: 'Transcripción con GPT-4o Vision', en: 'Transcription with GPT-4o Vision' },
    detail: {
      es: 'Codifica cada imagen en base64 y la transcribe fielmente, respetando cláusulas y secciones.',
      en: 'Encodes each image in base64 and transcribes it faithfully, keeping clauses and sections.',
    },
    file: 'src/image_parser.py · parse_contract_image',
  },
  {
    number: '3.3',
    label: { es: 'Agente 1 · Analista Senior', en: 'Agent 1 · Senior Analyst' },
    detail: {
      es: 'Recibe los dos textos y arma un mapa que empareja las secciones y señala dónde mirar. No decide qué cambió.',
      en: 'Receives both texts and builds a map that pairs sections and flags where to look. It does not decide what changed.',
    },
    file: 'src/agents/contextualization_agent.py',
  },
  {
    number: '3.4',
    label: { es: 'Agente 2 · Auditor', en: 'Agent 2 · Auditor' },
    detail: {
      es: 'Con el mapa (el índice) y los dos textos (la evidencia), extrae adiciones, eliminaciones y modificaciones.',
      en: 'With the map (the index) and both texts (the evidence), it extracts additions, removals and modifications.',
    },
    file: 'src/agents/extraction_agent.py',
  },
  {
    number: '3.5',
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
  return (
    <Section
      number="03"
      name={t('secArchitecture')}
      margin={<MarginNote title={t('observabilityTitle')}>{t('architectureLangfuse')}</MarginNote>}
    >
      <h2 className="font-serif text-4xl leading-none tracking-tight">{t('architectureTitle')}</h2>
      <ol data-testid="architecture" className="mt-6 border-b border-rule">
        {CLAUSES.map((clause) => (
          <li
            key={clause.number}
            className="grid grid-cols-[44px_minmax(0,1fr)] gap-3 border-t border-rule py-4 transition-colors hover:bg-white"
          >
            <span className="pt-1.5 font-mono text-[13px] text-red">{clause.number}</span>
            <div>
              <h3 className="font-serif text-[22px] leading-tight">{clause.label[lang]}</h3>
              <p className="mt-1 text-sm text-ink/75">{clause.detail[lang]}</p>
              <code className="mt-1 block font-mono text-[11px] text-muted">{clause.file}</code>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}

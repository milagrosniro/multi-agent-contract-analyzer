import { useLang } from '../i18n'
import type { Lang } from '../types'
import { Section } from './Section'

// Las mismas decisiones que la tabla "Decisiones técnicas" del README, redactadas como considerandos.
// lead = la parte en itálica ("Considerando" / "Whereas"), reason = el porqué, decision = la decisión (en negrita)
const DECISIONS: Record<Lang, { reason: string; decision: string }>[] = [
  {
    es: { reason: 'que separar responsabilidades permite prompts especializados y ver en Langfuse en qué etapa aparece un error,', decision: 'se usan dos agentes en lugar de uno.' },
    en: { reason: 'separating responsibilities allows specialized prompts and shows in Langfuse which stage an error comes from,', decision: 'two agents are used instead of one.' },
  },
  {
    es: { reason: 'que el mapa es el índice y los textos son la evidencia,', decision: 'el Agente 2 recibe ambos, y el mapa omite montos y fechas a propósito.' },
    en: { reason: 'the map is the index and the texts are the evidence,', decision: 'Agent 2 receives both, and the map deliberately leaves out amounts and dates.' },
  },
  {
    es: { reason: 'que hay que leer documentos escaneados sin perder la jerarquía de cláusulas,', decision: 'el parsing se hace con GPT-4o Vision.' },
    en: { reason: 'scanned documents must be read without losing the clause hierarchy,', decision: 'parsing is done with GPT-4o Vision.' },
  },
  {
    es: { reason: 'que la visión es una sola llamada directa y los agentes son cadenas,', decision: 'se usa el SDK de OpenAI para visión y LangChain para los agentes.' },
    en: { reason: 'vision is a single direct call and the agents are chains,', decision: 'the OpenAI SDK handles vision and LangChain handles the agents.' },
  },
  {
    es: { reason: 'que la respuesta debe cumplir un esquema y no venir vacía,', decision: 'se usa with_structured_output con validación de Pydantic.' },
    en: { reason: 'the response must follow a schema and never be empty,', decision: 'with_structured_output is used with Pydantic validation.' },
  },
  {
    es: { reason: 'que una auditoría necesita resultados lo más consistentes posible,', decision: 'se fija temperature = 0, que reduce la variación aunque no la elimina.' },
    en: { reason: 'an audit needs results as consistent as possible,', decision: 'temperature is set to 0, which reduces variation without removing it.' },
  },
  {
    es: { reason: 'que la traza debe reflejar las 4 etapas del negocio sin duplicar llamadas,', decision: 'se combinan spans manuales con el CallbackHandler de Langfuse.' },
    en: { reason: 'the trace must mirror the 4 business stages without duplicating calls,', decision: 'manual spans are combined with the Langfuse CallbackHandler.' },
  },
  {
    es: { reason: 'que un archivo inválido no debería costar dinero,', decision: 'las dos imágenes se validan antes de la primera llamada.' },
    en: { reason: 'an invalid file should not cost money,', decision: 'both images are validated before the first call.' },
  },
  {
    es: { reason: 'que un contrato puede traer texto que parezca una instrucción,', decision: 'los prompts tratan los documentos como datos y ordenan ignorar esas instrucciones.' },
    en: { reason: 'a contract may contain text that looks like an instruction,', decision: 'the prompts treat documents as data and ignore such instructions.' },
  },
  {
    es: { reason: 'que el texto escaneado tiene que llegar lo más nítido posible,', decision: 'las imágenes de prueba están en PNG, que comprime sin pérdida.' },
    en: { reason: 'scanned text must arrive as sharp as possible,', decision: 'the test images are PNG, which compresses losslessly.' },
  },
]

const LEAD: Record<Lang, string> = { es: 'Considerando', en: 'Whereas' }

export function Decisions() {
  const { lang, t } = useLang()
  return (
    <Section number="04" name={t('secWhereas')}>
      <h2 className="font-serif text-4xl leading-none tracking-tight">{t('decisionsTitle')}</h2>
      <ul data-testid="decisions" className="mt-6 border-b border-rule">
        {DECISIONS.map((entry) => (
          <li key={entry.es.decision} className="border-t border-rule py-3 text-[15px] leading-relaxed">
            <em className="font-serif text-[19px]">{LEAD[lang]}</em> {entry[lang].reason}{' '}
            <b className="font-medium">{entry[lang].decision}</b>
          </li>
        ))}
      </ul>
    </Section>
  )
}

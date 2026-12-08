import { useLang } from '../i18n'
import type { Lang } from '../types'

// Las mismas decisiones que la tabla "Decisiones técnicas" del README
const DECISIONS: Record<Lang, { title: string; why: string }>[] = [
  {
    es: { title: 'Dos agentes en lugar de uno', why: 'Separar responsabilidades permite prompts especializados y ver en Langfuse en qué etapa aparece un error.' },
    en: { title: 'Two agents instead of one', why: 'Separating responsibilities allows specialized prompts and shows in Langfuse which stage an error comes from.' },
  },
  {
    es: { title: 'El Agente 2 recibe el mapa y los textos', why: 'El mapa es el índice y los textos son la evidencia. El mapa no incluye montos ni fechas a propósito.' },
    en: { title: 'Agent 2 receives the map and the texts', why: 'The map is the index and the texts are the evidence. The map deliberately leaves out amounts and dates.' },
  },
  {
    es: { title: 'GPT-4o Vision para el parsing', why: 'Lee documentos escaneados y conserva la jerarquía de cláusulas.' },
    en: { title: 'GPT-4o Vision for parsing', why: 'It reads scanned documents and keeps the clause hierarchy.' },
  },
  {
    es: { title: 'SDK de OpenAI para visión, LangChain para los agentes', why: 'La visión es una sola llamada directa. Los agentes usan cadenas de LangChain.' },
    en: { title: 'OpenAI SDK for vision, LangChain for agents', why: 'Vision is a single direct call. The agents use LangChain chains.' },
  },
  {
    es: { title: 'with_structured_output y Pydantic', why: 'Obliga al modelo a responder con el esquema y valida la respuesta, incluido que el resumen no esté vacío.' },
    en: { title: 'with_structured_output and Pydantic', why: 'Forces the model to answer with the schema and validates the response, including a non-empty summary.' },
  },
  {
    es: { title: 'temperature=0', why: 'Una auditoría necesita resultados lo más consistentes posible. Reduce la variación, aunque no la elimina.' },
    en: { title: 'temperature=0', why: 'An audit needs results as consistent as possible. It reduces variation, though it does not remove it.' },
  },
  {
    es: { title: 'Spans manuales y CallbackHandler', why: 'Los spans reproducen las 4 etapas del negocio y el handler captura los tokens de LangChain sin duplicar llamadas.' },
    en: { title: 'Manual spans and CallbackHandler', why: 'Spans mirror the 4 business stages and the handler captures LangChain tokens without duplicating calls.' },
  },
  {
    es: { title: 'Validar las dos imágenes antes de la primera llamada', why: 'Si un archivo es inválido, se corta el proceso sin gastar API.' },
    en: { title: 'Validate both images before the first call', why: 'If a file is invalid, the process stops without spending API credits.' },
  },
  {
    es: { title: 'Los documentos se tratan como datos', why: 'Los prompts ordenan ignorar cualquier instrucción escrita dentro de un contrato.' },
    en: { title: 'Documents are treated as data', why: 'The prompts instruct the model to ignore any instruction written inside a contract.' },
  },
  {
    es: { title: 'PNG en las imágenes de prueba', why: 'Comprime sin pérdida y mantiene el texto más nítido.' },
    en: { title: 'PNG for the test images', why: 'Lossless compression keeps the text sharper.' },
  },
]

export function Decisions() {
  const { lang, t } = useLang()
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="font-serif text-3xl">{t('decisionsTitle')}</h2>
      <ul data-testid="decisions" className="mt-6 grid gap-4 sm:grid-cols-2">
        {DECISIONS.map((decision) => (
          <li key={decision.es.title} className="rounded border border-line bg-white p-4">
            <h3 className="font-medium">{decision[lang].title}</h3>
            <p className="mt-1 text-sm text-ink/80">{decision[lang].why}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

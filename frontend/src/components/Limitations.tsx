import { useLang } from '../i18n'
import type { Lang } from '../types'
import { Section } from './Section'

interface Caveat {
  number: string
  title: Record<Lang, string>
  body: Record<Lang, string>
}

// Escritas después de la exportación real (22/12/2026): no pueden contradecir lo que muestra la demo
const CAVEATS: Caveat[] = [
  {
    number: '5.1',
    title: { es: 'Una corrida por par, sin elegir.', en: 'One run per pair, no cherry-picking.' },
    body: {
      es: 'Cada par se corrió una sola vez y se publica tal cual salió. Si el agente omite algo, se ve en la página.',
      en: 'Each pair was run once and is published as it came out. If the agent misses something, the page shows it.',
    },
  },
  {
    number: '5.2',
    title: { es: 'El Agente 2 puede omitir un detalle.', en: 'Agent 2 can miss a detail.' },
    body: {
      es: 'En el par 1 marcó la cláusula 1 como modificada, pero su resumen no dice que se eliminó "intransferible". El tachado sale de la transcripción, no del agente. En pruebas anteriores lo mencionó en 1 de cada 3 corridas, aun con temperature=0.',
      en: 'In pair 1 it flagged clause 1 as modified, but its summary does not say that "intransferible" (non-transferable) was removed. The strikethrough comes from the transcription, not from the agent. In earlier tests it mentioned it in 1 out of 3 runs, even with temperature=0.',
    },
  },
  {
    number: '5.3',
    title: { es: 'Cuatro pares son una muestra chica.', en: 'Four pairs are a small sample.' },
    body: {
      es: 'En los 4 detectó todos los cambios que lista el documento oficial, y en el par 1 uno más que el documento no lista. Alcanza para mostrar el pipeline, no para medir precisión ni reemplazar la revisión de un abogado.',
      en: 'In all 4 it caught every change listed in the official document, plus one in pair 1 that the document leaves out. That is enough to show the pipeline, not to measure accuracy or replace a lawyer’s review.',
    },
  },
  {
    number: '5.4',
    title: { es: 'Imágenes limpias, una página.', en: 'Clean, single-page images.' },
    body: {
      es: 'Los contratos de prueba son imágenes nítidas de una página, con cláusulas "N. Título". No se probó con escaneos torcidos, sellos, texto manuscrito ni documentos de varias páginas.',
      en: 'The test contracts are sharp single-page images with "N. Title" clauses. It was not tested with skewed scans, stamps, handwriting or multi-page documents.',
    },
  },
  {
    number: '5.5',
    title: { es: 'Las transcripciones van en serie.', en: 'Transcriptions run in series.' },
    body: {
      es: 'Las dos imágenes se transcriben una después de la otra y se llevan entre el 42 % y el 57 % del tiempo total. Correrlas en paralelo es la mejora más directa.',
      en: 'The two images are transcribed one after the other and take 42% to 57% of the total time. Running them in parallel is the most direct improvement.',
    },
  },
]

export function Limitations() {
  const { lang, t } = useLang()
  return (
    <Section number="05" name={t('secCaveats')}>
      <h2 className="font-serif text-4xl leading-none tracking-tight">{t('limitationsTitle')}</h2>
      <ol data-testid="limitations" className="mt-6 border-b border-rule">
        {CAVEATS.map((caveat) => (
          <li key={caveat.number} className="grid grid-cols-[44px_minmax(0,1fr)] gap-3 border-t border-rule py-4">
            <span className="pt-1.5 font-mono text-[13px] text-red">{caveat.number}</span>
            <div>
              <h3 className="font-serif text-[22px] leading-tight">{caveat.title[lang]}</h3>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink/75">{caveat.body[lang]}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}

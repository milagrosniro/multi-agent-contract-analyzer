import { useLang } from '../../i18n'
import type { PairData } from '../../types'

/** Dos columnas para que el lector compare. Sin puntaje automático (decisión de la spec). */
export function ExpectedVsDetected({ pair }: { pair: PairData }) {
  const { lang, t } = useLang()
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div data-testid="expected-changes" className="rounded border border-line bg-white p-4">
        <h3 className="mb-3 text-xs tracking-widest text-muted uppercase">{t('expectedTitle')}</h3>
        <ul className="list-disc space-y-2 pl-5 text-sm">
          {pair.expected_changes[lang].map((item) => <li key={item}>{item}</li>)}
        </ul>
      </div>
      <div className="rounded border border-line bg-white p-4">
        <h3 className="mb-3 text-xs tracking-widest text-muted uppercase">{t('detectedTitle')}</h3>
        <ul className="mb-3 flex flex-wrap gap-2">
          {pair.result.sections_changed.map((section) => (
            <li key={section} className="rounded-full bg-accent/10 px-3 py-1 text-sm text-accent">{section}</li>
          ))}
        </ul>
        <p className="text-sm">{pair.result.summary_of_the_change}</p>
        <p className="mt-3 text-xs text-muted">{t('detectedNote')}</p>
      </div>
    </div>
  )
}

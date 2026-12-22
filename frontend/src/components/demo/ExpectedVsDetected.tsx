import { useLang } from '../../i18n'
import type { PairData } from '../../types'

/** Dos columnas para que el lector compare. Sin puntaje automático (decisión de la spec). */
export function ExpectedVsDetected({ pair }: { pair: PairData }) {
  const { lang, t } = useLang()
  return (
    <div className="grid border border-ink md:grid-cols-2">
      <div data-testid="expected-changes" className="border-b border-ink p-4 md:border-r md:border-b-0">
        <h3 className="mb-3 font-mono text-[11px] tracking-[0.1em] text-muted">{t('expectedTitle')}</h3>
        <ul className="list-disc space-y-1.5 pl-4 text-sm leading-snug">
          {pair.expected_changes[lang].map((item) => <li key={item}>{item}</li>)}
        </ul>
      </div>
      <div className="p-4">
        <h3 className="mb-3 font-mono text-[11px] tracking-[0.1em] text-muted">{t('detectedTitle')}</h3>
        <p className="mb-2 font-mono text-xs">
          {pair.result.sections_changed.map((section) => `"${section}"`).join(' · ')}
        </p>
        <p className="text-sm leading-snug">{pair.result.summary_of_the_change}</p>
        <p className="mt-3 font-mono text-[11px] text-muted">{t('detectedNote')}</p>
      </div>
    </div>
  )
}

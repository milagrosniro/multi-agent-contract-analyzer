import { useLang } from '../i18n'
import { averageLatencySeconds } from '../lib/format'
import type { PairData } from '../types'
import { MarginNote, Section } from './Section'

export function Hero({ pairs }: { pairs: PairData[] }) {
  const { t } = useLang()
  const seconds = averageLatencySeconds(pairs)
  // El número sale de las corridas reales, para no contradecir la traza de abajo
  const insert = seconds === null ? t('heroInsertLoading') : t('heroInsert').replace('{n}', String(seconds))

  return (
    <Section
      number="01"
      name={t('secObject')}
      margin={<MarginNote title={t('marginNoteTitle')}>{t('marginNote')}</MarginNote>}
    >
      <h1 className="font-serif text-5xl leading-[0.98] tracking-tight sm:text-7xl">
        {t('heroStart')} <del className="strike">{t('heroStrike')}</del>{' '}
        <ins className="highlight italic no-underline">{insert}</ins>
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/80">{t('heroLead')}</p>
    </Section>
  )
}

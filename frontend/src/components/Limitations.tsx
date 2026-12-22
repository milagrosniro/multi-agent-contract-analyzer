import { useLang } from '../i18n'
import { Section } from './Section'

export function Limitations() {
  const { t } = useLang()
  return (
    <Section number="05" name={t('secCaveats')}>
      <div data-testid="limitations">
        <h2 className="font-serif text-4xl leading-none tracking-tight">{t('limitationsTitle')}</h2>
        <p className="mt-5 max-w-2xl leading-relaxed whitespace-pre-line text-ink/80">{t('limitationsBody')}</p>
      </div>
    </Section>
  )
}

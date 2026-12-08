import { useLang } from '../i18n'

export function Limitations() {
  const { t } = useLang()
  return (
    <section data-testid="limitations" className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="font-serif text-3xl">{t('limitationsTitle')}</h2>
      <p className="mt-4 max-w-3xl whitespace-pre-line text-ink/80">{t('limitationsBody')}</p>
    </section>
  )
}

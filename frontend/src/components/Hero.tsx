import { useLang } from '../i18n'

const STACK = ['GPT-4o Vision', 'LangChain', 'Pydantic', 'Langfuse']

export function Hero() {
  const { t } = useLang()
  return (
    <section className="mx-auto max-w-5xl px-4 pt-16 pb-10">
      <p className="text-xs tracking-widest text-muted uppercase">{t('heroEyebrow')}</p>
      <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight sm:text-5xl">{t('heroTitle')}</h1>
      <p className="mt-5 max-w-2xl text-lg text-ink/80">{t('heroLead')}</p>
      <ul className="mt-6 flex flex-wrap gap-2">
        {STACK.map((item) => (
          <li key={item} className="rounded-full border border-line bg-white px-3 py-1 text-sm">{item}</li>
        ))}
      </ul>
    </section>
  )
}

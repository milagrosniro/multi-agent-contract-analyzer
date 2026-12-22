import { GITHUB_URL, LINKEDIN_URL } from '../data'
import { useLang } from '../i18n'

/** El cierre de la página: la firma del "contrato". */
export function Signature() {
  const { t } = useLang()
  return (
    <footer className="grid gap-x-7 gap-y-3 pt-12 pb-16 md:grid-cols-[110px_minmax(0,1fr)_230px]">
      <p className="font-mono text-[13px] text-muted">{t('signatureLabel')}</p>
      <div>
        <p className="font-serif text-4xl italic">María Milagros Niro</p>
        <p className="mt-1 w-full max-w-xs border-t border-ink pt-2 font-mono text-xs text-muted">
          {t('signatureRole')} ·{' '}
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:text-red">GitHub</a> ·{' '}
          <a href={LINKEDIN_URL} target="_blank" rel="noreferrer" className="hover:text-red">LinkedIn</a>
        </p>
      </div>
    </footer>
  )
}

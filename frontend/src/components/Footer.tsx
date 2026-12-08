import { GITHUB_URL, LINKEDIN_URL } from '../data'
import { useLang } from '../i18n'

export function Footer() {
  const { t } = useLang()
  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-sm text-muted">
        <p>{t('footerBuilt')} <span className="text-ink">María Milagros Niro</span></p>
        <div className="flex gap-4">
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:text-accent">GitHub</a>
          <a href={LINKEDIN_URL} target="_blank" rel="noreferrer" className="hover:text-accent">LinkedIn</a>
        </div>
      </div>
    </footer>
  )
}

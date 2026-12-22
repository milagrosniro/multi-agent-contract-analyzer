import { GITHUB_URL, LINKEDIN_URL } from '../data'
import { useLang } from '../i18n'
import type { Lang } from '../types'

export function Nav() {
  const { lang, setLang, t } = useLang()
  return (
    <header className="sticky top-0 z-10 bg-paper">
      <nav className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-ink py-3 font-mono text-xs">
        <span className="font-medium">{t('navTitle')}</span>
        <div className="flex items-center gap-3 text-muted">
          <div className="flex" role="group">
            {(['es', 'en'] as Lang[]).map((code) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                aria-pressed={lang === code}
                className={`px-1.5 py-0.5 ${lang === code ? 'bg-ink text-paper' : 'hover:text-ink'}`}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
          <span aria-hidden>·</span>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:text-red">GitHub</a>
          <span aria-hidden>·</span>
          <a href={LINKEDIN_URL} target="_blank" rel="noreferrer" className="hover:text-red">LinkedIn</a>
        </div>
      </nav>
    </header>
  )
}

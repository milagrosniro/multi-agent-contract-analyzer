import { GITHUB_URL, LINKEDIN_URL } from '../data'
import { useLang } from '../i18n'
import type { Lang } from '../types'

export function Nav() {
  const { lang, setLang, t } = useLang()
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-paper/90 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <span className="font-serif text-lg">{t('navTitle')}</span>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex overflow-hidden rounded border border-line" role="group">
            {(['es', 'en'] as Lang[]).map((code) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                aria-pressed={lang === code}
                className={`px-2 py-1 ${lang === code ? 'bg-ink text-paper' : 'hover:bg-line/50'}`}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:text-accent">GitHub</a>
          <a href={LINKEDIN_URL} target="_blank" rel="noreferrer" className="hover:text-accent">LinkedIn</a>
        </div>
      </nav>
    </header>
  )
}

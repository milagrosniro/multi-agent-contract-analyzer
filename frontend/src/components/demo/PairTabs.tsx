import { PAIR_IDS } from '../../data'
import { useLang } from '../../i18n'
import type { PairData } from '../../types'

interface Props {
  pairs: Record<string, PairData | undefined>
  activeId: string
  onSelect: (id: string) => void
}

/** El índice de los 4 pares, como la tabla de contenidos de un expediente. */
export function PairTabs({ pairs, activeId, onSelect }: Props) {
  const { lang, t } = useLang()
  return (
    <div role="tablist" className="grid grid-cols-2 border-t border-l border-ink md:grid-cols-4">
      {PAIR_IDS.map((id, index) => {
        const pair = pairs[id]
        const active = id === activeId
        return (
          <button
            key={id}
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(id)}
            className={`border-r border-b border-ink px-3 py-2.5 text-left text-sm transition-colors ${
              active ? 'bg-ink text-paper' : 'hover:bg-white'
            }`}
          >
            <span className={`block font-mono text-[11px] ${active ? 'text-paper/60' : 'text-muted'}`}>
              {t('pairLabel')} {index + 1}
              {pair && ` · ${pair.complexity === 'simple' ? t('simple') : t('complex')}`}
            </span>
            {pair ? pair.title[lang] : '…'}
          </button>
        )
      })}
    </div>
  )
}

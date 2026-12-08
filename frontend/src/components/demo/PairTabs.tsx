import { PAIR_IDS } from '../../data'
import { useLang } from '../../i18n'
import type { PairData } from '../../types'

interface Props {
  pairs: Record<string, PairData | undefined>
  activeId: string
  onSelect: (id: string) => void
}

export function PairTabs({ pairs, activeId, onSelect }: Props) {
  const { lang, t } = useLang()
  return (
    <div role="tablist" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
      {PAIR_IDS.map((id, index) => {
        const pair = pairs[id]
        const active = id === activeId
        return (
          <button
            key={id}
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(id)}
            className={`rounded border px-3 py-2 text-left text-sm transition ${
              active ? 'border-accent bg-white shadow-sm' : 'border-line hover:bg-white/60'
            }`}
          >
            <span className="block text-xs text-muted">
              {t('pairLabel')} {index + 1}
              {pair && ` · ${pair.complexity === 'simple' ? t('simple') : t('complex')}`}
            </span>
            <span className="font-medium">{pair ? pair.title[lang] : '…'}</span>
          </button>
        )
      })}
    </div>
  )
}

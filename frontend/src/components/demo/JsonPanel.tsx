import type { ReactNode } from 'react'
import { useLang } from '../../i18n'
import type { ContractResult } from '../../types'

// Un string JSON, seguido de ":" si es una clave
const TOKEN = /("(?:[^"\\]|\\.)*")(\s*:)?/g

/** Resaltado sobrio: claves en tinta, valores de texto en rojo corrección. */
function highlight(json: string) {
  const parts: ReactNode[] = []
  let last = 0
  for (const match of json.matchAll(TOKEN)) {
    const [whole, text, colon] = match
    parts.push(json.slice(last, match.index))
    parts.push(<span key={match.index} className={colon ? 'text-ink' : 'text-red'}>{text}</span>)
    if (colon) parts.push(colon)
    last = match.index + whole.length
  }
  parts.push(json.slice(last))
  return parts
}

export function JsonPanel({ result }: { result: ContractResult }) {
  const { t } = useLang()
  return (
    <div className="min-w-0">
      <h3 className="mb-2 font-mono text-[11px] tracking-[0.12em] text-muted">{t('annexA')}</h3>
      <pre
        data-testid="json-panel"
        className="max-h-96 overflow-auto border border-sheet bg-white p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-ink/70"
      >
        {highlight(JSON.stringify(result, null, 2))}
      </pre>
    </div>
  )
}

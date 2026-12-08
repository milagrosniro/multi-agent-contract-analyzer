import type { ReactNode } from 'react'
import { useLang } from '../../i18n'
import type { ContractResult } from '../../types'

// Un string JSON, seguido de ":" si es una clave
const TOKEN = /("(?:[^"\\]|\\.)*")(\s*:)?/g

/** Resaltado simple: claves en azul, valores de texto en ocre. */
function highlight(json: string) {
  const parts: ReactNode[] = []
  let last = 0
  for (const match of json.matchAll(TOKEN)) {
    const [whole, text, colon] = match
    parts.push(json.slice(last, match.index))
    parts.push(<span key={match.index} className={colon ? 'text-accent' : 'text-running'}>{text}</span>)
    if (colon) parts.push(colon)
    last = match.index + whole.length
  }
  parts.push(json.slice(last))
  return parts
}

export function JsonPanel({ result }: { result: ContractResult }) {
  const { t } = useLang()
  return (
    <div>
      <h3 className="mb-2 text-xs tracking-widest text-muted uppercase">{t('jsonTitle')}</h3>
      <pre
        data-testid="json-panel"
        className="max-h-96 overflow-auto rounded border border-line bg-white p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap"
      >
        {highlight(JSON.stringify(result, null, 2))}
      </pre>
    </div>
  )
}

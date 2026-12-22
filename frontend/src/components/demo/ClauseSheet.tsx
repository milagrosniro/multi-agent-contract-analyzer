import { useLang, type StringKey } from '../../i18n'
import type { ClauseRedline } from '../../lib/redline'

/** Una cláusula "corregida": tachado en rojo, agregado en verde. Las palabras salen de las transcripciones. */
export function ClauseSheet({ redline }: { redline: ClauseRedline }) {
  const { t } = useLang()
  return (
    <article
      data-testid="clause-sheet"
      className="border border-sheet bg-white px-6 py-6 break-words shadow-[6px_6px_0_#efece6] sm:px-8"
    >
      <header className="mb-3 flex flex-wrap justify-between gap-2 font-mono text-[11px] tracking-[0.12em] uppercase">
        <span className="text-muted">{redline.heading}</span>
        <span className="text-red">{t(`clause_${redline.status}` as StringKey)}</span>
      </header>
      <p className="font-serif text-[19px] leading-[1.75]">
        {redline.tokens.map((token, i) => {
          const text = i > 0 ? ` ${token.text}` : token.text
          if (token.op === 'del') return <del key={i} className="redline-del">{text}</del>
          if (token.op === 'ins') return <ins key={i} className="redline-ins">{text}</ins>
          return <span key={i}>{text}</span>
        })}
      </p>
    </article>
  )
}

import { useLang } from '../../i18n'
import { formatMs, formatTokens } from '../../lib/format'
import type { Trace } from '../../types'

interface Props {
  trace: Trace
  selected: string | null
  onSelect: (stageName: string) => void
}

/** Anexo B: una regla con una barra por etapa, ubicada según sus tiempos reales. */
export function TraceWaterfall({ trace, selected, onSelect }: Props) {
  const { lang, t } = useLang()
  const total = trace.total_latency_ms || 1

  return (
    <div className="min-w-0">
      <h3 className="mb-2 font-mono text-[11px] tracking-[0.12em] text-muted">{t('annexB')}</h3>
      <div className="border-t border-ink pt-1">
        <ul>
          {trace.spans.map((stage) => {
            const left = (stage.start_ms / total) * 100
            const width = Math.max(((stage.end_ms - stage.start_ms) / total) * 100, 1)
            const active = selected === stage.name
            return (
              <li key={stage.name}>
                <button
                  data-testid="trace-bar"
                  onClick={() => onSelect(stage.name)}
                  aria-pressed={active}
                  className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-2 text-left font-mono text-[11px] hover:bg-white sm:grid-cols-[150px_minmax(0,1fr)_auto]"
                >
                  <span className={`col-start-1 row-start-1 truncate ${active ? 'text-red' : ''}`}>{stage.name}</span>
                  <span className="relative col-span-2 col-start-1 row-start-2 h-2 border-b border-dotted border-muted/50 sm:col-span-1 sm:col-start-2 sm:row-start-1">
                    <span
                      className={`absolute top-0 h-2 ${active ? 'bg-red' : 'bg-ink'}`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                    />
                  </span>
                  <span className="col-start-2 row-start-1 text-right text-muted sm:col-start-3">
                    {formatMs(stage.end_ms - stage.start_ms, lang)} · {formatTokens(stage.tokens.total, lang)} tok
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <div className="mt-1 flex justify-between font-mono text-[10px] text-muted sm:ml-[162px]">
          <span>0</span>
          <span>{formatMs(total / 2, lang)}</span>
          <span>{formatMs(total, lang)}</span>
        </div>
        <p data-testid="trace-totals" className="mt-3 border-t border-rule pt-2 font-mono text-xs">
          contract-analysis · {formatMs(trace.total_latency_ms, lang)} · {formatTokens(trace.total_tokens, lang)} tokens
        </p>
        {trace.public_url && (
          <a
            href={trace.public_url}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block font-mono text-xs underline underline-offset-4 hover:text-red"
          >
            {t('viewOriginalTrace')} ↗
          </a>
        )}
      </div>
    </div>
  )
}

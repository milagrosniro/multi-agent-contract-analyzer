import { useLang } from '../../i18n'
import { formatMs, formatTokens } from '../../lib/format'
import type { Trace } from '../../types'

interface Props {
  trace: Trace
  selected: string | null
  onSelect: (stageName: string) => void
}

/** Cascada de la traza: una barra por etapa, ubicada según sus tiempos reales. */
export function TraceWaterfall({ trace, selected, onSelect }: Props) {
  const { lang, t } = useLang()
  const total = trace.total_latency_ms || 1

  return (
    <div className="rounded border border-line bg-white p-4">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-xs tracking-widest text-muted uppercase">{t('traceTitle')} · contract-analysis</h3>
        <p data-testid="trace-totals" className="text-sm">
          {formatMs(trace.total_latency_ms, lang)} · {formatTokens(trace.total_tokens, lang)} tokens
        </p>
      </div>
      <ul className="space-y-2">
        {trace.spans.map((stage) => {
          const left = (stage.start_ms / total) * 100
          const width = Math.max(((stage.end_ms - stage.start_ms) / total) * 100, 1)
          return (
            <li key={stage.name}>
              <button
                data-testid="trace-bar"
                onClick={() => onSelect(stage.name)}
                aria-pressed={selected === stage.name}
                className={`w-full rounded p-2 text-left hover:bg-paper ${selected === stage.name ? 'bg-paper' : ''}`}
              >
                <div className="flex flex-wrap justify-between gap-x-3 font-mono text-xs">
                  <span>{stage.name}</span>
                  <span className="text-muted">
                    {formatMs(stage.end_ms - stage.start_ms, lang)} · {formatTokens(stage.tokens.total, lang)} tok
                  </span>
                </div>
                <div className="relative mt-1 h-2 rounded bg-line/50">
                  <div
                    className="absolute h-2 rounded bg-accent"
                    style={{ left: `${left}%`, width: `${width}%` }}
                  />
                </div>
              </button>
            </li>
          )
        })}
      </ul>
      {trace.public_url && (
        <a
          href={trace.public_url}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-block text-sm text-accent underline underline-offset-4"
        >
          {t('viewOriginalTrace')} ↗
        </a>
      )}
    </div>
  )
}

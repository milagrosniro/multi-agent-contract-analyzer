import { useLang } from '../../i18n'
import { formatMs, formatTokens, formatValue } from '../../lib/format'
import type { Stage } from '../../types'

export function StageDetail({ stage, onClose }: { stage: Stage; onClose: () => void }) {
  const { lang, t } = useLang()
  return (
    <div data-testid="stage-detail" className="border border-ink bg-white p-4">
      <div className="mb-3 flex items-start justify-between gap-3 font-mono text-xs">
        <h3 className="font-medium">{stage.name}</h3>
        <button onClick={onClose} className="text-muted hover:text-red" aria-label={t('close')}>✕</button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <h4 className="mb-1 font-mono text-[11px] tracking-[0.12em] text-muted">INPUT</h4>
          <pre className="max-h-64 overflow-auto bg-paper p-3 font-mono text-xs whitespace-pre-wrap">
            {formatValue(stage.input)}
          </pre>
        </div>
        <div className="min-w-0">
          <h4 className="mb-1 font-mono text-[11px] tracking-[0.12em] text-muted">OUTPUT</h4>
          <pre data-testid="stage-output" className="max-h-64 overflow-auto bg-paper p-3 font-mono text-xs whitespace-pre-wrap">
            {formatValue(stage.output)}
          </pre>
        </div>
      </div>

      <h4 className="mt-4 mb-1 font-mono text-[11px] tracking-[0.12em] text-muted uppercase">{t('modelCalls')}</h4>
      {stage.children.length === 0 ? (
        <p className="font-mono text-xs text-muted">—</p>
      ) : (
        <ul className="space-y-1 font-mono text-xs">
          {stage.children.map((child, i) => (
            <li key={i}>
              {child.name} · {child.model ?? '—'} · {formatMs(child.end_ms - child.start_ms, lang)} ·{' '}
              {formatTokens(child.tokens.input, lang)} in / {formatTokens(child.tokens.output, lang)} out
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

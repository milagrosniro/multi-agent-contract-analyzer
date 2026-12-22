import { useLang, type StringKey } from '../../i18n'
import { formatMs } from '../../lib/format'
import { stageStatusAt, type StageStatus } from '../../lib/playback'
import type { Stage } from '../../types'

const ICONS: Record<StageStatus, string> = { done: '✓', running: '●', pending: '○' }
const COLORS: Record<StageStatus, string> = { done: 'text-ink', running: 'text-red', pending: 'text-muted/60' }

interface Props {
  spans: Stage[]
  elapsedMs: number | null
  finished: boolean
  onSelect?: (stageName: string) => void
}

/** Las dos etapas de parsing se agrupan en un solo paso, como en el diagrama. */
function groupStatus(statuses: StageStatus[]): StageStatus {
  if (statuses.every((s) => s === 'done')) return 'done'
  if (statuses.some((s) => s !== 'pending')) return 'running'
  return 'pending'
}

/** Registro de etapas al margen: se va completando con los tiempos reales de la traza. */
export function Stepper({ spans, elapsedMs, finished, onSelect }: Props) {
  const { lang, t } = useLang()
  const statuses = elapsedMs === null ? spans.map(() => 'pending' as const) : stageStatusAt(spans, elapsedMs)
  const byName = Object.fromEntries(spans.map((s, i) => [s.name, { stage: s, status: statuses[i] }]))
  const duration = (...names: string[]) => {
    const stages = names.map((n) => byName[n]?.stage).filter(Boolean) as Stage[]
    if (stages.length === 0) return null
    return Math.max(...stages.map((s) => s.end_ms)) - Math.min(...stages.map((s) => s.start_ms))
  }

  const steps: { key: string; label: StringKey; status: StageStatus; stage?: string; ms: number | null }[] = [
    {
      key: 'parsing',
      label: 'logParsing',
      status: groupStatus([byName.parse_original_contract?.status, byName.parse_amendment_contract?.status]),
      stage: 'parse_original_contract',
      ms: duration('parse_original_contract', 'parse_amendment_contract'),
    },
    { key: 'contextualization_agent', label: 'logAgent1', status: byName.contextualization_agent?.status, stage: 'contextualization_agent', ms: duration('contextualization_agent') },
    { key: 'extraction_agent', label: 'logAgent2', status: byName.extraction_agent?.status, stage: 'extraction_agent', ms: duration('extraction_agent') },
    { key: 'result', label: 'logResult', status: finished ? 'done' : 'pending', ms: null },
  ]

  return (
    <ol className="border-t border-rule font-mono text-xs">
      {steps.map((step) => (
        <li key={step.key} data-testid={`step-${step.key}`} data-status={step.status} className="border-b border-rule">
          <button
            onClick={() => step.stage && onSelect?.(step.stage)}
            disabled={!step.stage}
            className={`grid w-full grid-cols-[16px_1fr_auto] gap-1.5 py-1.5 text-left ${COLORS[step.status]} enabled:hover:bg-white`}
          >
            <span className={step.status === 'running' ? 'animate-pulse' : ''} aria-hidden>{ICONS[step.status]}</span>
            <span>{t(step.label)}</span>
            <span className="text-muted">{step.status === 'done' && step.ms !== null ? formatMs(step.ms, lang) : ''}</span>
            <span className="sr-only">({t(`status_${step.status}` as StringKey)})</span>
          </button>
        </li>
      ))}
    </ol>
  )
}

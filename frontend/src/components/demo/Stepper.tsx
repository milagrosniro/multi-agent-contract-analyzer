import { useLang, type StringKey } from '../../i18n'
import { stageStatusAt, type StageStatus } from '../../lib/playback'
import type { Stage } from '../../types'

const ICONS: Record<StageStatus, string> = { done: '✔', running: '●', pending: '○' }
const COLORS: Record<StageStatus, string> = { done: 'text-accent', running: 'text-running', pending: 'text-muted' }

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

export function Stepper({ spans, elapsedMs, finished, onSelect }: Props) {
  const { t } = useLang()
  const statuses = elapsedMs === null ? spans.map(() => 'pending' as const) : stageStatusAt(spans, elapsedMs)
  const byName = Object.fromEntries(spans.map((s, i) => [s.name, statuses[i]]))

  const steps: { key: string; label: StringKey; status: StageStatus; stage?: string }[] = [
    { key: 'parsing', label: 'stepParsing', status: groupStatus([byName.parse_original_contract, byName.parse_amendment_contract]) },
    { key: 'contextualization_agent', label: 'stepAgent1', status: byName.contextualization_agent, stage: 'contextualization_agent' },
    { key: 'extraction_agent', label: 'stepAgent2', status: byName.extraction_agent, stage: 'extraction_agent' },
    { key: 'result', label: 'stepResult', status: finished ? 'done' : 'pending' },
  ]

  return (
    <ol className="space-y-2">
      {steps.map((step) => (
        <li key={step.key} data-testid={`step-${step.key}`} data-status={step.status}>
          <button
            onClick={() => onSelect?.(step.stage ?? 'parse_original_contract')}
            disabled={step.key === 'result'}
            className="flex w-full items-center gap-3 rounded px-2 py-1 text-left hover:bg-white disabled:hover:bg-transparent"
          >
            <span className={`w-4 ${COLORS[step.status]} ${step.status === 'running' ? 'animate-pulse' : ''}`} aria-hidden>
              {ICONS[step.status]}
            </span>
            <span className={step.status === 'pending' ? 'text-muted' : ''}>{t(step.label)}</span>
            <span className="sr-only">({t(`status_${step.status}`)})</span>
          </button>
        </li>
      ))}
    </ol>
  )
}

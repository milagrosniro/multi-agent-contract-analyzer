import { useEffect, useState } from 'react'
import { PAIR_IDS, loadPair } from '../../data'
import { useLang } from '../../i18n'
import { usePlayback } from '../../lib/playback'
import type { PairData } from '../../types'
import { ExpectedVsDetected } from './ExpectedVsDetected'
import { ImagePair } from './ImagePair'
import { JsonPanel } from './JsonPanel'
import { PairTabs } from './PairTabs'
import { StageDetail } from './StageDetail'
import { Stepper } from './Stepper'
import { TraceWaterfall } from './TraceWaterfall'

export function Demo() {
  const { t } = useLang()
  const [activeId, setActiveId] = useState<string>(PAIR_IDS[0])
  const [pairs, setPairs] = useState<Record<string, PairData | undefined>>({})
  const [failed, setFailed] = useState<Record<string, boolean>>({})

  // Se cargan los 4 pares de una vez: las pestañas necesitan sus títulos
  useEffect(() => {
    let cancelled = false
    for (const id of PAIR_IDS) {
      loadPair(id)
        .then((data) => !cancelled && setPairs((prev) => ({ ...prev, [id]: data })))
        .catch(() => !cancelled && setFailed((prev) => ({ ...prev, [id]: true })))
    }
    return () => {
      cancelled = true
    }
  }, [])

  const pair = pairs[activeId]
  const { elapsedMs, finished, playing, play } = usePlayback(pair?.trace.total_latency_ms ?? 0, activeId)
  const [selectedStage, setSelectedStage] = useState<string | null>(null)
  const stage = pair?.trace.spans.find((s) => s.name === selectedStage)

  useEffect(() => setSelectedStage(null), [activeId])

  return (
    <section id="demo" className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="font-serif text-3xl">{t('demoTitle')}</h2>
      <p className="mt-2 max-w-2xl text-ink/80">{t('demoLead')}</p>

      <div className="mt-6">
        <PairTabs pairs={pairs} activeId={activeId} onSelect={setActiveId} />
      </div>

      {failed[activeId] && <p className="mt-6 rounded border border-line bg-white p-4">{t('pairLoadError')}</p>}
      {!failed[activeId] && !pair && <p className="mt-6 text-muted">{t('loading')}</p>}

      {pair && (
        <div className="mt-6 space-y-8">
          <ImagePair pair={pair} />
          <div className="rounded border border-line bg-white p-5">
            <button
              onClick={play}
              className="rounded bg-accent px-4 py-2 font-medium text-white hover:bg-accent/90"
            >
              ▶ {playing ? t('restart') : t('analyze')}
            </button>
            <div className="mt-4">
              <Stepper
                spans={pair.trace.spans}
                elapsedMs={elapsedMs}
                finished={finished}
                onSelect={setSelectedStage}
              />
            </div>
          </div>

          {stage && <StageDetail stage={stage} onClose={() => setSelectedStage(null)} />}

          {finished && (
            <>
              <div className="grid gap-6 lg:grid-cols-2">
                <JsonPanel result={pair.result} />
                <TraceWaterfall trace={pair.trace} selected={selectedStage} onSelect={setSelectedStage} />
              </div>
              <ExpectedVsDetected pair={pair} />
            </>
          )}
        </div>
      )}
    </section>
  )
}

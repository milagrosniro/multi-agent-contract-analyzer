import { useEffect, useMemo, useState } from 'react'
import { PAIR_IDS } from '../../data'
import { useLang } from '../../i18n'
import { usePlayback } from '../../lib/playback'
import { buildClauseRedlines } from '../../lib/redline'
import type { PairData } from '../../types'
import { MarginNote, Section } from '../Section'
import { ClauseSheet } from './ClauseSheet'
import { ExpectedVsDetected } from './ExpectedVsDetected'
import { ImagePair } from './ImagePair'
import { JsonPanel } from './JsonPanel'
import { PairTabs } from './PairTabs'
import { StageDetail } from './StageDetail'
import { Stepper } from './Stepper'
import { TraceWaterfall } from './TraceWaterfall'

interface Props {
  pairs: Record<string, PairData | undefined>
  failed: Record<string, boolean>
}

const transcription = (pair: PairData, stageName: string) => {
  const output = pair.trace.spans.find((s) => s.name === stageName)?.output
  return typeof output === 'string' ? output : ''
}

export function Demo({ pairs, failed }: Props) {
  const { t } = useLang()
  const [activeId, setActiveId] = useState<string>(PAIR_IDS[0])
  const pair = pairs[activeId]
  const { elapsedMs, finished, play } = usePlayback(pair?.trace.total_latency_ms ?? 0, activeId)
  const [selectedStage, setSelectedStage] = useState<string | null>(null)
  const stage = pair?.trace.spans.find((s) => s.name === selectedStage)

  useEffect(() => setSelectedStage(null), [activeId])

  // Redline solo de las cláusulas que marcó el Agente 2, con las transcripciones reales
  const redlines = useMemo(
    () =>
      pair
        ? buildClauseRedlines(
            pair.result.sections_changed,
            transcription(pair, 'parse_original_contract'),
            transcription(pair, 'parse_amendment_contract'),
          )
        : [],
    [pair],
  )

  const margin = (
    <div className="space-y-6 md:sticky md:top-16">
      {pair && (
        <Stepper spans={pair.trace.spans} elapsedMs={elapsedMs} finished={finished} onSelect={setSelectedStage} />
      )}
      <MarginNote title={t('howToRead')}>{t('howToReadBody')}</MarginNote>
    </div>
  )

  return (
    <Section number="02" name={t('secDemo')} margin={margin}>
      <div id="demo" className="space-y-6">
        <h2 className="font-serif text-4xl leading-none tracking-tight">{t('demoHeading')}</h2>
        <PairTabs pairs={pairs} activeId={activeId} onSelect={setActiveId} />

        {failed[activeId] && <p className="border border-red p-4 text-sm">{t('pairLoadError')}</p>}
        {!failed[activeId] && !pair && <p className="font-mono text-xs text-muted">{t('loading')}</p>}

        {pair && (
          <>
            <ImagePair pair={pair} />
            <button
              onClick={play}
              className="bg-ink px-4 py-2.5 font-mono text-sm text-paper transition-colors hover:bg-red"
            >
              ▶ {t('analyzePair')}
            </button>

            {finished && (
              <div className="space-y-8 pt-2">
                {redlines.map((redline) => <ClauseSheet key={redline.section} redline={redline} />)}
                <ExpectedVsDetected pair={pair} />
                <div className="grid gap-8 lg:grid-cols-2">
                  <JsonPanel result={pair.result} />
                  <TraceWaterfall trace={pair.trace} selected={selectedStage} onSelect={setSelectedStage} />
                </div>
              </div>
            )}

            {stage && <StageDetail stage={stage} onClose={() => setSelectedStage(null)} />}
          </>
        )}
      </div>
    </Section>
  )
}

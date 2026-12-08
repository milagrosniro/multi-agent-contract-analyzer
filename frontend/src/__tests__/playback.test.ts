import { describe, expect, it } from 'vitest'
import { stageStatusAt } from '../lib/playback'
import type { Stage } from '../types'

function stage(start_ms: number, end_ms: number): Stage {
  return {
    name: 's', type: 'SPAN', start_ms, end_ms, input: null, output: null, model: null,
    tokens: { input: 0, output: 0, total: 0 }, children: [],
  }
}

const SPANS = [stage(0, 3900), stage(0, 3700), stage(3900, 5500), stage(5500, 8000)]

describe('stageStatusAt', () => {
  it('marks stages running at the start', () => {
    expect(stageStatusAt(SPANS, 0)).toEqual(['running', 'running', 'pending', 'pending'])
  })

  it('marks finished and running stages mid-way', () => {
    expect(stageStatusAt(SPANS, 4000)).toEqual(['done', 'done', 'running', 'pending'])
  })

  it('marks everything done at the end', () => {
    expect(stageStatusAt(SPANS, 8000)).toEqual(['done', 'done', 'done', 'done'])
  })
})

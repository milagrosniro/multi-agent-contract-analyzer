import { useCallback, useEffect, useState } from 'react'
import type { Stage } from '../types'

export type StageStatus = 'done' | 'running' | 'pending'

/** 1 = la animación respeta los tiempos reales de la traza. */
export const PLAYBACK_SPEED = 1
const TICK_MS = 50

/** Estado de cada etapa en el instante elapsedMs de la corrida grabada. */
export function stageStatusAt(spans: Stage[], elapsedMs: number): StageStatus[] {
  return spans.map((s) => {
    if (s.end_ms <= elapsedMs) return 'done'
    if (s.start_ms <= elapsedMs) return 'running'
    return 'pending'
  })
}

/**
 * Reloj de la reproducción. elapsedMs es null hasta que se aprieta play.
 * Cambiar resetKey (por ejemplo, el par activo) vuelve todo a cero.
 */
export function usePlayback(totalMs: number, resetKey: string) {
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [elapsedMs, setElapsedMs] = useState<number | null>(null)

  useEffect(() => {
    setStartedAt(null)
    setElapsedMs(null)
  }, [resetKey])

  useEffect(() => {
    if (startedAt === null) return
    const id = setInterval(() => {
      const elapsed = Math.min((Date.now() - startedAt) * PLAYBACK_SPEED, totalMs)
      setElapsedMs(elapsed)
      if (elapsed >= totalMs) clearInterval(id)
    }, TICK_MS)
    return () => clearInterval(id)
  }, [startedAt, totalMs])

  const play = useCallback(() => {
    setElapsedMs(0)
    setStartedAt(Date.now())
  }, [])

  const finished = elapsedMs !== null && elapsedMs >= totalMs
  return { elapsedMs, finished, playing: elapsedMs !== null && !finished, play }
}

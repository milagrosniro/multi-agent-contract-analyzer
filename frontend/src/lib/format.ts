import type { Lang, PairData } from '../types'

/** Latencia promedio de las corridas cargadas, en segundos enteros. null si todavía no hay datos. */
export function averageLatencySeconds(pairs: PairData[]): number | null {
  if (pairs.length === 0) return null
  const totalMs = pairs.reduce((sum, pair) => sum + pair.trace.total_latency_ms, 0)
  return Math.round(totalMs / pairs.length / 1000)
}

/** Separador de miles fijo por idioma (Intl en español no agrupa números de 4 cifras). */
export function formatTokens(n: number | null | undefined, lang: Lang): string {
  if (typeof n !== 'number' || !Number.isFinite(n)) return '—'
  const separator = lang === 'es' ? '.' : ','
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, separator)
}

/** 3900 -> "3,9 s" (es) / "3.9 s" (en). */
export function formatMs(ms: number | null | undefined, lang: Lang): string {
  if (typeof ms !== 'number' || !Number.isFinite(ms)) return '—'
  const seconds = (ms / 1000).toFixed(1)
  return `${lang === 'es' ? seconds.replace('.', ',') : seconds} s`
}

/** Texto legible para un input/output de Langfuse (string o JSON). */
export function formatValue(value: unknown): string {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'string') return value
  return JSON.stringify(value, null, 2)
}

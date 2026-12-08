import type { Lang } from '../types'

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

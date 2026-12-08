import type { PairData } from './types'

export const PAIR_IDS = ['pair-1', 'pair-2', 'pair-3', 'pair-4'] as const

export const LINKEDIN_URL = 'https://www.linkedin.com/in/mar%C3%ADa-milagros-niro-dev/'
export const GITHUB_URL = 'https://github.com/milagrosniro/multi-agent-contract-analyzer'

/** Lee el JSON exportado de un par. Lanza Error si el archivo no existe. */
export async function loadPair(id: string): Promise<PairData> {
  const res = await fetch(`/data/${id}.json`)
  if (!res.ok) throw new Error(`No se pudo cargar ${id} (HTTP ${res.status})`)
  return res.json()
}

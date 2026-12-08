// Forma de frontend/public/data/pair-{n}.json (la genera scripts/export_demo_data.py)

export type Lang = 'es' | 'en'

export interface Tokens {
  input: number
  output: number
  total: number
}

/** Llamada al modelo dentro de una etapa (visión o LangChain). */
export interface Child {
  name: string
  model: string | null
  tokens: Tokens
  start_ms: number
  end_ms: number
}

/** Una de las 4 etapas del pipeline, con tiempos relativos al inicio de la traza. */
export interface Stage {
  name: string
  type: string
  start_ms: number
  end_ms: number
  input: unknown
  output: unknown
  model: string | null
  tokens: Tokens
  children: Child[]
}

export interface Trace {
  trace_id: string
  public_url: string | null
  total_latency_ms: number
  total_tokens: number
  spans: Stage[]
}

export interface ContractResult {
  sections_changed: string[]
  topics_touched: string[]
  summary_of_the_change: string
}

export interface PairData {
  id: string
  title: Record<Lang, string>
  complexity: 'simple' | 'complex'
  images: { original: string; amendment: string }
  result: ContractResult
  expected_changes: Record<Lang, string[]>
  trace: Trace
  generated_at: string
}

// Redline de cláusulas: compara las dos transcripciones reales, solo donde el Agente 2 marcó cambios

export type DiffOp = 'same' | 'del' | 'ins'

export interface DiffToken {
  text: string
  op: DiffOp
}

export type ClauseStatus = 'modified' | 'added' | 'removed' | 'unchanged'

export interface ClauseRedline {
  section: string
  heading: string
  status: ClauseStatus
  tokens: DiffToken[]
}

interface Clause {
  heading: string
  body: string
}

// "3. Honorarios" al inicio de la línea (después de quitar #, * y espacios)
const HEADING = /^(\d+)\.\s+\S/

/** Quita los marcadores de Markdown que GPT-4o a veces agrega, sin tocar las palabras. */
function stripMarkers(line: string): string {
  return line.replace(/^[\s#*]+/, '').replace(/[\s*#]+$/, '').replaceAll('**', '')
}

/** Parte una transcripción en cláusulas numeradas. Clave: el número ("3"). */
export function splitClauses(text: string): Map<string, Clause> {
  const clauses = new Map<string, Clause>()
  let current: { number: string; heading: string; lines: string[] } | null = null

  const close = () => {
    if (current) clauses.set(current.number, { heading: current.heading, body: current.lines.join('\n').trim() })
  }

  for (const raw of text.split('\n')) {
    const line = stripMarkers(raw)
    const match = line.match(HEADING)
    if (match) {
      close()
      current = { number: match[1], heading: line, lines: [] }
    } else if (current) {
      current.lines.push(line)
    }
  }
  close()
  return clauses
}

/** Diff por palabras con LCS. Las palabras seguidas con la misma operación se agrupan. */
export function wordDiff(a: string, b: string): DiffToken[] {
  const x = a.split(/\s+/).filter(Boolean)
  const y = b.split(/\s+/).filter(Boolean)

  // lcs[i][j] = largo de la subsecuencia común más larga entre x[i..] e y[j..]
  const lcs = Array.from({ length: x.length + 1 }, () => new Array<number>(y.length + 1).fill(0))
  for (let i = x.length - 1; i >= 0; i--) {
    for (let j = y.length - 1; j >= 0; j--) {
      lcs[i][j] = x[i] === y[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])
    }
  }

  const tokens: DiffToken[] = []
  const push = (text: string, op: DiffOp) => {
    const last = tokens[tokens.length - 1]
    if (last && last.op === op) last.text += ` ${text}`
    else tokens.push({ text, op })
  }

  let i = 0
  let j = 0
  while (i < x.length && j < y.length) {
    if (x[i] === y[j]) {
      push(x[i], 'same')
      i++
      j++
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      push(x[i++], 'del')
    } else {
      push(y[j++], 'ins')
    }
  }
  while (i < x.length) push(x[i++], 'del')
  while (j < y.length) push(y[j++], 'ins')
  return tokens
}

/** Arma el redline de cada sección marcada que se pueda ubicar en las transcripciones. */
export function buildClauseRedlines(sections: string[], original: string, amendment: string): ClauseRedline[] {
  const before = splitClauses(original)
  const after = splitClauses(amendment)
  const redlines: ClauseRedline[] = []

  for (const section of sections) {
    const number = section.match(/^\d+/)?.[0]
    if (!number) continue
    const a = before.get(number)
    const b = after.get(number)

    if (a && b) {
      const tokens = wordDiff(a.body, b.body)
      const changed = tokens.some((t) => t.op !== 'same')
      redlines.push({ section, heading: b.heading, status: changed ? 'modified' : 'unchanged', tokens })
    } else if (b) {
      redlines.push({ section, heading: b.heading, status: 'added', tokens: wordDiff('', b.body) })
    } else if (a) {
      redlines.push({ section, heading: a.heading, status: 'removed', tokens: wordDiff(a.body, '') })
    }
  }
  return redlines
}

import { describe, expect, it } from 'vitest'
import { buildClauseRedlines, splitClauses, wordDiff } from '../lib/redline'
import pair1 from '../../public/data/pair-1.json'

// Transcripciones reales de GPT-4o Vision (corrida exportada del par 1)
const ORIGINAL = pair1.trace.spans[0].output as string
const AMENDMENT = pair1.trace.spans[1].output as string

describe('splitClauses', () => {
  it('splits clauses by numbered headings', () => {
    const clauses = splitClauses(ORIGINAL)
    expect(clauses.get('2')).toEqual({
      heading: '2. Plazo',
      body: 'El presente contrato tendrá una duración de 12 meses a partir de la fecha de firma.',
    })
    expect([...clauses.keys()]).toEqual(['1', '2', '3', '4', '5', '6'])
  })

  it('ignores markdown markers in headings', () => {
    const clauses = splitClauses('**3. Honorarios**\nUSD 2.500\n### 4. Plazo\n12 meses')
    expect(clauses.get('3')).toEqual({ heading: '3. Honorarios', body: 'USD 2.500' })
    expect(clauses.get('4')?.heading).toBe('4. Plazo')
  })

  it('does not treat numbers inside a body as headings', () => {
    const clauses = splitClauses('5. Terminación\nCon preaviso de\n30 días de anticipación.')
    expect([...clauses.keys()]).toEqual(['5'])
    expect(clauses.get('5')?.body).toBe('Con preaviso de\n30 días de anticipación.')
  })
})

describe('wordDiff', () => {
  it('diffs words and merges runs', () => {
    expect(wordDiff('pagar USD 12.000 anuales', 'pagar USD 15.000 anuales')).toEqual([
      { text: 'pagar USD', op: 'same' },
      { text: '12.000', op: 'del' },
      { text: '15.000', op: 'ins' },
      { text: 'anuales', op: 'same' },
    ])
  })
})

describe('buildClauseRedlines', () => {
  it('builds redlines for modified and added clauses', () => {
    const [plazo, datos] = buildClauseRedlines(['2. Plazo', '7. Protección de Datos'], ORIGINAL, AMENDMENT)
    expect(plazo.status).toBe('modified')
    expect(plazo.heading).toBe('2. Plazo')
    expect(plazo.tokens).toContainEqual({ text: '12', op: 'del' })
    expect(plazo.tokens).toContainEqual({ text: '24', op: 'ins' })
    expect(datos.status).toBe('added')
    expect(datos.tokens.every((t) => t.op === 'ins')).toBe(true)
  })

  it('marks removed and unchanged clauses', () => {
    const [removed, unchanged] = buildClauseRedlines(
      ['6. Confidencialidad', '1. Objeto'],
      '1. Objeto\nTexto igual.\n6. Confidencialidad\nSe elimina.',
      '1. Objeto\nTexto igual.',
    )
    expect(removed.status).toBe('removed')
    expect(removed.tokens.every((t) => t.op === 'del')).toBe(true)
    expect(unchanged.status).toBe('unchanged')
    expect(unchanged.tokens).toEqual([{ text: 'Texto igual.', op: 'same' }])
  })

  it('skips sections without number or not found', () => {
    expect(buildClauseRedlines(['Preámbulo', '9. Inexistente'], ORIGINAL, AMENDMENT)).toEqual([])
  })
})

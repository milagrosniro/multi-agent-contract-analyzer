import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import App from '../App'
import { setBrowserLanguage, stubFetch } from './helpers'

// El fixture del par 4 lleva las transcripciones reales; el Agente 2 marcó "3. Honorarios"
async function renderAndPlay(ms: number) {
  setBrowserLanguage('es-AR')
  stubFetch()
  render(<App />)
  await act(async () => {
    await vi.runAllTimersAsync()
  })
  fireEvent.click(screen.getByRole('button', { name: /Analizar/ }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

describe('Clause redline', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('shows the redlined clause flagged by agent 2', async () => {
    await renderAndPlay(8100)
    const sheet = screen.getByTestId('clause-sheet')
    expect(sheet).toHaveTextContent('3. Honorarios')
    expect(sheet).toHaveTextContent('MODIFICADA')
    expect(sheet.querySelector('del')).toHaveTextContent('2.500')
    expect(sheet.querySelector('ins')).toHaveTextContent('2.800')
  })

  it('does not show clauses before playback ends', async () => {
    await renderAndPlay(5000)
    expect(screen.queryByTestId('clause-sheet')).not.toBeInTheDocument()
  })

  it('labels follow the language, clause text does not', async () => {
    await renderAndPlay(8100)
    fireEvent.click(screen.getByRole('button', { name: 'EN' }))
    const sheet = screen.getByTestId('clause-sheet')
    expect(sheet).toHaveTextContent('MODIFIED')
    expect(sheet.querySelector('del')).toHaveTextContent('2.500')
  })

  it('clause sheet wraps long text', async () => {
    await renderAndPlay(8100)
    expect(screen.getByTestId('clause-sheet')).toHaveClass('break-words')
  })
})

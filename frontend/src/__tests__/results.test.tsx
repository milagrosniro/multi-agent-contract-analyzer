import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import App from '../App'
import fixture from '../fixtures/pair-4.json'
import { formatMs, formatTokens } from '../lib/format'
import { setBrowserLanguage, stubFetch } from './helpers'

async function renderFinished() {
  setBrowserLanguage('es-AR')
  render(<App />)
  await act(async () => {
    await vi.runAllTimersAsync()
  })
  fireEvent.click(screen.getByRole('button', { name: /Analizar/ }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(8100)
  })
}

describe('format', () => {
  it('formats tokens per language and missing values as a dash', () => {
    expect(formatTokens(undefined, 'es')).toBe('—')
    expect(formatTokens(null, 'en')).toBe('—')
    expect(formatTokens(Number.NaN, 'es')).toBe('—')
    expect(formatTokens(4916, 'es')).toBe('4.916')
    expect(formatTokens(4916, 'en')).toBe('4,916')
  })

  it('formats milliseconds as seconds per language', () => {
    expect(formatMs(3900, 'es')).toBe('3,9 s')
    expect(formatMs(3900, 'en')).toBe('3.9 s')
  })
})

describe('Results after playback', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('shows the JSON and the expected changes', async () => {
    stubFetch()
    await renderFinished()
    expect(screen.getByTestId('json-panel')).toHaveTextContent('"3. Honorarios"')
    const expected = screen.getByTestId('expected-changes')
    for (const item of fixture.expected_changes.es) {
      expect(within(expected).getByText(item)).toBeInTheDocument()
    }
  })

  it('draws the trace waterfall with totals and no broken values', async () => {
    stubFetch()
    await renderFinished()
    expect(screen.getAllByTestId('trace-bar')).toHaveLength(4)
    expect(screen.getByTestId('trace-totals')).toHaveTextContent('4.916')
    expect(document.body.textContent).not.toMatch(/NaN|undefined/)
  })

  it('links to the original trace only when it is public', async () => {
    stubFetch()
    await renderFinished()
    expect(screen.getByRole('link', { name: /Ver traza original/ })).toHaveAttribute('href', fixture.trace.public_url)
  })

  it('hides the trace link when there is no public url', async () => {
    stubFetch([], (d) => ({ ...d, trace: { ...d.trace, public_url: null } }))
    await renderFinished()
    expect(screen.queryByRole('link', { name: /Ver traza original/ })).not.toBeInTheDocument()
  })

  it('opens stage detail with scrollable output', async () => {
    stubFetch()
    await renderFinished()
    fireEvent.click(screen.getAllByTestId('trace-bar')[3])
    const detail = screen.getByTestId('stage-detail')
    expect(detail).toHaveTextContent('extraction_agent')
    expect(detail).toHaveTextContent('ChatOpenAI')
    const output = within(detail).getByTestId('stage-output')
    expect(output).toHaveTextContent('3. Honorarios')
    expect(output).toHaveClass('overflow-auto')
  })
})

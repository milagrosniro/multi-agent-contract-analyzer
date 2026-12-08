import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import App from '../App'
import { setBrowserLanguage, stubFetch } from './helpers'

// Fixture (par 4): parse original 0–2400, parse enmienda 2400–4700, agente 1 4700–6100, agente 2 6100–8000
const status = (step: string) => screen.getByTestId(`step-${step}`).getAttribute('data-status')

async function renderLoaded() {
  setBrowserLanguage('es-AR')
  stubFetch()
  render(<App />)
  await act(async () => {
    await vi.runAllTimersAsync()
  })
  return screen.getByRole('button', { name: /Analizar/ })
}

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

describe('Demo playback', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('shows agent 1 running at its real time', async () => {
    fireEvent.click(await renderLoaded())
    await advance(5000)
    expect(status('parsing')).toBe('done')
    expect(status('contextualization_agent')).toBe('running')
    expect(status('extraction_agent')).toBe('pending')
  })

  it('finishes with every step done', async () => {
    fireEvent.click(await renderLoaded())
    await advance(8100)
    for (const step of ['parsing', 'contextualization_agent', 'extraction_agent', 'result']) {
      expect(status(step)).toBe('done')
    }
  })

  it('resets when switching pair', async () => {
    fireEvent.click(await renderLoaded())
    await advance(5000)
    fireEvent.click(screen.getByRole('tab', { name: /Par 4/ }))
    await advance(10)
    for (const step of ['parsing', 'contextualization_agent', 'extraction_agent', 'result']) {
      expect(status(step)).toBe('pending')
    }
  })

  it('restarts cleanly when pressing play twice', async () => {
    const play = await renderLoaded()
    fireEvent.click(play)
    await advance(6500)
    fireEvent.click(play)
    await advance(5000)
    expect(status('contextualization_agent')).toBe('running')
    expect(status('extraction_agent')).toBe('pending')
  })
})

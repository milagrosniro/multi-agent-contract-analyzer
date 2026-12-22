import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'
import fixture from '../fixtures/pair-4.json'
import { averageLatencySeconds } from '../lib/format'
import type { PairData } from '../types'
import { setBrowserLanguage, stubFetch } from './helpers'

const LINKEDIN = 'https://www.linkedin.com/in/mar%C3%ADa-milagros-niro-dev/'
const GITHUB = 'https://github.com/milagrosniro/multi-agent-contract-analyzer'

describe('App', () => {
  it('toggles language', async () => {
    setBrowserLanguage('es-AR')
    stubFetch()
    render(<App />)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent('Revisar una enmienda')
    await userEvent.click(screen.getByRole('button', { name: 'EN' }))
    expect(heading).toHaveTextContent('Reviewing an amendment')
  })

  it('starts in English for non-Spanish browsers', () => {
    setBrowserLanguage('en-US')
    stubFetch()
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Reviewing an amendment')
  })

  it('title uses the real average latency', async () => {
    setBrowserLanguage('es-AR')
    stubFetch()
    render(<App />)
    expect(await screen.findByText(/~8 segundos/)).toBeInTheDocument()
  })

  it('title has no number while loading', () => {
    setBrowserLanguage('es-AR')
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    render(<App />)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent('lleva segundos')
    expect(heading.textContent).not.toMatch(/NaN|undefined/)
  })

  it('nav links and signature', () => {
    stubFetch()
    render(<App />)
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(hrefs).toContain(LINKEDIN)
    expect(hrefs).toContain(GITHUB)
    expect(screen.getByRole('contentinfo')).toHaveTextContent('María Milagros Niro')
  })

  it('numbers sections with ordinals, not section signs', () => {
    setBrowserLanguage('es-AR')
    stubFetch()
    render(<App />)
    expect(screen.getByText('PRIMERA')).toBeInTheDocument()
    expect(document.body.textContent).not.toContain('§')
  })

  it('missing pair shows error', async () => {
    setBrowserLanguage('es-AR')
    stubFetch(['pair-1'])
    render(<App />)
    expect(await screen.findByText(/No se pudo cargar este ejemplo/)).toBeInTheDocument()
  })
})

describe('averageLatencySeconds', () => {
  const withLatency = (ms: number) => ({ ...fixture, trace: { ...fixture.trace, total_latency_ms: ms } }) as PairData

  it('is null without pairs', () => {
    expect(averageLatencySeconds([])).toBeNull()
  })

  it('rounds the average to whole seconds', () => {
    expect(averageLatencySeconds([withLatency(7100), withLatency(11800)])).toBe(9)
  })
})

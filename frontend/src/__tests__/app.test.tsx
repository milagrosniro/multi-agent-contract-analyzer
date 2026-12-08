import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'
import { setBrowserLanguage, stubFetch } from './helpers'

const LINKEDIN = 'https://www.linkedin.com/in/mar%C3%ADa-milagros-niro-dev/'
const GITHUB = 'https://github.com/milagrosniro/multi-agent-contract-analyzer'

describe('App', () => {
  it('toggles language', async () => {
    setBrowserLanguage('es-AR')
    stubFetch()
    render(<App />)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent('Comparar un contrato con su enmienda')
    await userEvent.click(screen.getByRole('button', { name: 'EN' }))
    expect(heading).toHaveTextContent('Compare a contract with its amendment')
  })

  it('starts in English for non-Spanish browsers', () => {
    setBrowserLanguage('en-US')
    stubFetch()
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Compare a contract')
  })

  it('nav links', () => {
    stubFetch()
    render(<App />)
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(hrefs).toContain(LINKEDIN)
    expect(hrefs).toContain(GITHUB)
    expect(screen.getByRole('contentinfo')).toHaveTextContent('María Milagros Niro')
  })

  it('missing pair shows error', async () => {
    setBrowserLanguage('es-AR')
    stubFetch(['pair-1'])
    render(<App />)
    expect(await screen.findByText(/No se pudo cargar este ejemplo/)).toBeInTheDocument()
  })
})

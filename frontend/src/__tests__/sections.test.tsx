import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import App from '../App'
import { setBrowserLanguage, stubFetch } from './helpers'

describe('Static sections', () => {
  it('lists the architecture as numbered clauses in the active language', () => {
    setBrowserLanguage('es-AR')
    stubFetch()
    render(<App />)
    const diagram = screen.getByTestId('architecture')
    expect(within(diagram).getByText('3.3')).toBeInTheDocument()
    expect(within(diagram).getByText('Agente 1 · Analista Senior')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'EN' }))
    expect(within(diagram).getByText('Agent 1 · Senior Analyst')).toBeInTheDocument()
  })

  it('writes the 10 technical decisions as whereas clauses', () => {
    setBrowserLanguage('es-AR')
    stubFetch()
    render(<App />)
    const items = within(screen.getByTestId('decisions')).getAllByRole('listitem')
    expect(items).toHaveLength(10)
    expect(items[0].textContent).toMatch(/^Considerando que/)
    fireEvent.click(screen.getByRole('button', { name: 'EN' }))
    expect(within(screen.getByTestId('decisions')).getAllByRole('listitem')[0].textContent).toMatch(/^Whereas/)
  })

  it('lists the known limitations from the real runs in both languages', () => {
    setBrowserLanguage('es-AR')
    stubFetch()
    render(<App />)
    const list = screen.getByTestId('limitations')
    expect(within(list).getAllByRole('listitem')).toHaveLength(5)
    expect(list.textContent).not.toMatch(/TODO/)
    expect(list.textContent).toMatch(/intransferible/)
    expect(within(list).getByText('5.1')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'EN' }))
    expect(screen.getByTestId('limitations').textContent).toMatch(/non-transferable/)
  })
})

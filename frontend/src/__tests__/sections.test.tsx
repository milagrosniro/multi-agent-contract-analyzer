import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import App from '../App'
import { setBrowserLanguage, stubFetch } from './helpers'

describe('Static sections', () => {
  it('draws the architecture with both agents in the active language', () => {
    setBrowserLanguage('es-AR')
    stubFetch()
    render(<App />)
    const diagram = screen.getByTestId('architecture')
    expect(within(diagram).getAllByRole("button", { name: /Agente 1/ })).toHaveLength(1)
    expect(within(diagram).getAllByRole("button", { name: /Agente 2/ })).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: 'EN' }))
    expect(within(diagram).getAllByRole("button", { name: /Agent 1/ })).toHaveLength(1)
    expect(within(diagram).getAllByRole("button", { name: /Agent 2/ })).toHaveLength(1)
  })

  it('lists the 10 technical decisions from the README', () => {
    stubFetch()
    render(<App />)
    expect(within(screen.getByTestId('decisions')).getAllByRole('listitem')).toHaveLength(10)
  })

  it('has a limitations section', () => {
    stubFetch()
    render(<App />)
    expect(screen.getByTestId('limitations')).toBeInTheDocument()
  })
})

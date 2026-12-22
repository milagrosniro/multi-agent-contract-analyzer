import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import App from '../App'
import { usePlayback } from '../lib/playback'
import { setBrowserLanguage, stubFetch } from './helpers'

describe('Image zoom', () => {
  it('closes with Escape or the close button and returns focus', async () => {
    setBrowserLanguage('es-AR')
    stubFetch()
    render(<App />)
    const trigger = (await screen.findAllByRole('button', { name: /Ampliar/ }))[0]
    trigger.focus()
    fireEvent.click(trigger)
    const close = screen.getByRole('button', { name: /Cerrar/ })
    expect(document.activeElement).toBe(close)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(trigger)

    fireEvent.click(trigger)
    fireEvent.click(screen.getByRole('button', { name: /Cerrar/ }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('usePlayback across pairs', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('never reports finished for a new pair on the first render after switching', async () => {
    const seen: boolean[] = []
    const { result, rerender } = renderHook(
      ({ total, key }) => {
        const p = usePlayback(total, key)
        seen.push(p.finished)
        return p
      },
      { initialProps: { total: 8000, key: 'pair-1' } },
    )
    act(() => result.current.play())
    await act(async () => {
      await vi.advanceTimersByTimeAsync(8100)
    })
    expect(result.current.finished).toBe(true)
    seen.length = 0
    rerender({ total: 5000, key: 'pair-2' })
    expect(seen).not.toContain(true)
  })
})

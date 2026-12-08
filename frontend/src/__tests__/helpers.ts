import { vi } from 'vitest'
import fixture from '../fixtures/pair-4.json'

/** Simula fetch: sirve el fixture para cualquier par salvo los que se pidan como 404. */
export function stubFetch(missing: string[] = []) {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    const id = url.match(/(pair-\d)\.json/)?.[1] ?? ''
    if (missing.includes(id)) return { ok: false, status: 404, json: async () => ({}) }
    return { ok: true, status: 200, json: async () => ({ ...fixture, id }) }
  }))
}

export function setBrowserLanguage(lang: string) {
  Object.defineProperty(navigator, 'language', { value: lang, configurable: true })
}

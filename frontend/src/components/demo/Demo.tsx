import { useEffect, useState } from 'react'
import { PAIR_IDS, loadPair } from '../../data'
import { useLang } from '../../i18n'
import type { PairData } from '../../types'

export function Demo() {
  const { t } = useLang()
  const [activeId] = useState<string>(PAIR_IDS[0])
  const [pair, setPair] = useState<PairData | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false
    setPair(null)
    setError(false)
    loadPair(activeId)
      .then((data) => !cancelled && setPair(data))
      .catch(() => !cancelled && setError(true))
    return () => {
      cancelled = true
    }
  }, [activeId])

  return (
    <section id="demo" className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="font-serif text-3xl">{t('demoTitle')}</h2>
      {error && <p className="mt-6 rounded border border-line bg-white p-4">{t('pairLoadError')}</p>}
      {!error && !pair && <p className="mt-6 text-muted">{t('loading')}</p>}
    </section>
  )
}

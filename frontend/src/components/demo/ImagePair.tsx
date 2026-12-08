import { useState } from 'react'
import { useLang } from '../../i18n'
import type { PairData } from '../../types'

export function ImagePair({ pair }: { pair: PairData }) {
  const { t } = useLang()
  const [zoomed, setZoomed] = useState<string | null>(null)
  const images = [
    { src: pair.images.original, label: t('original') },
    { src: pair.images.amendment, label: t('amendment') },
  ]

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {images.map(({ src, label }) => (
          <figure key={src}>
            <figcaption className="mb-2 text-xs tracking-widest text-muted uppercase">{label}</figcaption>
            <button
              onClick={() => setZoomed(src)}
              className="block h-72 w-full overflow-hidden rounded border border-line bg-white"
              aria-label={`${t('enlarge')}: ${label}`}
            >
              <img src={src} alt={label} className="w-full object-cover object-top" />
            </button>
          </figure>
        ))}
      </div>
      {zoomed && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomed(null)}
          className="fixed inset-0 z-20 flex cursor-zoom-out items-start justify-center overflow-auto bg-ink/70 p-4"
        >
          <img src={zoomed} alt="" className="max-w-3xl rounded bg-white" />
        </div>
      )}
    </>
  )
}

import { useState } from 'react'
import { useLang } from '../../i18n'
import type { PairData } from '../../types'

const fileName = (src: string) => src.split('/').pop() ?? src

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
          <figure key={src} className="min-w-0">
            <figcaption className="mb-1.5 truncate font-mono text-[11px] tracking-[0.08em] text-muted uppercase">
              {label} · <span className="normal-case">{fileName(src)}</span>
            </figcaption>
            <button
              onClick={() => setZoomed(src)}
              className="block h-56 w-full cursor-zoom-in overflow-hidden border border-sheet bg-white"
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
          className="fixed inset-0 z-20 flex cursor-zoom-out items-start justify-center overflow-auto bg-ink/80 p-4"
        >
          <img src={zoomed} alt="" className="max-w-3xl bg-white" />
        </div>
      )}
    </>
  )
}

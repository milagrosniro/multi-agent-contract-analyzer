import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../i18n'
import type { PairData } from '../../types'

const fileName = (src: string) => src.split('/').pop() ?? src

export function ImagePair({ pair }: { pair: PairData }) {
  const { t } = useLang()
  const [zoomed, setZoomed] = useState<string | null>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const closeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!zoomed) return
    closeButton.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [zoomed])

  function open(src: string, button: HTMLButtonElement) {
    trigger.current = button
    setZoomed(src)
  }

  function close() {
    setZoomed(null)
    trigger.current?.focus()
  }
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
              onClick={(e) => open(src, e.currentTarget)}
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
          aria-label={t('enlarge')}
          onClick={close}
          className="fixed inset-0 z-20 flex cursor-zoom-out items-start justify-center overflow-auto bg-ink/80 p-4"
        >
          <button
            ref={closeButton}
            onClick={close}
            className="fixed top-4 right-4 bg-paper px-3 py-1.5 font-mono text-xs text-ink hover:bg-red hover:text-paper"
          >
            {t('close')} ✕
          </button>
          <img src={zoomed} alt="" className="max-w-3xl bg-white" />
        </div>
      )}
    </>
  )
}

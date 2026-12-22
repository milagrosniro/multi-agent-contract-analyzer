import type { ReactNode } from 'react'
import { useLang, type StringKey } from '../i18n'

interface Props {
  number: '01' | '02' | '03' | '04' | '05'
  name: string
  margin?: ReactNode
  children: ReactNode
}

/** Una "cláusula" de la página: ordinal + nombre · contenido · notas al margen. */
export function Section({ number, name, margin, children }: Props) {
  const { t } = useLang()
  return (
    <section className="grid gap-x-7 gap-y-4 border-b border-rule py-12 md:grid-cols-[110px_minmax(0,1fr)_230px] md:py-14">
      <p className="font-mono text-[13px] leading-relaxed text-muted">
        <span className="block font-medium tracking-wide text-ink">{t(`ordinal_${number}` as StringKey)}</span>
        {name}
      </p>
      <div className="min-w-0">{children}</div>
      {margin && <aside className="min-w-0 space-y-6">{margin}</aside>}
    </section>
  )
}

/** Nota al margen con filete rojo, como la corrección de un abogado. */
export function MarginNote({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-l border-red pl-3 font-mono text-xs leading-relaxed text-ink/70">
      <b className="mb-1 block font-medium text-red">{title}</b>
      {children}
    </div>
  )
}

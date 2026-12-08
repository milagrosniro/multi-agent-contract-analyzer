import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Lang } from './types'

// Todos los textos de la interfaz. Los contratos y las salidas del modelo quedan en español.
const strings = {
  es: {
    navTitle: 'Contract Analyzer',
    heroEyebrow: 'LegalMove · Caso de estudio de IA',
    heroTitle: 'Comparar un contrato con su enmienda, en segundos',
    heroLead:
      'En LegalMove, revisar una enmienda implicaba comparar a mano dos documentos escaneados, cláusula por cláusula. Este sistema lee las imágenes con GPT-4o Vision y dos agentes especializados devuelven qué cambió, en un JSON validado y trazado en Langfuse.',
    demoTitle: 'Demo',
    loading: 'Cargando…',
    pairLoadError: 'No se pudo cargar este ejemplo. Probá con otro par.',
    footerBuilt: 'Diseñado y construido por',
  },
  en: {
    navTitle: 'Contract Analyzer',
    heroEyebrow: 'LegalMove · AI case study',
    heroTitle: 'Compare a contract with its amendment, in seconds',
    heroLead:
      'At LegalMove, reviewing an amendment meant comparing two scanned documents by hand, clause by clause. This system reads the images with GPT-4o Vision, and two specialized agents return what changed as validated JSON, traced in Langfuse.',
    demoTitle: 'Demo',
    loading: 'Loading…',
    pairLoadError: 'This example could not be loaded. Try another pair.',
    footerBuilt: 'Designed and built by',
  },
}

export type StringKey = keyof typeof strings.es

interface LangContextValue {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (key: StringKey) => string
}

const LangContext = createContext<LangContextValue | null>(null)

function browserLang(): Lang {
  return navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en'
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(browserLang)
  const t = (key: StringKey) => strings[lang][key]
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>
}

export function useLang(): LangContextValue {
  const value = useContext(LangContext)
  if (!value) throw new Error('useLang debe usarse dentro de <LangProvider>')
  return value
}

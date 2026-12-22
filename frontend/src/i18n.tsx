import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Lang } from './types'

// Todos los textos de la interfaz. Los contratos y las salidas del modelo quedan en español.
const strings = {
  es: {
    navTitle: 'CONTRACT ANALYZER — LEGALMOVE',
    ordinal_01: 'PRIMERA',
    ordinal_02: 'SEGUNDA',
    ordinal_03: 'TERCERA',
    ordinal_04: 'CUARTA',
    ordinal_05: 'QUINTA',
    secObject: 'Objeto',
    secDemo: 'Demostración',
    secArchitecture: 'Arquitectura',
    secWhereas: 'Considerandos',
    secCaveats: 'Salvedades',
    heroStart: 'Revisar una enmienda',
    heroStrike: 'lleva una tarde',
    heroInsert: 'lleva ~{n} segundos.',
    heroInsertLoading: 'lleva segundos.',
    heroLead:
      'GPT-4o Vision lee los dos documentos escaneados. Un agente arma el mapa del contrato y otro audita cada cláusula. El resultado sale en un JSON validado, con la traza completa en Langfuse.',
    marginNoteTitle: 'Nota al margen',
    marginNote: 'Proyecto integrador · AI Engineering (Henry). Todo lo que ves abajo son corridas reales, sin editar.',
    signatureLabel: 'Firma',
    signatureRole: 'AI Engineer',
    demoTitle: 'Demo',
    loading: 'Cargando…',
    pairLoadError: 'No se pudo cargar este ejemplo. Probá con otro par.',
    demoLead:
      'Corridas reales del pipeline, grabadas en Langfuse. Elegí un par de contratos y apretá Analizar para reproducirla con sus tiempos reales.',
    pairLabel: 'Par',
    simple: 'simple',
    complex: 'complejo',
    original: 'Contrato original',
    amendment: 'Enmienda',
    enlarge: 'Ampliar',
    analyze: 'Analizar',
    restart: 'Reiniciar',
    stepParsing: 'Transcripción de imágenes (GPT-4o Vision)',
    stepAgent1: 'Agente 1 · mapa de estructura',
    stepAgent2: 'Agente 2 · auditoría de cambios',
    stepResult: 'JSON validado con Pydantic',
    status_done: 'listo',
    status_running: 'en curso',
    status_pending: 'pendiente',
    jsonTitle: 'Salida · ContractChangeOutput',
    expectedTitle: 'Cambios esperados (documento oficial)',
    detectedTitle: 'Detectado por el sistema',
    detectedNote: 'Salida real de la corrida, sin editar.',
    traceTitle: 'Traza de Langfuse',
    viewOriginalTrace: 'Ver traza original en Langfuse',
    modelCalls: 'Llamadas al modelo',
    close: 'Cerrar',
    architectureTitle: 'Arquitectura',
    architectureLangfuse: 'Langfuse registra cada etapa: input, output, latencia y tokens',
    decisionsTitle: 'Decisiones técnicas',
    limitationsTitle: 'Limitaciones conocidas',
    limitationsBody: 'TODO-after-export',
  },
  en: {
    navTitle: 'CONTRACT ANALYZER — LEGALMOVE',
    ordinal_01: 'FIRST',
    ordinal_02: 'SECOND',
    ordinal_03: 'THIRD',
    ordinal_04: 'FOURTH',
    ordinal_05: 'FIFTH',
    secObject: 'Purpose',
    secDemo: 'Demonstration',
    secArchitecture: 'Architecture',
    secWhereas: 'Whereas',
    secCaveats: 'Caveats',
    heroStart: 'Reviewing an amendment',
    heroStrike: 'takes an afternoon',
    heroInsert: 'takes ~{n} seconds.',
    heroInsertLoading: 'takes seconds.',
    heroLead:
      'GPT-4o Vision reads both scanned documents. One agent maps the contract and another audits every clause. The result comes out as validated JSON, with the full trace in Langfuse.',
    marginNoteTitle: 'Margin note',
    marginNote: 'Capstone project · AI Engineering (Henry). Everything below comes from real runs, unedited.',
    signatureLabel: 'Signature',
    signatureRole: 'AI Engineer',
    demoTitle: 'Demo',
    loading: 'Loading…',
    pairLoadError: 'This example could not be loaded. Try another pair.',
    demoLead:
      'Real pipeline runs, recorded in Langfuse. Pick a contract pair and press Analyze to replay it with its real timings.',
    pairLabel: 'Pair',
    simple: 'simple',
    complex: 'complex',
    original: 'Original contract',
    amendment: 'Amendment',
    enlarge: 'Enlarge',
    analyze: 'Analyze',
    restart: 'Restart',
    stepParsing: 'Image transcription (GPT-4o Vision)',
    stepAgent1: 'Agent 1 · structure map',
    stepAgent2: 'Agent 2 · change audit',
    stepResult: 'JSON validated with Pydantic',
    status_done: 'done',
    status_running: 'running',
    status_pending: 'pending',
    jsonTitle: 'Output · ContractChangeOutput',
    expectedTitle: 'Expected changes (official document)',
    detectedTitle: 'Detected by the system',
    detectedNote: 'Actual output of the run, unedited. Contracts are in Spanish.',
    traceTitle: 'Langfuse trace',
    viewOriginalTrace: 'View original trace in Langfuse',
    modelCalls: 'Model calls',
    close: 'Close',
    architectureTitle: 'Architecture',
    architectureLangfuse: 'Langfuse records every stage: input, output, latency and tokens',
    decisionsTitle: 'Technical decisions',
    limitationsTitle: 'Known limitations',
    limitationsBody: 'TODO-after-export',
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

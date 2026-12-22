import { Architecture } from './components/Architecture'
import { Decisions } from './components/Decisions'
import { Demo } from './components/demo/Demo'
import { Hero } from './components/Hero'
import { Limitations } from './components/Limitations'
import { Nav } from './components/Nav'
import { Signature } from './components/Signature'
import { usePairs } from './data'
import { LangProvider } from './i18n'
import type { PairData } from './types'

export default function App() {
  const { pairs, failed } = usePairs()
  const loaded = Object.values(pairs).filter((p): p is PairData => p !== undefined)

  return (
    <LangProvider>
      <div className="mx-auto max-w-6xl px-4 sm:px-10 lg:px-14">
        <Nav />
        <main>
          <Hero pairs={loaded} />
          <Demo pairs={pairs} failed={failed} />
          <Architecture />
          <Decisions />
          <Limitations />
        </main>
        <Signature />
      </div>
    </LangProvider>
  )
}

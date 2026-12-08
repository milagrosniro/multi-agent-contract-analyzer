import { Architecture } from './components/Architecture'
import { Decisions } from './components/Decisions'
import { Demo } from './components/demo/Demo'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Limitations } from './components/Limitations'
import { Nav } from './components/Nav'
import { LangProvider } from './i18n'

export default function App() {
  return (
    <LangProvider>
      <Nav />
      <main>
        <Hero />
        <Demo />
        <Architecture />
        <Decisions />
        <Limitations />
      </main>
      <Footer />
    </LangProvider>
  )
}

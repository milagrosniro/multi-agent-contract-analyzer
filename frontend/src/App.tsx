import { Demo } from './components/demo/Demo'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Nav } from './components/Nav'
import { LangProvider } from './i18n'

export default function App() {
  return (
    <LangProvider>
      <Nav />
      <main>
        <Hero />
        <Demo />
      </main>
      <Footer />
    </LangProvider>
  )
}

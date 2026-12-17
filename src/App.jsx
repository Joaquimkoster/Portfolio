import { useRef } from 'react'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import About from './components/About.jsx'
import Skills from './components/Skills.jsx'
import Projects from './components/Projects.jsx'
import Footer from './components/Footer.jsx'
import { translations } from './translations.js'
import { useActiveSection, useLanguage, useMediaQuery, useScrollReveal } from './hooks.js'

export default function App() {
  const containerRef = useRef(null)
  const [language, setLanguage] = useLanguage()
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const activeSection = useActiveSection(containerRef)
  const t = (key) => translations[language][key]

  useScrollReveal(containerRef, !reducedMotion)

  return (
    <div ref={containerRef}>
      <Navbar t={t} language={language} onLanguageChange={setLanguage} activeSection={activeSection} reducedMotion={reducedMotion} />
      <Hero t={t} />
      <About t={t} language={language} motionEnabled={!reducedMotion} />
      <Skills t={t} />
      <Projects t={t} />
      <Footer t={t} />
    </div>
  )
}

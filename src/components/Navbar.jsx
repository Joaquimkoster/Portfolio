import { useEffect, useId, useRef, useState } from 'react'

export default function Navbar({ t, language, onLanguageChange, activeSection, reducedMotion }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const navbarRef = useRef(null)
  const toggleRef = useRef(null)
  const navigationId = useId()

  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)')
    const closeOnDesktop = () => {
      if (!media.matches) setMenuOpen(false)
    }
    media.addEventListener('change', closeOnDesktop)
    return () => media.removeEventListener('change', closeOnDesktop)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const dismissOutside = (event) => {
      if (!navbarRef.current.contains(event.target)) setMenuOpen(false)
    }
    const dismissOnEscape = (event) => {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      toggleRef.current.focus({ preventScroll: true })
    }
    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('focusin', dismissOutside)
    document.addEventListener('keydown', dismissOnEscape)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('focusin', dismissOutside)
      document.removeEventListener('keydown', dismissOnEscape)
    }
  }, [menuOpen])

  const closeMenu = () => {
    setMenuOpen(false)
    if (window.matchMedia('(max-width: 760px)').matches) {
      toggleRef.current.focus({ preventScroll: true })
    }
  }

  const navigate = (event, id) => {
    closeMenu()
    if (id === 'home' || window.innerWidth > 800) return
    const section = document.getElementById(id)
    if (!section) return
    event.preventDefault()
    window.scrollTo({ top: section.offsetTop, behavior: reducedMotion ? 'instant' : 'smooth' })
  }

  return (
    <header ref={navbarRef} className={`navbar${menuOpen ? ' is-open' : ''}`}>
      <button
        ref={toggleRef}
        className="mobile-menu-toggle"
        type="button"
        aria-label={t(menuOpen ? 'nav.closeMenu' : 'nav.openMenu')}
        aria-expanded={menuOpen}
        aria-controls={navigationId}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="5" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="12" cy="19" r="2" />
        </svg>
      </button>
      <nav id={navigationId} aria-label={language === 'pt' ? 'Navegação principal' : 'Main navigation'}>
        {['home', 'about', 'skills', 'projects'].map((id) => (
          <a
            key={id}
            href={`#${id}`}
            className={activeSection === id ? 'active' : undefined}
            aria-current={activeSection === id ? 'location' : undefined}
            onClick={(event) => navigate(event, id)}
          >
            {t(`nav.${id}`)}
          </a>
        ))}
        <div className="language-toggle" role="group" aria-label={language === 'pt' ? 'Selecionar idioma' : 'Language selector'}>
          {['pt', 'en'].map((code) => (
            <button
              key={code}
              type="button"
              className={`language-btn${language === code ? ' active' : ''}`}
              aria-pressed={language === code}
              onClick={() => {
                onLanguageChange(code)
                closeMenu()
              }}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </div>
      </nav>
    </header>
  )
}

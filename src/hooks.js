import { useEffect, useLayoutEffect, useState } from 'react'

export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)
    media.addEventListener('change', update)
    update()
    return () => media.removeEventListener('change', update)
  }, [query])

  return matches
}

export function useLanguage() {
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem('portfolio-language') === 'pt' ? 'pt' : 'en'
    } catch {
      return 'en'
    }
  })

  useEffect(() => {
    document.documentElement.lang = language === 'pt' ? 'pt-BR' : 'en'
    document.title = 'Joaquim Köster'
    try {
      localStorage.setItem('portfolio-language', language)
    } catch {
      // Language selection also works when browser storage is unavailable.
    }
  }, [language])

  return [language, setLanguage]
}

export function useActiveSection(containerRef) {
  const [activeSection, setActiveSection] = useState('home')

  useEffect(() => {
    const sections = containerRef.current.querySelectorAll('main[id], section[id]')
    const update = () => {
      let current = 'home'
      sections.forEach((section) => {
        if (window.scrollY >= section.offsetTop - 180) current = section.id
      })
      setActiveSection(current)
    }

    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    update()
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [containerRef])

  return activeSection
}

export function useScrollReveal(containerRef, enabled) {
  useLayoutEffect(() => {
    if (!enabled || !('IntersectionObserver' in window)) return

    const root = document.documentElement
    const container = containerRef.current
    const elements = container.querySelectorAll('.reveal, .fx-wipe')
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-in')
        observer.unobserve(entry.target)
      })
    }, { rootMargin: '0px 0px -20% 0px' })

    root.classList.add('motion')
    elements.forEach((element) => observer.observe(element))

    // Elements that mount later (for example after a hot reload while
    // developing) are watched too, so they never stay hidden.
    const selector = '.reveal, .fx-wipe'
    const mutations = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => {
        if (!(node instanceof Element)) return
        if (node.matches(selector)) observer.observe(node)
        node.querySelectorAll(selector).forEach((element) => observer.observe(element))
      }))
    })
    mutations.observe(container, { childList: true, subtree: true })

    return () => {
      mutations.disconnect()
      observer.disconnect()
      root.classList.remove('motion')
      container.querySelectorAll(selector).forEach((element) => element.classList.remove('is-in'))
    }
  }, [containerRef, enabled])
}

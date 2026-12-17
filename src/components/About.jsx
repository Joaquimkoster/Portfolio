import { useEffect, useRef } from 'react'
import EarthGlobe from './EarthGlobe.jsx'
import { translations } from '../translations.js'

const milestones = ['education', 'experience', 'exploration']
const years = { education: '2025', experience: '2026', exploration: '2027' }

const copyKeys = ['about.intro', 'about.goal', 'about.outlook']

// Mobile and tablet only (vertical timeline): the line is drawn as the page
// scrolls. Each step gets --fill (0 to 1) for its segment down to the next dot,
// and data-reached once the drawing point passes its dot.
function useTimelineDrawing(listRef, motionEnabled) {
  useEffect(() => {
    const list = listRef.current
    if (!list) return undefined
    const steps = [...list.children]
    const vertical = window.matchMedia('(max-width: 1050px)')
    let frame = 0

    const update = () => {
      frame = 0
      const animate = motionEnabled && vertical.matches
      const pen = window.innerHeight * 0.65
      steps.forEach((step) => {
        if (!animate) {
          step.style.removeProperty('--fill')
          step.dataset.reached = 'true'
          return
        }
        const dotY = parseFloat(getComputedStyle(step).getPropertyValue('--dot-y')) || 0
        const rect = step.getBoundingClientRect()
        const start = rect.top + dotY
        const fill = Math.min(1, Math.max(0, (pen - start) / rect.height))
        step.style.setProperty('--fill', fill.toFixed(3))
        step.dataset.reached = String(pen >= start)
      })
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    vertical.addEventListener('change', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      vertical.removeEventListener('change', schedule)
    }
  }, [listRef, motionEnabled])
}

export default function About({ t, language, motionEnabled }) {
  const timelineRef = useRef(null)
  useTimelineDrawing(timelineRef, motionEnabled)

  return (
    <section id="about" className="about" aria-labelledby="about-heading">
      <div className="about-content">
        <h2 id="about-heading" className="fx-wipe">{t('about.title')}</h2>
        <div className="about-layout">
          <div className="about-copy about-lang-stack">
            {Object.keys(translations).map((lang) => (
              <div key={lang} lang={lang} aria-hidden={lang !== language} data-active={lang === language}>
                {copyKeys.map((key, index) => (
                  <p key={key} className={index === 0 ? 'about-intro' : 'about-outlook'}>{translations[lang][key]}</p>
                ))}
              </div>
            ))}
          </div>
          <figure className="about-origin">
            <EarthGlobe t={t} motionEnabled={motionEnabled} />
            <figcaption className="about-lang-stack">
              {Object.keys(translations).map((lang) => (
                <span key={lang} lang={lang} aria-hidden={lang !== language} data-active={lang === language}>{translations[lang]['about.origin']}</span>
              ))}
            </figcaption>
          </figure>
        </div>
        <div className="about-journey" role="region" aria-label={t('about.journey')}>
          <ol className="about-timeline" ref={timelineRef}>
            {milestones.map((id) => (
              <li key={id} className={`about-step${id === 'exploration' ? ' about-step-current' : ''}`}>
                {years[id] && <span className="about-step-year">{years[id]}</span>}
                <h4 className="about-lang-stack">
                  {Object.keys(translations).map((lang) => (
                    <span key={lang} lang={lang} aria-hidden={lang !== language} data-active={lang === language}>{translations[lang][`about.${id}.title`]}</span>
                  ))}
                </h4>
                <div className="about-step-text about-lang-stack">
                  {Object.keys(translations).map((lang) => (
                    <p key={lang} lang={lang} aria-hidden={lang !== language} data-active={lang === language}>
                      {translations[lang][`about.${id}.description`]}
                    </p>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
        <blockquote className="about-quote about-lang-stack">
          {Object.keys(translations).map((lang) => (
            <p key={lang} lang={lang} aria-hidden={lang !== language} data-active={lang === language}>{translations[lang]['about.quote']}</p>
          ))}
        </blockquote>
      </div>
    </section>
  )
}

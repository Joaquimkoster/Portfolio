import { useEffect, useId, useState } from 'react'

const portraitSrc = new URL('img/joaquim-koster-running-cutout.webp', document.baseURI).href
const instagramPath = 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm10.5 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z'

const SEPARATOR = ' / '

// Types the focus areas out like a terminal command, then leaves the cursor blinking.
function TypedFocus({ text }) {
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [typed, setTyped] = useState(0)

  useEffect(() => {
    if (reduced) return undefined
    let count = 0
    let timer
    const tick = () => {
      count += 1
      setTyped(count)
      if (count < text.length) timer = setTimeout(tick, text[count - 1] === ' ' ? 20 : 48)
    }
    timer = setTimeout(tick, 550)
    return () => clearTimeout(timer)
  }, [text, reduced])

  const shown = reduced ? text.length : typed
  const renderChars = (from, to) => text.slice(from, to).split('').map((char, i) => (
    char === '/' ? <span key={from + i} className="focus-sep">/</span> : char
  ))

  return (
    <>
      <span className="focus-prompt">&gt;</span>
      {renderChars(0, shown)}
      <span className="focus-cursor" />
      <span className="focus-rest">{renderChars(shown, text.length)}</span>
    </>
  )
}

export default function Hero({ t }) {
  const instagramGradientId = useId()

  return (
    <main id="home" className="hero">
      <section className="hero-text">
        <h1>{t('hero.name')}</h1>
        <p className="hero-focus" aria-label={t('hero.focus').split('|').join(', ')}>
          <span aria-hidden="true"><TypedFocus key={t('hero.focus')} text={t('hero.focus').split('|').join(SEPARATOR)} /></span>
        </p>
        <p className="hero-description">{t('hero.description')}</p>
        <div className="hero-actions">
          <div className="socials">
            <a className="linkedin-social" href="https://www.linkedin.com/in/joaquim-koster" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <span className="social-icon linkedin-icon" aria-hidden="true" />
            </a>
            <a className="github-social" href="https://github.com/Joaquimkoster" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <span className="social-icon github-icon" aria-hidden="true" />
            </a>
            <a href="https://www.instagram.com/joaquimkoster/" target="_blank" rel="noopener noreferrer" aria-label="Instagram: @joaquimkoster">
              <svg className="social-icon instagram-icon" viewBox="0 0 24 24" aria-hidden="true">
                <defs>
                  <linearGradient id={instagramGradientId} x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FEDA75" />
                    <stop offset="25%" stopColor="#FA7E1E" />
                    <stop offset="50%" stopColor="#D62976" />
                    <stop offset="75%" stopColor="#962FBF" />
                    <stop offset="100%" stopColor="#4F5BD5" />
                  </linearGradient>
                </defs>
                <path d={instagramPath} />
                <path className="instagram-brand" fill={`url(#${instagramGradientId})`} d={instagramPath} />
              </svg>
            </a>
            <a className="youtube-social" href="https://www.youtube.com/channel/UCC5voaPR7-m7pnVs4-9o3Fw" target="_blank" rel="noopener noreferrer" aria-label="YouTube: Joaquim Köster">
              <svg className="social-icon youtube-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path fillRule="evenodd" d="M5 4h14a5 5 0 0 1 5 5v6a5 5 0 0 1-5 5H5a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5Zm5 4v8l6-4-6-4Z" />
              </svg>
            </a>
            <a className="email-social" href="mailto:joaquimkoster@gmail.com" aria-label="E-mail: joaquimkoster@gmail.com">
              <svg className="social-icon email-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 4h18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 2v.5l9 6.23 9-6.23V6H3Zm18 12V8.93l-8.43 5.84a1 1 0 0 1-1.14 0L3 8.93V18h18Z" />
              </svg>
            </a>
          </div>
        </div>
      </section>
      <section className="hero-image" style={{ '--portrait-mask': `url("${portraitSrc}")` }}>
        <div className="hud-rings" aria-hidden="true"><span /><span /><span /></div>
        <img src={portraitSrc} alt="Joaquim Köster" width="1051" height="1496" fetchPriority="high" />
      </section>
    </main>
  )
}

import EarthGlobe from './EarthGlobe.jsx'

export default function About({ t, motionEnabled }) {
  return (
    <section id="about" className="about" aria-labelledby="about-heading">
      <div className="about-content">
        <div className="about-layout">
          <div className="about-copy">
            <h2 id="about-heading" className="fx-wipe">{t('about.title')}</h2>
            {[1, 2, 3].map((paragraph, index) => (
              <p key={paragraph} className="about-intro fx-wipe" style={{ '--base': `${0.2 + index * 0.15}s` }}>
                {t(`about.intro${paragraph}`)}
              </p>
            ))}
            <blockquote className="about-quote">
              <p>{t('about.quote')}</p>
            </blockquote>
          </div>
          <EarthGlobe t={t} motionEnabled={motionEnabled} />
        </div>
      </div>
    </section>
  )
}

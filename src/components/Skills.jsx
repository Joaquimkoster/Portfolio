import { skillGroups } from '../data.js'

export default function Skills({ t }) {
  return (
    <section id="skills" className="skills" aria-labelledby="skills-heading">
      <div className="skills-content">
        <div className="skills-title">
          <h2 id="skills-heading" className="fx-wipe">{t('skills.title')}</h2>
          <p>{t('skills.description')}</p>
        </div>
        <div className="skills-grid">
          {skillGroups.map((group, index) => (
            <article key={group.id} className="skill-group reveal" aria-labelledby={group.id} style={{ '--d': `${index * 0.15}s` }}>
              <div className="skill-group-heading">
                <h3 id={group.id}>{t(group.title)}</h3>
              </div>
              <ul className="skills-list" role="list">
                {group.items.map((skill) => (
                  <li key={skill.id} data-skill={skill.id}>
                    <img className="skill-icon" src={skill.icon} alt="" width="60" height="60" loading="lazy" decoding="async" />
                    <span>{skill.name}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

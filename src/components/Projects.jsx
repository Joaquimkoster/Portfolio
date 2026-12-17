import { projects } from '../data.js'

function ProjectCard({ project, index, t }) {
  const actions = project.actions.map((action) => (
    <a key={action.href} className="project-btn" href={action.href} target="_blank" rel="noopener noreferrer">
      {t(action.label)}
    </a>
  ))

  return (
    <article className="project-card reveal" style={{ '--d': `${index * 0.15}s` }}>
      {project.image ? (
        <div className="project-image">
          <img src={project.image} alt={project.alt} loading="lazy" decoding="async" />
        </div>
      ) : project.logo ? (
        <div className="project-image project-image-logo">
          <img src={project.logo} alt={project.logoAlt} loading="lazy" />
        </div>
      ) : (
        <div className="project-image project-image-tapes" aria-hidden="true">
          {[0, 1].map((tape) => (
            <div className="project-caution-tape" key={tape}>
              {Array.from({ length: 6 }, (_, index) => (
                <span key={index}>{t('projects.cautionTape')}</span>
              ))}
            </div>
          ))}
        </div>
      )}
      <div className="project-info">
        <h3>{project.title}</h3>
        <p>{t(project.description)}</p>
        <div className={project.tagsClass}>
          {project.tags.map((tag) => <span key={tag.label}>{tag.translation ? t(tag.translation) : tag.label}</span>)}
        </div>
        {actions.length > 1 ? <div className="project-actions">{actions}</div> : actions}
      </div>
    </article>
  )
}

export default function Projects({ t }) {
  return (
    <section id="projects" className="projects" aria-labelledby="projects-heading">
      <div className="projects-content">
        <div className="projects-title">
          <h2 id="projects-heading" className="fx-wipe">{t('projects.title')}</h2>
        </div>
        <div className="projects-grid">
          {projects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} t={t} />)}
        </div>
      </div>
    </section>
  )
}

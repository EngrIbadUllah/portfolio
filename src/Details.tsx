import { useEffect, type ReactNode } from 'react'
import { ArrowUpRight, GraduationCap, Download } from 'lucide-react'
import { visibleSections, type Portfolio, type Section } from './model'
import { Experience, Toolkit } from './Career'
import { Projects } from './Projects'
import { Islamabad } from './Islamabad'

const count = (n: number) => String(n).padStart(2, '0')
function Heading({
  section,
  index,
  children,
}: {
  section: Section
  index: number
  children?: ReactNode
}) {
  const duplicate = section.label.toLowerCase() === section.title.toLowerCase()
  return (
    <div className="chapter-heading">
      <div className="chapter-label">
        <span aria-hidden="true">{count(index + 2)}</span>
        {!duplicate && <>{section.label}</>}
      </div>
      <div className="chapter-title">
        <h2 id={'heading-' + section.id}>
          {section.title}
          {!/[.?!]$/.test(section.title) && <span aria-hidden="true">.</span>}
        </h2>
        {children}
      </div>
    </div>
  )
}

type ChapterProps = { section: Section; index: number }

function About({ content, ...header }: { content: Portfolio } & ChapterProps) {
  const schools = content.education.filter((e) => e.visible)
  const showCity = /\bislamabad\b/i.test(content.location)
  const links = content.contactVisible && (content.github || content.linkedin)
  return (
    <>
      <Heading {...header} />
      <div className="profile-story" data-city={showCity}>
        <div className="profile-story-text">
          {content.bio && <p>{content.bio}</p>}
          {content.learning && <p>{content.learning}</p>}
          {links && (
            <div className="profile-links">
              {content.github && (
                <a href={content.github} target="_blank" rel="noopener noreferrer">
                  GitHub
                  <ArrowUpRight size={16} />
                </a>
              )}
              {content.linkedin && (
                <a href={content.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                  <ArrowUpRight size={16} />
                </a>
              )}
            </div>
          )}
        </div>
        {showCity && <Islamabad location={content.location} />}
      </div>
      {schools.length > 0 && (
        <aside className="profile-study">
          <h3 className="chapter-label">
            <GraduationCap size={19} aria-hidden="true" />
            Education
          </h3>
          <ol>
            {schools.map((e) => (
              <li key={e.id}>
                {e.period && <span>{e.period}</span>}
                <strong>{e.degree}</strong>
                <p>{e.school}</p>
              </li>
            ))}
          </ol>
        </aside>
      )}
    </>
  )
}

export function Details({ content, cv }: { content: Portfolio; cv: string }) {
  const sections = visibleSections(content)
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('chapter-in')
          observer.unobserve(entry.target)
        }
      }),
    )
    document
      .querySelectorAll('.portfolio-chapter, .contact-layout')
      .forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [content])
  return (
    <>
      {sections.map((section, index) => {
        const header = { section, index }
        return (
          <section
            className="portfolio-chapter"
            id={section.id}
            key={section.id}
            aria-labelledby={'heading-' + section.id}
          >
            <div className="wrap">
              {section.id === 'about' ? (
                <About {...header} content={content} />
              ) : section.id === 'projects' ? (
                <Projects
                  projects={content.projects.filter((p) => p.visible)}
                  heading={(controls) => <Heading {...header}>{controls}</Heading>}
                />
              ) : section.id === 'experience' ? (
                <>
                  <div className="career-intro">
                    <Heading {...header} />
                    {content.cvVisible && (
                      <a
                        className="career-resume"
                        href={cv}
                        download={content.name.replace(/\s+/g, '-') + '-CV.pdf'}
                      >
                        {content.cvLabel}
                        <Download size={15} />
                      </a>
                    )}
                  </div>
                  <Experience jobs={content.experience.filter((p) => p.visible)} />
                </>
              ) : (
                <>
                  <Heading {...header} />
                  <Toolkit
                    skills={content.skills.filter((p) => p.visible)}
                    technologies={content.techVisible ? content.technologies : []}
                  />
                </>
              )}
            </div>
          </section>
        )
      })}
    </>
  )
}

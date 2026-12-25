import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Expand,
  Link2,
  Monitor,
  Moon,
  Share2,
  Smartphone,
  Sun,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { projectPath, type Portfolio, type Project } from './model'

type Cover = { desktop: string; mobile: string; alt: string; mobileAlt: string }
type Props = {
  content: Portfolio
  project: Project
  cover: Cover | null
  canonical: string
}

const themeKey = 'iu-display-theme-v3'
const number = (n: number) => String(n).padStart(2, '0')

function PageHeader({
  content,
  project,
  canonical,
}: Pick<Props, 'content' | 'project' | 'canonical'>) {
  const [theme, setTheme] = useState<'light' | 'dark'>()
  const [nativeShare, setNativeShare] = useState(false)
  const [copy, setCopy] = useState<'idle' | 'copied' | 'manual'>('idle')
  const field = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let dark = false
    try {
      dark = localStorage.getItem(themeKey) === 'dark'
    } catch {}
    setTheme(dark ? 'dark' : 'light')
    setNativeShare(typeof navigator.share === 'function')
    const root = document.documentElement
    const previous = root.dataset.theme
    const color = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    const initial = color?.content
    return () => {
      if (previous) root.dataset.theme = previous
      else delete root.dataset.theme
      if (color && initial) color.content = initial
    }
  }, [])

  useEffect(() => {
    if (!theme) return
    document.documentElement.dataset.theme = theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#090b10' : '#f8f9fb')
  }, [theme])

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      localStorage.setItem(themeKey, next)
    } catch {}
  }

  useEffect(() => {
    if (copy === 'manual') field.current?.select()
    if (copy !== 'copied') return
    const timer = window.setTimeout(() => setCopy('idle'), 2400)
    return () => window.clearTimeout(timer)
  }, [copy])

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(canonical)
      setCopy('copied')
    } catch {
      setCopy('manual')
    }
  }
  async function share() {
    try {
      await navigator.share({ title: project.title, url: canonical })
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) await copyLink()
    }
  }
  return (
    <header className="pp-header">
      <a href="/" className="pp-mark" aria-label={content.name + ' home'}>
        <svg viewBox="0 0 61 44" fill="none" aria-hidden="true" width="49" height="36">
          <path fill="var(--purple)" d="M11 3h11L11 41H0z" />
          <path
            fill="currentColor"
            d="M28 3h11l-7 24c-1 3.4-.1 5.5 3.7 5.5 3.3 0 5.2-1.6 6.2-5.2L49 3h11L53 28c-2.7 9.4-8.7 14-19.3 14-10.4 0-15.3-5.9-12.5-15.5z"
          />
        </svg>
      </a>
      <a className="pp-back" href="/#projects">
        <ArrowLeft size={16} /> All projects
      </a>
      {theme && (
        <div className="pp-tools">
          <button
            type="button"
            className="pp-icon"
            onClick={toggle}
            aria-label={'Use ' + (theme === 'dark' ? 'light' : 'dark') + ' theme'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {nativeShare && (
            <button type="button" className="pp-icon" aria-label="Share project" onClick={share}>
              <Share2 size={17} />
            </button>
          )}
          <button
            type="button"
            className="pp-copy"
            onClick={copyLink}
            aria-label="Copy project link"
          >
            {copy === 'copied' ? <Check size={16} /> : <Link2 size={17} />}
            <span>{copy === 'copied' ? 'Copied' : 'Copy link'}</span>
          </button>
          <span role="status" className="sr">
            {copy === 'copied' ? 'Project link copied' : ''}
          </span>
          {copy === 'manual' && (
            <input
              type="text"
              aria-label="Project link"
              value={canonical}
              ref={field}
              onFocus={(e) => e.target.select()}
              onBlur={() => setCopy('idle')}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setCopy('idle')
              }}
              readOnly
            />
          )}
        </div>
      )}
    </header>
  )
}

function Gallery({ cover, caption, wide }: { cover: Cover; caption: string; wide: boolean }) {
  const screens = [
    { name: 'Desktop', src: cover.desktop, alt: cover.alt, icon: Monitor },
    { name: 'Mobile', src: cover.mobile, alt: cover.mobileAlt, icon: Smartphone },
  ].filter((screen) => screen.src)
  const [active, setActive] = useState<number | null>(null)
  const [zoom, setZoom] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const screen = active === null ? null : screens[active]
  const open = !!screen
  useEffect(() => {
    if (!open || !dialog.current) return
    const element = dialog.current
    const overflow = document.body.style.overflow
    element.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
      element.close()
    }
  }, [open])
  function select(index: number) {
    setActive(index)
    setZoom(false)
  }
  return (
    <figure className="pp-figure">
      <div className="pp-stage" data-pair={screens.length > 1} data-wide={wide}>
        <svg
          className="pp-lines"
          viewBox="0 0 1200 600"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {Array.from({ length: 46 }, (_, i) => (
            <path
              key={i}
              d={
                'M-20 ' +
                (35 + i * 10) +
                ' C 310 ' +
                (-100 + i * 18) +
                ' 770 ' +
                (960 - i * 22) +
                ' 1230 ' +
                (140 + i * 9)
              }
            />
          ))}
        </svg>
        {screens.map((s, i) => (
          <a
            key={s.name}
            href={s.src}
            className={'pp-shot pp-' + s.name.toLowerCase()}
            aria-label={'View ' + s.name.toLowerCase() + ' screenshot'}
            onClick={(e) => {
              if (
                e.metaKey ||
                e.altKey ||
                e.ctrlKey ||
                e.shiftKey ||
                e.button !== 0 ||
                typeof HTMLDialogElement === 'undefined'
              )
                return
              e.preventDefault()
              select(i)
            }}
          >
            <img src={s.src} alt={s.alt} fetchPriority={i === 0 ? 'high' : 'auto'} />
            <span aria-hidden="true">
              <Expand size={16} />
            </span>
          </a>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
      {screen && (
        <dialog
          ref={dialog}
          className="pp-viewer"
          aria-label="Project screenshots"
          onClose={() => setActive(null)}
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close()
          }}
          onKeyDown={(e) => {
            if (
              screens.length === 2 &&
              !zoom &&
              !e.altKey &&
              !e.ctrlKey &&
              !e.metaKey &&
              ['ArrowLeft', 'ArrowRight'].includes(e.key)
            ) {
              e.preventDefault()
              select(active === 0 ? 1 : 0)
            }
          }}
        >
          <div className="pp-bar">
            {screens.map((s, i) => (
              <button
                key={s.name}
                type="button"
                aria-label={s.name}
                aria-pressed={i === active}
                onClick={() => select(i)}
              >
                <s.icon size={17} />
                <span>{s.name}</span>
              </button>
            ))}
            <button
              type="button"
              className="pp-zoom"
              aria-label={zoom ? 'Zoom out' : 'Zoom in'}
              onClick={() => setZoom(!zoom)}
            >
              {zoom ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
            </button>
            <button
              type="button"
              aria-label="Close screenshots"
              onClick={() => dialog.current?.close()}
            >
              <X size={19} />
            </button>
          </div>
          <div key={screen.src} className="pp-pan" tabIndex={zoom ? 0 : undefined} data-zoom={zoom}>
            <button
              type="button"
              aria-label={zoom ? 'Fit screenshot' : 'Enlarge screenshot'}
              onClick={() => setZoom(!zoom)}
            >
              <img src={screen.src} alt={screen.alt} />
            </button>
          </div>
        </dialog>
      )}
    </figure>
  )
}

export function ProjectPage({ content, project, cover, canonical }: Props) {
  const projects = content.projects.filter((p) => p.visible)
  const index = projects.findIndex((p) => p.id === project.id)
  const next = index >= 0 && projects.length > 1 ? projects[(index + 1) % projects.length] : null
  const study = project.study?.enabled ? project.study : null
  const parts = study
    ? [
        ['Challenge', study.challenge],
        ['Solution', study.solution],
        ['Result', study.result],
      ]
    : [['Overview', project.detail]]
  const contact = content.contactVisible && (content.email || content.github || content.linkedin)
  const visit = /^https:\/\//i.test(project.url)
  const source = project.url !== project.source && /^https:\/\//i.test(project.source)
  return (
    <div className="project-page">
      <a className="skip" href="#project">
        Skip to project
      </a>
      <div className="wrap">
        <PageHeader content={content} project={project} canonical={canonical} />
        <main id="project">
          <div className="pp-intro">
            <div>
              <div className="pp-label">
                {index >= 0 && (
                  <span>
                    [ {number(index + 1)} / {number(projects.length)} ]
                  </span>
                )}
                {project.category}
              </div>
              <h1 data-long={project.title.length > 15}>
                {project.title}
                {!/[.?!]$/.test(project.title) && <span aria-hidden="true">.</span>}
              </h1>
              {(visit || source) && (
                <div className="pp-actions">
                  {visit && (
                    <a
                      className="pp-link"
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {project.link || 'Visit website'}
                      <ArrowUpRight size={16} />
                    </a>
                  )}
                  {source && (
                    <a
                      className="pp-link"
                      href={project.source}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Source code <ArrowUpRight size={16} />
                    </a>
                  )}
                </div>
              )}
            </div>
            <div>
              <p>{project.summary}</p>
              {project.stack.length > 0 && (
                <ul className="pp-stack" aria-label="Technologies">
                  {project.stack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          {cover?.desktop && (
            <Gallery
              cover={cover}
              caption={study?.caption || ''}
              wide={!project.image && project.id === 'raahiq'}
            />
          )}
          <section className="pp-story" aria-labelledby="story-title">
            <div className="pp-lead">
              <div className="pp-label">{study ? 'Case study' : 'Project details'}</div>
              <h2 id="story-title">{study ? study.headline : project.category}</h2>
            </div>
            <div className="pp-parts">
              {parts.map(([title, body], i) => (
                <div key={title}>
                  <h3>
                    {study && <span aria-hidden="true">{number(i + 1)}</span>}
                    {title}
                  </h3>
                  <p>{body}</p>
                </div>
              ))}
            </div>
            {contact && (
              <a
                className="pp-contact"
                href={'/?project=' + encodeURIComponent(project.id) + '#contact'}
              >
                {project.page?.cta || 'Discuss a similar project'} <ArrowUpRight size={17} />
              </a>
            )}
          </section>
        </main>
        <footer className="pp-footer">
          <a className="pp-back" href="/#projects">
            <ArrowLeft size={16} /> All projects
          </a>
          {next && (
            <a className="pp-next" href={projectPath(next)}>
              <span>Next project</span>
              {next.title}
              <ArrowRight size={23} />
            </a>
          )}
        </footer>
      </div>
    </div>
  )
}

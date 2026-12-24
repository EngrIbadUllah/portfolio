import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type KeyboardEvent,
} from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Monitor,
  Smartphone,
  X,
  ZoomIn,
  ZoomOut,
  Expand,
  Check,
  Link2,
} from 'lucide-react'
import { mediaUrl, type Project } from './model'
import catalog from './shots/catalog.json'
import campusDesktop from './shots/campus-desktop.webp'
import campusMobile from './shots/campus-mobile.webp'
import clinicDesktop from './shots/clinic-desktop.webp'
import clinicMobile from './shots/clinic-mobile.webp'
import cafeDesktop from './shots/cafe-desktop.webp'
import cafeMobile from './shots/cafe-mobile.webp'

import raahiqDesktop from './shots/raahiq-desktop.webp'
import raahiqMobile from './shots/raahiq-mobile.webp'
import walletDesktop from './shots/wallet-desktop.webp'
import walletMobile from './shots/wallet-mobile.webp'

const shots = {
  raahiq: {
    desktop: raahiqDesktop,
    mobile: raahiqMobile,
    alt: 'Raahiq landing page with live tracking and registration options',
    mobileAlt: 'Raahiq feature list including seat booking, arrival times and school transport',
  },
  wallet: {
    desktop: walletDesktop,
    mobile: walletMobile,
    alt: 'Agent Wallet testnet demo showing a sample request held for review and the checks that led to that decision',
    mobileAlt:
      'Sample payment instruction and approval checklist on the mobile Agent Wallet interface',
  },
  campus: {
    desktop: campusDesktop,
    mobile: campusMobile,
    alt: 'Campusora dashboard with attendance, pending fees, classes and announcements using sample data',
    mobileAlt: 'Mobile Campusora dashboard with sample student, attendance, fee and course totals',
  },
  clinic: {
    desktop: clinicDesktop,
    mobile: clinicMobile,
    alt: 'Dr. Alaf Khan’s clinic homepage with his portrait, specialties and appointment options',
    mobileAlt: 'Mobile clinic homepage with appointment, phone and WhatsApp options',
  },
  cafe: {
    desktop: cafeDesktop,
    mobile: cafeMobile,
    alt: 'Dream Cafe home page with a platter of Pakistani food and links to order or reserve a table',
    mobileAlt: 'Mobile Dream Cafe homepage with order, reservation and menu buttons',
  },
}
export function screenshots(p: Project) {
  if (p.image)
    return {
      key: 'custom',
      desktop: mediaUrl(p.image),
      mobile: p.mobileImage ? mediaUrl(p.mobileImage) : '',
      alt: p.alt,
      mobileAlt: p.mobileAlt,
    }
  const key = p.id as keyof typeof catalog
  if (Object.hasOwn(catalog, key))
    return {
      key,
      ...shots[key],
      alt: p.alt || shots[key].alt,
      mobileAlt: p.mobileAlt || shots[key].mobileAlt,
    }
  return null
}

function Monogram({ project }: { project: Project }) {
  const words = project.title.trim().split(/\s+/)
  return (
    <span className="project-monogram" aria-hidden="true">
      {words
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase() || '</>'}
    </span>
  )
}

export function ProjectArt({ project }: { project: Project }) {
  const pair = screenshots(project)
  const src = pair?.desktop
  const [failed, setFailed] = useState('')
  return (
    <span className="art work-art" aria-hidden="true">
      {src && failed !== src ? (
        <img
          data-wide={pair?.key === 'raahiq' ? 'true' : undefined}
          loading="lazy"
          src={src}
          alt=""
          onError={() => setFailed(src)}
        />
      ) : (
        <Monogram project={project} />
      )}
    </span>
  )
}

const count = (n: number) => String(n).padStart(2, '0')
function ProjectLink({
  project,
  includeSource = false,
}: {
  project: Project
  includeSource?: boolean
}) {
  const link = /^https:\/\//i.test(project.url)
  const source = /^https:\/\//i.test(project.source) && project.url !== project.source
  return (
    <>
      {link && (
        <a href={project.url} target="_blank" rel="noopener noreferrer">
          {project.link || 'View project'}
          <ArrowUpRight size={16} />
        </a>
      )}
      {source && (includeSource || !link) && (
        <a href={project.source} target="_blank" rel="noopener noreferrer">
          Source code
          <ArrowUpRight size={16} />
        </a>
      )}
    </>
  )
}
function Stack({ project }: { project: Project }) {
  return project.stack.length ? (
    <ul className="project-stack" aria-label="Technologies">
      {project.stack.map((tech, i) => (
        <li key={i}>{tech}</li>
      ))}
    </ul>
  ) : null
}

const studyLink = (id: string) => '#projects/' + encodeURIComponent(id)
type Reader = { index: number; total: number; step: (delta: number) => void; share: boolean }

function ShareStudy({ id }: { id: string }) {
  const [state, set] = useState<'idle' | 'copied' | 'manual'>('idle')
  const url = location.origin + location.pathname + studyLink(id)
  useEffect(() => {
    if (state !== 'copied') return
    const timer = setTimeout(() => set('idle'), 2500)
    return () => clearTimeout(timer)
  }, [state])
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      set('copied')
    } catch {
      set('manual')
    }
  }
  return (
    <>
      <button
        type="button"
        className="study-share"
        title="Copy project link"
        aria-label="Copy project link"
        onClick={copy}
      >
        {state === 'copied' ? <Check size={16} /> : <Link2 size={17} />}
        <span>{state === 'copied' ? 'Copied' : 'Copy link'}</span>
      </button>
      <span role="status" className="sr">
        {state === 'copied' ? 'Project link copied' : ''}
      </span>
      {state === 'manual' && (
        <input
          className="study-link"
          aria-label="Project link"
          readOnly
          autoFocus
          onFocus={(e) => e.target.select()}
          onBlur={() => set('idle')}
          value={url}
        />
      )}
    </>
  )
}

export function ProjectDialog({
  project,
  close,
  reader,
}: {
  project: Project
  close: () => void
  reader?: Reader
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const pair = screenshots(project)
  const [mobile, setMobile] = useState(() => matchMedia('(max-width:600px)').matches)
  const [zoom, setZoom] = useState(false)
  const [error, setError] = useState('')
  const phone = Boolean(mobile && pair?.mobile)
  const src = phone ? pair?.mobile : pair?.desktop
  const hasArt = !!src && error !== src
  const study = project.study?.enabled ? project.study : null
  const caption = study
    ? study.caption
    : pair?.key === 'campus'
      ? 'Dashboard shown with sample data.'
      : pair?.key === 'wallet'
        ? 'Local preview with sample data. No payment was sent.'
        : ''
  const chapters = study
    ? [
        ['Challenge', study.challenge],
        ['Solution', study.solution],
        ['Result', study.result],
      ]
    : []

  useEffect(() => {
    const el = ref.current!
    el.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
      el.close()
    }
  }, [])
  useLayoutEffect(() => {
    const el = ref.current!
    el.scrollTop = 0
    if (zoom)
      el.querySelector<HTMLButtonElement>('.project-view button')?.focus({ preventScroll: true })
  }, [zoom, project.id])
  function view(value: boolean) {
    setMobile(value)
    setZoom(false)
  }
  function arrow(e: KeyboardEvent<HTMLDialogElement>) {
    if (
      !reader ||
      zoom ||
      reader.total < 2 ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      e.target instanceof HTMLInputElement
    )
      return
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      reader.step(e.key === 'ArrowRight' ? 1 : -1)
    }
  }
  const viewer = hasArt && (
    <div className="project-view" key={src} data-mobile={phone}>
      <button
        type="button"
        aria-label={zoom ? 'Zoom out' : 'Enlarge screenshot'}
        aria-describedby="screenshot-description"
        onClick={() => setZoom(!zoom)}
      >
        <img
          id="screenshot-description"
          src={src}
          alt={phone ? pair?.mobileAlt : pair?.alt}
          onError={() => {
            setError(src)
            setZoom(false)
          }}
        />
      </button>
    </div>
  )
  const tools = pair && (
    <div className="study-tools">
      {pair.mobile && (
        <div className="device-tabs" role="group" aria-label="Screenshot size">
          <button
            type="button"
            aria-label="Desktop"
            aria-pressed={!phone}
            onClick={() => view(false)}
          >
            <Monitor size={16} />
            <span>Desktop</span>
          </button>
          <button type="button" aria-label="Mobile" aria-pressed={phone} onClick={() => view(true)}>
            <Smartphone size={16} />
            <span>Mobile</span>
          </button>
        </div>
      )}
      {hasArt && (
        <button
          type="button"
          aria-label={zoom ? 'Fit screenshot' : 'Zoom in'}
          title={zoom ? 'Fit screenshot' : 'Zoom in'}
          onClick={() => setZoom(!zoom)}
        >
          {zoom ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
        </button>
      )}
    </div>
  )
  return (
    <dialog
      className="work-dialog"
      ref={ref}
      aria-labelledby="work-dialog-title"
      data-zoom={zoom}
      onClose={close}
      onKeyDown={arrow}
      onCancel={(e) => {
        if (zoom) {
          e.preventDefault()
          setZoom(false)
        }
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close()
      }}
    >
      <article>
        <header>
          <h3 id="work-dialog-title" aria-live="polite">
            {project.title}
          </h3>
          {zoom ? (
            tools
          ) : (
            <>
              {reader?.share && <ShareStudy key={project.id} id={project.id} />}
              {reader && reader.total > 1 && (
                <div className="study-nav">
                  <button
                    type="button"
                    aria-label="Previous case study"
                    onClick={() => reader.step(-1)}
                  >
                    <ArrowLeft size={17} />
                  </button>
                  <span>
                    {count(reader.index + 1)} / {count(reader.total)}
                  </span>
                  <button type="button" aria-label="Next case study" onClick={() => reader.step(1)}>
                    <ArrowRight size={17} />
                  </button>
                </div>
              )}
            </>
          )}
          <button
            type="button"
            autoFocus
            aria-label="Close project"
            onClick={() => ref.current?.close()}
          >
            <X size={21} />
          </button>
        </header>
        {zoom ? (
          viewer
        ) : (
          <div className="study-layout" data-media={!!pair} key={project.id}>
            <div className="study-intro">
              <div className="study-kicker">
                <span>{study ? 'Case study' : 'Project'}</span>
                {project.category}
              </div>
              {study?.headline && <h4>{study.headline}</h4>}
              <p>{project.detail || project.summary}</p>
            </div>
            <div className="study-evidence">
              {pair && (
                <figure className="study-figure">
                  <div className="study-canvas">
                    {viewer || <p role="status">Screenshot unavailable</p>}
                    {tools}
                  </div>
                  {hasArt && caption && <figcaption>{caption}</figcaption>}
                </figure>
              )}
              <div className="study-meta">
                <Stack project={project} />
                <div className="project-actions">
                  <ProjectLink project={project} includeSource />
                </div>
              </div>
            </div>
            {study && (
              <div className="study-story">
                {chapters.map(
                  ([title, body], i) =>
                    body && (
                      <div key={title} className="study-section">
                        <h5>
                          <span aria-hidden="true">{count(i + 1)}</span>
                          {title}
                        </h5>
                        <p>{body}</p>
                      </div>
                    ),
                )}
              </div>
            )}
          </div>
        )}
      </article>
    </dialog>
  )
}

function Screens({ project }: { project: Project }) {
  const pair = screenshots(project)
  const [broken, setBroken] = useState(false)
  const [hideMobile, setHideMobile] = useState(false)
  if (!pair || broken) return <Monogram project={project} />
  const mobile = pair.mobile && !hideMobile
  return (
    <span className="project-screens" data-paired={Boolean(mobile)}>
      <span className="screen-desktop">
        <img src={pair.desktop} onError={() => setBroken(true)} alt={pair.alt} draggable={false} />
      </span>
      {mobile && (
        <span className="screen-phone">
          <img
            src={pair.mobile}
            onError={() => setHideMobile(true)}
            alt={pair.mobileAlt}
            draggable={false}
          />
        </span>
      )}
      {(pair.key === 'campus' || pair.key === 'wallet') && (
        <span className="screen-label">Sample data</span>
      )}
    </span>
  )
}
type Props = { projects: Project[]; heading: (controls: ReactNode) => ReactNode }
export function Projects({ projects, heading }: Props) {
  const [chosen, choose] = useState('')
  const [dialog, setDialog] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const gesture = useRef<{ x: number; y: number } | null>(null)
  const active = Math.max(
    0,
    projects.findIndex((p) => p.id === chosen),
  )
  const total = projects.length
  const project = projects[active]
  const pair = screenshots(project)
  function move(to: number, focus = false) {
    const next = (to + total) % total
    choose(projects[next].id)
    if (focus) (list.current?.children[next] as HTMLElement)?.focus({ preventScroll: true })
  }
  function keys(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const to: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: total - 1,
    }
    if (!Object.hasOwn(to, e.key)) return
    e.preventDefault()
    move(to[e.key], true)
  }
  useLayoutEffect(() => {
    const rail = list.current
    const node = rail?.children[active] as HTMLElement | undefined
    if (!rail || !node) return
    const reveal = () => {
      const left = node.offsetLeft
      const right = left + node.offsetWidth - rail.clientWidth
      if (left < rail.scrollLeft || right > rail.scrollLeft)
        rail.scrollTo({ left: Math.max(right, Math.min(rail.scrollLeft, left)) })
    }
    reveal()
    const observer = new ResizeObserver(reveal)
    observer.observe(rail)
    return () => observer.disconnect()
  }, [active, total])
  const share = location.pathname.replace(/\/$/, '') !== '/admin'
  const ids = projects.map((p) => p.id).join(',')
  useEffect(() => {
    if (!share) return
    const sync = () => {
      const target = ids.split(',').find((id) => studyLink(id) === location.hash)
      if (target) {
        choose(target)
        document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' })
      }
      setDialog(!!target)
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [ids, share])
  function open() {
    if (share) window.history.pushState({ fromGallery: true }, '', studyLink(project.id))
    setDialog(true)
  }
  function close() {
    setDialog(false)
    if (!share || location.hash !== studyLink(project.id)) return
    if (history.state?.fromGallery) history.back()
    else history.replaceState(null, '', '#projects')
  }
  function step(delta: number) {
    const next = (active + delta + total) % total
    move(next)
    if (share) history.replaceState(history.state, '', studyLink(projects[next].id))
  }
  return (
    <>
      {heading(
        total > 1 && (
          <div className="work-switch">
            <span aria-hidden="true">
              <b>{count(active + 1)}</b> / {count(total)}
            </span>
            <button type="button" aria-label="Previous project" onClick={() => move(active - 1)}>
              <ArrowLeft size={19} />
            </button>
            <button type="button" aria-label="Next project" onClick={() => move(active + 1)}>
              <ArrowRight size={19} />
            </button>
          </div>
        ),
      )}
      <div className="project-feature">
        <button
          type="button"
          className="work-hero"
          aria-label={'Open ' + project.title + ' project details'}
          aria-haspopup="dialog"
          onClick={open}
          data-project={pair?.key}
          onTouchStart={(e) => {
            const t = e.touches[0]
            gesture.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
          }}
          onTouchCancel={() => {
            gesture.current = null
          }}
          onTouchEnd={(e) => {
            if (!gesture.current || total < 2) return
            const { x, y } = gesture.current
            gesture.current = null
            const dx = e.changedTouches[0].clientX - x
            if (
              Math.abs(dx) > 50 &&
              Math.abs(dx) > 1.5 * Math.abs(e.changedTouches[0].clientY - y)
            ) {
              if (e.cancelable) e.preventDefault()
              move(active + (dx < 0 ? 1 : -1))
            }
          }}
        >
          <Screens key={project.id} project={project} />
          <span className="screen-open" aria-hidden="true">
            <Expand size={17} />
          </span>
        </button>
        <div className="project-info" key={project.id}>
          <p className="chapter-label">{project.category}</p>
          <h3>{project.title}</h3>
          <p>{project.summary}</p>
          <Stack project={project} />
          <div className="project-actions">
            <button type="button" onClick={open} aria-haspopup="dialog">
              View details
              <ArrowDownRight size={17} />
            </button>
            <ProjectLink project={project} />
          </div>
        </div>
      </div>
      {total > 1 && (
        <div
          className="project-rail"
          data-many={total > 3}
          ref={list}
          role="group"
          aria-label="Choose project"
        >
          {projects.map((item, i) => (
            <button
              type="button"
              key={item.id}
              aria-label={item.title}
              aria-pressed={i === active}
              tabIndex={i === active ? 0 : -1}
              onKeyDown={keys}
              onClick={() => move(i)}
            >
              <span className="rail-number" aria-hidden="true">
                {count(i + 1)}
              </span>
              <ProjectArt project={item} />
              <span className="rail-title">{item.title}</span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
      <span className="sr" aria-live="polite" aria-atomic="true">
        {active + 1} of {total}. {project.title}
      </span>
      {dialog && (
        <ProjectDialog
          project={project}
          close={close}
          reader={{ share, index: active, total, step }}
        />
      )}
    </>
  )
}

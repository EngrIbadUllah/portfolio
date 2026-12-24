import { useState, useEffect, useRef } from 'react'
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowUp,
  ArrowDown,
  Download,
  Menu,
  X,
  Sun,
  Moon,
  Search,
  Command,
  Globe,
  CornerDownLeft,
  ChevronRight,
} from 'lucide-react'
import { switchTheme } from './theme'
import { Portrait } from './Portrait'
import { Details } from './Details'
import { RecognitionSection, visibleRecognition } from './Recognition'
import { Contact } from './Contact'
import { ToolList } from './Career'
import { mediaUrl, visibleSections, type Portfolio } from './model'
import mark from '../mark.svg'
const cv = '/Ibad_Ullah_CV.pdf'

function LocalTime({ place }: { place: string }) {
  const clock = () =>
    new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZone: 'Asia/Karachi',
    })
  const [now, setNow] = useState(clock)
  useEffect(() => {
    const timer = setInterval(() => setNow(clock()), 1000)
    return () => clearInterval(timer)
  }, [])
  return place ? (
    <span className="where">
      <Globe size={16} />
      {place}
      {/islamabad|pakistan/i.test(place) && <time>{now} PKT</time>}
    </span>
  ) : null
}
function Directory({
  items,
  exit,
}: {
  items: { label: string; href: string; external?: boolean; download?: boolean }[]
  exit: () => void
}) {
  const [search, setSearch] = useState(''),
    [index, setIndex] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const filtered = items.filter((i) => i.label.toLowerCase().includes(search.toLowerCase()))
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    el.querySelector('input')?.focus()
    return () => {
      el.close()
      document.body.style.overflow = old
    }
  }, [])
  useEffect(() => {
    dialog.current?.querySelector('[data-current="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [index])
  return (
    <dialog
      ref={dialog}
      className="jump"
      onClose={exit}
      aria-label="Quick navigation"
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close()
      }}
    >
      <div>
        <label>
          <Search size={19} />
          <input
            type="search"
            placeholder="Find a section or action"
            aria-label="Search commands"
            autoComplete="off"
            value={search}
            onChange={(e) => {
              setIndex(0)
              setSearch(e.target.value)
            }}
            onKeyDown={(e) => {
              if (!filtered.length) return
              if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault()
                setIndex(
                  (index + (e.key === 'ArrowUp' ? -1 : 1) + filtered.length) % filtered.length,
                )
              }
              if (e.key === 'Enter') {
                e.preventDefault()
                dialog.current?.querySelector<HTMLAnchorElement>('[data-current="true"]')?.click()
              }
            }}
          />
          <button type="button" onClick={() => dialog.current?.close()}>
            ESC
          </button>
        </label>
        <div>
          {filtered.map((item, i) => (
            <a
              key={item.href + i}
              href={item.href}
              download={item.download ? 'Portfolio-CV.pdf' : undefined}
              target={item.external ? '_blank' : undefined}
              rel="noreferrer"
              data-current={index === i}
              onClick={() => dialog.current?.close()}
              onMouseMove={() => setIndex(i)}
            >
              {item.external ? <ArrowUpRight /> : <ChevronRight />}
              {item.label}
              <CornerDownLeft />
            </a>
          ))}
          {!filtered.length && <p>No matching actions.</p>}
        </div>
      </div>
    </dialog>
  )
}
export function Site({ content: c, preview = false }: { content: Portfolio; preview?: boolean }) {
  const [light, setLight] = useState(() => {
    try {
      return localStorage.getItem('iu-display-theme-v3') !== 'dark'
    } catch {
      return true
    }
  })
  const [paused, setPaused] = useState(false)
  const [open, setOpen] = useState(false),
    [jump, setJump] = useState(false)
  const [active, setActive] = useState('home')
  const [i, setI] = useState(0)
  const sections = visibleSections(c)
  const recognition = visibleRecognition(c.recognition)
  const nav = [{ id: 'home', label: c.homeLabel }, ...sections]
  const canContact = c.contactVisible && (c.email || c.linkedin || c.github)
  const download = c.cv ? mediaUrl(c.cv) : cv
  const links = canContact
    ? [
        { label: 'GitHub', href: c.github },
        { label: 'LinkedIn', href: c.linkedin },
        { label: 'Email', href: c.email ? 'mailto:' + c.email : '' },
      ].filter((l) => l.href)
    : []
  const commands = [
    ...nav.map((a) => ({ label: a.label, href: '#' + a.id })),
    ...(recognition
      ? [
          { label: recognition.title, href: '#recognition' },
          ...recognition.groups.map((g) => ({ label: g.title, href: '#' + g.id })),
        ]
      : []),
    ...(canContact ? [{ label: c.contactLabel, href: '#contact' }] : []),
    ...(c.cvVisible ? [{ label: c.cvLabel, href: download, download: true }] : []),
    ...links.map((l) => ({ ...l, external: l.label !== 'Email' })),
  ]
  const selectedRole = c.roles[i % Math.max(1, c.roles.length)]
  const role = selectedRole || c.roles[0] || ''
  const showProjects = sections.some((s) => s.id === 'projects')
  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = light ? 'light' : 'dark'
    if (!preview) {
      document.title = c.siteTitle
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', light ? '#f8f9fb' : '#090b10')
      try {
        localStorage.setItem('iu-display-theme-v3', light ? 'light' : 'dark')
      } catch {}
    }
    return () => {
      delete root.dataset.theme
    }
  }, [light, c.siteTitle, preview])
  useEffect(() => {
    if (paused || c.roles.length < 2) return
    const timer = setInterval(() => {
      if (
        !document.hidden &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        scrollY < innerHeight
      )
        setI((k) => (k + 1) % c.roles.length)
    }, 4200)
    return () => clearInterval(timer)
  }, [paused, c.roles])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        setOpen(false)
        setJump(true)
      }
    }
    function close(e: Event) {
      if (!(e.target as Element)?.closest('header')) setOpen(false)
    }
    document.addEventListener('keydown', key)
    document.addEventListener('click', close)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('click', close)
    }
  }, [])
  useEffect(() => {
    const list = [
      ...document.querySelectorAll<HTMLElement>('.site main > section[id],.site footer[id]'),
    ]
    function track() {
      const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4
      const current = list.filter((s) => s.getBoundingClientRect().top < innerHeight * 0.38).at(-1)
      const target = end && list.find((el) => '#' + el.id === location.hash)
      setActive(
        target && target.getBoundingClientRect().top >= -1 ? target.id : current?.id || 'home',
      )
    }
    track()
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('hashchange', track)
    window.addEventListener('resize', track)
    return () => {
      window.removeEventListener('scroll', track)
      window.removeEventListener('hashchange', track)
      window.removeEventListener('resize', track)
    }
  }, [c])
  const social = (
    <div className="outlinks">
      {links.map((l) => (
        <a
          href={l.href}
          key={l.label}
          target={l.label === 'Email' ? undefined : '_blank'}
          rel="noreferrer"
        >
          {l.label}
          <ArrowUpRight />
        </a>
      ))}
    </div>
  )
  const next = sections[0]?.id || (canContact ? 'contact' : '')
  return (
    <div className={'site' + (paused ? ' stopped' : '')}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="mast">
        <div className="wrap topline">
          <a
            className="brand"
            href="#home"
            aria-label={c.name + ' home'}
            onClick={() => setOpen(false)}
          >
            <img src={mark} alt="" />
          </a>
          <nav
            className={
              (open ? 'shown ' : '') +
              (nav.map((n) => n.label).join('').length > 46 ? 'compact' : '')
            }
            id="nav"
            aria-label="Main"
          >
            {nav.map((s, index) => (
              <a
                key={s.id}
                href={'#' + s.id}
                aria-current={active === s.id ? 'location' : undefined}
                onClick={() => setOpen(false)}
              >
                <small>0{index + 1}</small>
                {s.label}
              </a>
            ))}
          </nav>
          <div className={canContact && c.contactLabel.length > 11 ? 'tools extended' : 'tools'}>
            <button
              type="button"
              className="kbd"
              onClick={() => setJump(true)}
              aria-label="Quick navigation"
              title="Quick navigation (Ctrl + K)"
            >
              {/Mac|iPhone|iPad/i.test(navigator.platform) ? (
                <Command size={14} />
              ) : (
                <span className="ctrl">Ctrl</span>
              )}{' '}
              K
            </button>
            <button
              className="iconbtn"
              aria-label={'Use ' + (light ? 'dark' : 'light') + ' theme'}
              onClick={(event) =>
                switchTheme(event.currentTarget, () => setLight((value) => !value), paused)
              }
            >
              {light ? <Moon /> : <Sun />}
            </button>
            {canContact && (
              <a className="talk" href="#contact" onClick={() => setOpen(false)}>
                {c.contactLabel} <ArrowUpRight />
              </a>
            )}
            <button
              id="menu"
              className="iconbtn"
              aria-label={open ? 'Close navigation' : 'Open navigation'}
              aria-expanded={open}
              aria-controls="nav"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main id="main">
        <section id="home" className="with-portrait" aria-labelledby="name">
          <div className="wrap hero">
            <div className="copy">
              <div className="identity-row">
                <LocalTime place={c.location} />
              </div>
              <h1 id="name" className={c.name.length > 13 ? 'long-name' : ''}>
                {c.name}
                {c.name.trim() && !/[.!?…]$/.test(c.name.trim()) && <span>.</span>}
              </h1>
              <div className="role" aria-label={c.roles.join(', ')}>
                <span key={role}>{role}</span>
                <i />
              </div>
              <p className="intro">{c.intro}</p>
              <div className="hero-cta">
                {showProjects && (
                  <a className="work-link" href="#projects">
                    {c.workLabel} <ArrowDownRight />
                  </a>
                )}
                {c.cvVisible && (
                  <a
                    className="cv-link"
                    href={download}
                    download={c.name.replace(/\s+/g, '-') + '-CV.pdf'}
                  >
                    {c.cvLabel} <Download />
                  </a>
                )}
              </div>
            </div>
            <Portrait
              key={c.scene}
              content={c}
              light={light}
              paused={paused}
              setPaused={setPaused}
            />
          </div>
          <div className="wrap hero-edge">
            {social}
            {next && (
              <a className="scroll" href={'#' + next}>
                <ArrowDown size={14} /> Scroll to explore
              </a>
            )}
            <span className="edition" aria-hidden="true">
              PORTFOLIO <span>/</span> {new Date().getFullYear()}
            </span>
          </div>
        </section>
        <Details content={c} cv={download} />
        {recognition && <RecognitionSection data={recognition} index={sections.length + 2} />}
        {c.techVisible && !!c.technologies.length && !sections.some((s) => s.id === 'skills') && (
          <div className="wrap tech-fallback" aria-label="Technologies">
            <ToolList items={c.technologies} icon="highlight" />
          </div>
        )}
      </main>
      <footer id="contact">
        <div className="wrap">
          {canContact && (
            <Contact
              content={c}
              index={sections.length + 2 + (recognition ? 1 : 0)}
              preview={preview}
            />
          )}
          <div className="foot">
            <span>
              © {new Date().getFullYear()} {c.footerName}
            </span>

            <a href="#home">
              Back to top <ArrowUp size={15} />
            </a>
          </div>
        </div>
      </footer>
      {jump && <Directory items={commands} exit={() => setJump(false)} />}
    </div>
  )
}

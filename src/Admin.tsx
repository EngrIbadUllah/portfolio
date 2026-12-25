import { useEffect, useState, useRef, type FormEvent, type ReactNode } from 'react'
import {
  ChartColumn,
  Award,
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Save,
  LockKeyhole,
  LogOut,
  LayoutDashboard,
  PanelTop,
  BriefcaseBusiness,
  GraduationCap,
  Layers,
  UserRound,
  FolderOpen,
  Images,
  Mail,
  Inbox as InboxIcon,
  History,
  SlidersHorizontal,
  Undo2,
  Redo2,
  ChevronRight,
  Menu,
  X,
  Plus,
  Check,
  Camera,
  FileText,
  SquareArrowOutUpRight,
  ShieldCheck,
} from 'lucide-react'
import {
  request,
  mediaUrl,
  references,
  emptyRecognition,
  visibleSections,
  type Snapshot,
  type Portfolio,
  type Media,
} from './model'
import { Site } from './Site'
import { ProjectArt } from './Projects'
import { ListsEditor } from './ListsEditor'
import { RecognitionEditor } from './RecognitionEditor'
import { Analytics } from './Analytics'
import { HomeSharing } from './SharingFields'
import { Library } from './Library'
import { Assets } from './Assets'
import { Fields } from './Fields'
import { Inbox } from './Inbox'
import mark from '../mark.svg'
import './admin.css'

const profile = '/ibad.png'
const routes = [
  ['overview', 'Overview', LayoutDashboard, 'Your portfolio at a glance.'],
  ['analytics', 'Analytics', ChartColumn, 'Visits, project views and traffic sources.'],
  ['messages', 'Messages', InboxIcon, 'Private messages from your contact form.'],
  ['home', 'Home', PanelTop, 'Choose a portrait background and edit your introduction and roles.'],
  [
    'projects',
    'Projects',
    FolderOpen,
    'Manage case studies, cover images, technologies and links.',
  ],
  [
    'about',
    'About & education',
    GraduationCap,
    'Edit your story, interests and academic background.',
  ],
  [
    'experience',
    'Experience',
    BriefcaseBusiness,
    'Organize your professional roles and responsibilities.',
  ],
  ['skills', 'Skills', Layers, 'Manage your skill groups and technology strip.'],
  [
    'recognition',
    'Recognition',
    Award,
    'Manage achievements, certificates and client testimonials.',
  ],
  ['contact', 'Contact & footer', Mail, 'Choose how visitors can reach you.'],
  [
    'assets',
    'Portrait & CV',
    UserRound,
    'Choose your homepage photo, adjust its framing and replace the CV.',
  ],
  ['library', 'Media library', Images, 'Upload, reuse and manage photos and PDF files.'],
  [
    'layout',
    'Layout & navigation',
    SlidersHorizontal,
    'Reorder or hide sections, edit navigation and manage page metadata.',
  ],
  [
    'versions',
    'Version history',
    History,
    'Load a previous save into the editor. Your live site stays unchanged until you save.',
  ],
  ['security', 'Account', ShieldCheck, 'Manage access to your portfolio.'],
] as const
type Page = (typeof routes)[number][0]
type Pick = { kind: 'photo' | 'cv' | 'certificate'; select: (id: string) => void }
type Session = { configured: boolean; snapshot?: Snapshot }
const friendlyDate = (snap: Snapshot) =>
  snap.savedAt
    ? new Date(snap.savedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
    : snap.revision
      ? 'Earlier version'
      : 'Original portfolio'
function Login({ onLogin }: { onLogin: (s: Snapshot) => void }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const password = form.get('password')
    if (pending) return
    setError('')
    setPending(true)
    try {
      onLogin(await request<Snapshot>('login', { password }))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setPending(false)
    }
  }
  return (
    <main className="studio auth">
      <div className="auth-art">
        <a href="/">
          <img src={mark} alt="Home" /> Studio
        </a>
        <div>
          <small>PORTFOLIO / ADMIN</small>
          <strong>
            Portfolio
            <br />
            studio<span>.</span>
          </strong>
        </div>
        <span>ibadullah.tech</span>
      </div>
      <form method="post" onSubmit={submit} className="login-form">
        <a href="/" className="return">
          <ArrowLeft /> Portfolio
        </a>
        <LockKeyhole size={26} />
        <h1>Sign in</h1>
        <p>Use your admin password to open the editor.</p>
        <label>
          Password
          <input
            type="password"
            name="password"
            minLength={12}
            maxLength={128}
            placeholder="12 characters or more"
            required
            autoComplete="current-password"
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="btn primary" disabled={pending}>
          {pending ? 'Please wait…' : 'Sign in'}
          <ArrowUpRight />
        </button>
      </form>
    </main>
  )
}

function Account() {
  const [busy, setBusy] = useState(false),
    [note, setNote] = useState(''),
    [err, setErr] = useState('')
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget,
      fields = new FormData(form)
    setErr('')
    setNote('')
    if (fields.get('password') !== fields.get('repeat'))
      return setErr('The new passwords do not match.')
    setBusy(true)
    try {
      await request('password', {
        current: fields.get('current'),
        password: fields.get('password'),
      })
      form.reset()
      setNote('Password changed. Other sessions have been signed out.')
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form method="post" className="panel security" onSubmit={save}>
      <h2>Change password</h2>
      <p className="hint">Use 12 to 128 characters. Saving signs out other sessions.</p>
      {['Current password', 'New password', 'Confirm new password'].map((t, i) => (
        <label key={t}>
          {t}
          <input
            name={['current', 'password', 'repeat'][i]}
            type="password"
            required
            minLength={12}
            maxLength={128}
            autoComplete={i ? 'new-password' : 'current-password'}
          />
        </label>
      ))}
      <button className="btn primary" disabled={busy}>
        {busy ? 'Changing…' : 'Change password'}
      </button>
      {err && <p role="alert">{err}</p>}
      {note && <p role="status">{note}</p>}
    </form>
  )
}
function Modal({
  close,
  title,
  children,
}: {
  close: () => void
  title: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!,
      old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    el.showModal()
    return () => {
      document.body.style.overflow = old
      el.close()
    }
  }, [])
  return (
    <dialog
      className="picker"
      ref={ref}
      aria-labelledby="picker-title"
      onClose={close}
      onClick={(e) => {
        if (e.currentTarget === e.target) ref.current?.close()
      }}
    >
      <div>
        <div className="row">
          <h2 id="picker-title">{title}</h2>
          <button className="iconbtn" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
function Overview({
  c,
  go,
  media,
  preview,
}: {
  c: Portfolio
  go: (p: Page) => void
  media: Media[]
  preview: () => void
}) {
  const shown = visibleSections(c)
  const portrait = c.portrait ? mediaUrl(c.portrait) : profile
  return (
    <>
      <div className="dash">
        <div className="dash-cover">
          <div className="mesh" />
          {c.portraitVisible && (
            <img
              src={portrait}
              alt=""
              style={{ objectPosition: c.portraitX + '% ' + c.portraitY + '%' }}
            />
          )}
          <div className="dash-text">
            <small>Home / {c.scene}</small>
            <strong>{c.name}</strong>
            <span>{c.roles.filter(Boolean).join(' · ')}</span>
            <button className="btn" onClick={() => go('home')}>
              Edit home <ArrowUpRight />
            </button>
          </div>
        </div>
        <section className="panel structure">
          <div className="row">
            <h2>Page sections</h2>
            <button onClick={() => go('layout')}>Manage</button>
          </div>
          {c.sections.map((s, i) => (
            <button key={s.id} onClick={() => go(s.id as Page)}>
              <small>0{i + 1}</small>
              <span>{s.label || s.id}</span>
              {shown.includes(s) ? <Eye aria-label="Visible" /> : <EyeOff aria-label="Hidden" />}
              <ChevronRight />
            </button>
          ))}
        </section>
      </div>
      <div className="shortcuts">
        {(
          [
            [
              Camera,
              'Portrait',
              'assets',
              c.portraitVisible ? (c.portrait ? 'Custom photo' : 'Original photo') : 'Hidden',
            ],
            [
              FileText,
              'CV download',
              'assets',
              c.cvVisible ? (c.cv ? 'Custom PDF' : 'Built-in PDF') : 'Hidden',
            ],
            [
              Images,
              'Media library',
              'library',
              media.length + ' upload' + (media.length === 1 ? '' : 's'),
            ],
          ] as const
        ).map(([Icon, name, key, value]) => (
          <button key={name} onClick={() => go(key)}>
            <Icon />
            <span>
              {name}
              <small>{value}</small>
            </span>
            <ChevronRight />
          </button>
        ))}
      </div>
      <section className="overview-work">
        <div className="row">
          <h2>
            Projects <span>{c.projects.length}</span>
          </h2>
          <button onClick={() => go('projects')}>
            Manage projects <ArrowUpRight size={15} />
          </button>
        </div>
        <div>
          {c.projects.slice(0, 3).map((p) => (
            <button key={p.id} onClick={() => go('projects')}>
              <ProjectArt project={p} />
              <span>
                {p.title || 'Untitled'}
                {!p.visible && <EyeOff size={14} />}
              </span>
            </button>
          ))}
          {!c.projects.length && (
            <button className="btn" onClick={() => go('projects')}>
              <Plus />
              Create your first project
            </button>
          )}
        </div>
      </section>
      <button className="btn mobile-preview" onClick={preview}>
        <Eye />
        Preview portfolio
      </button>
    </>
  )
}
function secureDraft(c: Portfolio): Portfolio {
  const url = (v: string) => {
    try {
      return new URL(v).protocol === 'https:' ? v : ''
    } catch {
      return ''
    }
  }
  return {
    ...c,
    recognition: c.recognition && {
      ...c.recognition,
      groups: c.recognition.groups.map((g) => ({
        ...g,
        items: g.items.map((item) => ({ ...item, url: url(item.url) })),
      })),
    },
    github: url(c.github),
    linkedin: url(c.linkedin),
    projects: c.projects.map((p) => ({ ...p, url: url(p.url), source: url(p.source) })),
  }
}
function Editor({ initial, logout }: { initial: Snapshot; logout: () => void }) {
  const [stored, setStored] = useState(initial),
    [draft, setDraft] = useState(initial.content)
  const [past, setPast] = useState<Portfolio[]>([]),
    [future, setFuture] = useState<Portfolio[]>([])
  const [media, setMedia] = useState<Media[]>([]),
    [versions, setVersions] = useState<Snapshot[]>([])
  const [picker, setPicker] = useState<Pick>(),
    [page, setPage] = useState<Page>('overview'),
    [menu, setMenu] = useState(false)
  const [error, setError] = useState(''),
    [notice, setNotice] = useState(''),
    [busy, setBusy] = useState(false),
    [preview, setPreview] = useState(false)
  const [ready, setReady] = useState(false)
  const last = useRef(0),
    scroll = useRef(0),
    dirty = JSON.stringify(stored.content) !== JSON.stringify(draft)
  const route = routes.find((r) => r[0] === page)!
  const message = (e: unknown) => setError((e as Error).message || 'Please try again.')
  function load() {
    setError('')
    Promise.all([request<Media[]>('media'), request<Snapshot[]>('history')])
      .then(([files, history]) => {
        setMedia(files)
        setVersions(history)
        setReady(true)
      })
      .catch(message)
  }
  useEffect(load, [])
  useEffect(() => {
    if (!dirty) return
    function prevent(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', prevent)
    return () => window.removeEventListener('beforeunload', prevent)
  }, [dirty])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 5000)
    return () => clearTimeout(timer)
  }, [notice])
  function go(next: Page) {
    setPage(next)
    setMenu(false)
    setError('')
    last.current = 0
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function update(patch: Partial<Portfolio>) {
    if (busy) return
    const now = Date.now()
    if (now - last.current > 480 || Object.values(patch).some((v) => typeof v !== 'string'))
      setPast((list) => [...list.slice(-59), draft])
    last.current = now
    setFuture([])
    setError('')
    setNotice('')
    setDraft((d) => ({ ...d, ...patch }))
  }
  function safeRestore(d: Portfolio) {
    const has = (id: string) => !id || media.some((f) => f.id === id)
    if ([...references(d)].every(has)) return d
    setNotice('Some files were deleted. Check your photos, documents and CV before saving.')
    return {
      ...d,
      recognition: d.recognition && {
        ...d.recognition,
        groups: d.recognition.groups.map((g) => ({
          ...g,
          items: g.items.map((item) => (has(item.asset) ? item : { ...item, asset: '' })),
        })),
      },
      portrait: has(d.portrait) ? d.portrait : '',
      cv: has(d.cv) ? d.cv : '',
      ...(!has(d.shareImage || '') && { shareImage: '', shareAlt: '' }),
      projects: d.projects.map((project) => {
        const p =
          project.page?.image && !has(project.page.image)
            ? { ...project, page: { ...project.page, image: '', alt: '' } }
            : project
        if (!has(p.image)) return { ...p, image: '', alt: '', mobileImage: '', mobileAlt: '' }
        return has(p.mobileImage) ? p : { ...p, mobileImage: '', mobileAlt: '' }
      }),
    }
  }
  function step(back: boolean) {
    const list = back ? past : future,
      to = list.at(-1)
    if (!to) return
    last.current = 0
    setNotice('')
    setError('')
    setDraft(safeRestore(to))
    ;(back ? setPast : setFuture)(list.slice(0, -1))
    ;(back ? setFuture : setPast)((items) => [...items, draft])
  }
  function enter() {
    scroll.current = window.scrollY
    if (page === 'recognition') {
      const group = document.querySelector<HTMLElement>(
        '.re-editor [role="tab"][aria-selected="true"]',
      )?.dataset.group
      if (group) history.replaceState(history.state, '', '#' + group)
      requestAnimationFrame(() =>
        document.getElementById('recognition')?.scrollIntoView({ behavior: 'instant' }),
      )
    }
    setPreview(true)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function leave() {
    setPreview(false)
    window.history.replaceState(null, '', location.pathname)
    requestAnimationFrame(() => window.scrollTo({ top: scroll.current, behavior: 'instant' }))
  }
  async function save() {
    if (!dirty || busy || !ready) return
    setBusy(true)
    setNotice('')
    setError('')
    try {
      const result = await request<Snapshot>('save', { revision: stored.revision, content: draft })
      setVersions([stored, ...versions].slice(0, 8))
      setStored(result)
      setDraft(result.content)
      setPast([])
      setFuture([])
      setNotice('Your changes are live.')
      last.current = 0
    } catch (e) {
      message(e)
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
        if (preview) leave()
        else setMenu(false)
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        if (!preview && !picker) void save()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  async function signOut() {
    if (dirty && !confirm('Discard unsaved edits and sign out?')) return
    try {
      await request('logout', {})
      logout()
    } catch (e) {
      message(e)
    }
  }
  const choose = (kind: Pick['kind'], select: Pick['select']) =>
    setPicker({
      kind,
      select: (id) => {
        select(id)
        setPicker(undefined)
      },
    })
  const libraryProps = { media, setMedia, draft, saved: stored.content, update }
  return (
    <>
      {' '}
      {preview && (
        <>
          <Site content={secureDraft(draft)} preview />
          <button className="btn primary preview-exit" onClick={leave}>
            <ArrowLeft /> Back to editor
          </button>
        </>
      )}
      <div className="studio editor" hidden={preview}>
        {menu && (
          <button aria-label="Close menu" className="shade" onClick={() => setMenu(false)} />
        )}
        <aside className={'rail' + (menu ? ' is-open' : '')}>
          <button className="studio-logo" onClick={() => go('overview')}>
            <img src={mark} alt="" />
            Studio
          </button>
          <nav aria-label="Portfolio administration">
            {routes.map(([id, label, Icon]) => (
              <div key={id}>
                {id === 'home' && <small>Content</small>}
                {id === 'assets' && <small>Media</small>}
                {id === 'layout' && <small>Settings</small>}
                <button onClick={() => go(id)} aria-current={page === id ? 'page' : undefined}>
                  <Icon />
                  {label}
                  {id === 'projects' && <span>{draft.projects.length}</span>}
                </button>
              </div>
            ))}
          </nav>
          <div className="identity">
            <img src={draft.portrait ? mediaUrl(draft.portrait) : profile} alt="" />
            <span>
              {stored.content.name}
              <small>Administrator</small>
            </span>
            <button
              className="iconbtn"
              disabled={busy}
              onClick={signOut}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut />
            </button>
          </div>
        </aside>
        <div className="workspace">
          <div className="toolbar">
            <button
              className="iconbtn open-rail"
              onClick={() => setMenu(!menu)}
              aria-expanded={menu}
              aria-label="Open editor menu"
            >
              <Menu />
            </button>
            <a href="/" target="_blank" rel="noopener" title="View saved site">
              View site
              <SquareArrowOutUpRight size={14} />
            </a>
            <span className={'state' + (dirty ? ' unsaved' : '')}>
              {dirty ? 'Unsaved changes' : 'Published'}
            </span>
            <button
              className="iconbtn"
              title="Undo"
              aria-label="Undo"
              disabled={!past.length || busy}
              onClick={() => step(true)}
            >
              <Undo2 />
            </button>
            <button
              className="iconbtn"
              title="Redo"
              aria-label="Redo"
              disabled={!future.length || busy}
              onClick={() => step(false)}
            >
              <Redo2 />
            </button>
            <button className="btn" onClick={enter} disabled={busy}>
              <Eye /> Preview
            </button>
            <button className="btn primary" disabled={busy || !dirty || !ready} onClick={save}>
              <Save />
              {busy ? 'Saving…' : 'Save'}
              <span>changes</span>
            </button>
          </div>
          <main>
            <div className="heading">
              <div>
                <h1>{page === 'overview' ? 'Portfolio overview' : route[1]}</h1>
                <p>{route[3]}</p>
              </div>
              {dirty && (
                <button
                  className="discard"
                  disabled={busy}
                  onClick={() => {
                    if (confirm('Discard all changes since your last save?')) {
                      setDraft(stored.content)
                      setPast([])
                      setFuture([])
                      setError('')
                    }
                  }}
                >
                  Discard changes
                </button>
              )}
            </div>
            {error && (
              <div className="problem" role="alert">
                {error}
                <button onClick={() => setError('')} aria-label="Dismiss error">
                  <X size={17} />
                </button>
              </div>
            )}
            {notice && (
              <div role="status" className="toast">
                <Check size={17} />
                {notice}
              </div>
            )}
            {!ready ? (
              error ? (
                <button className="btn" onClick={load}>
                  Retry
                </button>
              ) : (
                <p>Opening editor…</p>
              )
            ) : (
              <fieldset disabled={busy} key={page}>
                {page === 'overview' && (
                  <Overview c={draft} go={go} media={media} preview={enter} />
                )}
                {['projects', 'experience', 'skills'].includes(page) && (
                  <ListsEditor
                    saved={stored.content}
                    section={page as 'projects' | 'experience' | 'skills'}
                    content={draft}
                    update={update}
                    choosePhoto={(fn) => choose('photo', fn)}
                  />
                )}
                {['home', 'about', 'contact', 'layout', 'skills'].includes(page) && (
                  <Fields page={page} content={draft} update={update} />
                )}
                {page === 'analytics' && <Analytics content={draft} update={update} />}
                {page === 'layout' && (
                  <HomeSharing
                    content={draft}
                    update={update}
                    choosePhoto={(fn) => choose('photo', fn)}
                  />
                )}
                {page === 'recognition' && (
                  <RecognitionEditor
                    value={draft.recognition ?? emptyRecognition()}
                    change={(recognition) => update({ recognition })}
                    choose={choose}
                    media={media}
                  />
                )}
                {page === 'assets' && (
                  <Assets content={draft} media={media} update={update} choose={choose} />
                )}
                {page === 'library' && <Library {...libraryProps} />}
                {page === 'versions' && (
                  <section className="panel versions">
                    <h2>Saved versions</h2>
                    <p className="hint">The eight most recent previous saves are available here.</p>
                    {[stored, ...versions].map((v, i) => (
                      <div className="row" key={v.revision}>
                        <div>
                          <strong>
                            {v.revision ? 'Version ' + v.revision : 'Original portfolio'}
                          </strong>
                          <p className="hint">
                            {friendlyDate(v)} · {v.content.projects.length} projects
                          </p>
                        </div>
                        {i === 0 ? (
                          <small>Current</small>
                        ) : (
                          <button
                            className="btn"
                            onClick={() => {
                              if (
                                !dirty ||
                                confirm('Replace the current draft with this version?')
                              ) {
                                update(v.content)
                                setNotice('Version loaded. Preview it before saving.')
                                setDraft(safeRestore(v.content))
                              }
                            }}
                          >
                            Load draft
                          </button>
                        )}
                      </div>
                    ))}
                  </section>
                )}
                {page === 'messages' && <Inbox />}
                {page === 'security' && <Account />}
              </fieldset>
            )}
          </main>
        </div>
        {picker && (
          <Modal
            title={
              picker.kind === 'photo'
                ? 'Choose a photo'
                : picker.kind === 'certificate'
                  ? 'Choose an image or PDF'
                  : 'Choose a CV'
            }
            close={() => setPicker(undefined)}
          >
            <Library {...libraryProps} picker={picker} />
          </Modal>
        )}
      </div>
    </>
  )
}
export default function Admin() {
  const [session, setSession] = useState<Session>(),
    [error, setError] = useState('')
  useEffect(() => {
    document.title = 'Portfolio Studio'
    request<Session>('session')
      .then(setSession)
      .catch((e) => setError(e.message))
  }, [])
  if (!session) return <div className="loading">{error || 'Opening editor…'}</div>
  if (session.configured === false)
    return (
      <div className="loading" role="alert">
        Studio is awaiting configuration. Please try again later.
      </div>
    )
  if (!session.snapshot)
    return <Login onLogin={(snapshot) => setSession({ configured: true, snapshot })} />
  return <Editor initial={session.snapshot} logout={() => setSession({ configured: true })} />
}

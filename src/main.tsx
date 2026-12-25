import { createRoot, hydrateRoot } from 'react-dom/client'
import { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react'
import { Site } from './Site'
import { screenshots } from './screenshots'
import { recordView } from './recordView'
import { siteOrigin } from './publication.mjs'
import { request, projectPath, type Snapshot } from './model'
import './style.css'
import './portrait.css'
import './sections.css'
import './home.css'
import './projects.css'
import './about.css'
import './career.css'
import './contact.css'
import './recognition.css'
import './project-page.css'

const Admin = lazy(() => import('./Admin'))

function initialPortfolio(): Snapshot | null {
  const embedded = document.getElementById('site-data')?.textContent
  if (!embedded) return null
  try {
    const data = JSON.parse(embedded)
    return data?.content ? data : null
  } catch {
    return null
  }
}

function PortfolioPage() {
  const [snapshot, setSnapshot] = useState(initialPortfolio)
  const [failed, setFailed] = useState(false)
  const ready = snapshot !== null
  useEffect(() => {
    if (snapshot) recordView(snapshot.content)
  }, [snapshot])
  useLayoutEffect(() => {
    const id = location.hash.slice(1)
    if (ready && id && !window.scrollY)
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [ready])
  useEffect(() => {
    let active = true
    async function sync() {
      try {
        const data = await request<Snapshot>('portfolio')
        if (active) setSnapshot((prev) => (!prev || data.revision > prev.revision ? data : prev))
      } catch {
        if (active && !ready) setFailed(true)
      }
    }
    if (!ready) void sync()
    window.addEventListener('focus', sync)
    return () => {
      active = false
      window.removeEventListener('focus', sync)
    }
  }, [ready])
  if (!snapshot)
    return (
      <div className="loading" role="status">
        {failed ? (
          <button className="btn primary" onClick={() => location.reload()}>
            Retry loading portfolio
          </button>
        ) : (
          'Loading portfolio…'
        )}
      </div>
    )
  return <Site content={snapshot.content} />
}

const admin = location.pathname.replace(/\/$/, '') === '/admin'
const root = document.getElementById('root')!
const path = location.pathname.replace(/\/$/, '')
if (path.startsWith('/projects/')) {
  const content = initialPortfolio()?.content
  const project = content?.projects.find((p) => projectPath(p) === path)
  if (content && project) {
    recordView(content, 'project:' + project.id)
    // The case study remains readable even if a client chunk is unavailable.
    void import('./ProjectPage').then(({ ProjectPage }) =>
      hydrateRoot(
        root,
        <ProjectPage
          content={content}
          project={project}
          cover={screenshots(project)}
          canonical={siteOrigin + path}
        />,
      ),
    )
  } else {
    createRoot(root).render(<a href="/#projects">Back to projects</a>)
  }
} else
  createRoot(root).render(
    admin ? (
      <Suspense fallback={<div className="loading">Opening editor…</div>}>
        <Admin />
      </Suspense>
    ) : (
      <PortfolioPage />
    ),
  )

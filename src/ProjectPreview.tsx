import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { ProjectPage } from './ProjectPage'
import { screenshots } from './screenshots'
import type { Portfolio, Project } from './model'

export function ProjectPreview({
  project,
  content,
  close,
}: {
  project: Project
  content: Portfolio
  close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    el.showModal()
    return () => {
      el.close()
      document.body.style.overflow = old
    }
  }, [])
  const draft = { ...project, visible: true, title: project.title.trim() || 'Untitled project' }
  return (
    <dialog
      className="project-preview"
      aria-label="Project page preview"
      ref={dialog}
      onClose={(event) => {
        if (event.target === event.currentTarget) close()
      }}
      onClick={(e) => {
        if ((e.target as Element).closest('a')) e.preventDefault()
      }}
    >
      <button type="button" className="btn primary preview-exit" onClick={close}>
        <X size={16} /> Back to editor
      </button>
      <ProjectPage
        content={{
          ...content,
          projects: content.projects.map((p) => (p.id === draft.id ? draft : p)),
        }}
        project={draft}
        cover={screenshots(draft)}
        canonical=""
      />
    </dialog>
  )
}

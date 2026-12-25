import { useRef, useState, type Dispatch, type SetStateAction } from 'react'
import {
  ArrowUpRight,
  Check,
  CircleAlert,
  Download,
  FileText,
  Image as Photo,
  ImageOff,
  LoaderCircle,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { mediaUrl, references, request, uploadMedia, type Media, type Portfolio } from './model'
import './library.css'

type Kind = 'photo' | 'cv'
type LibraryProps = {
  media: Media[]
  setMedia: Dispatch<SetStateAction<Media[]>>
  draft: Portfolio
  saved: Portfolio
  update: (patch: Partial<Portfolio>) => void
  picker?: { kind: Kind | 'certificate'; select: (id: string) => void }
}

const formats = { photo: ['image/jpeg', 'image/png', 'image/webp'], cv: ['application/pdf'] }
const kindOf = (file: Media | File): Kind => (file.type === 'application/pdf' ? 'cv' : 'photo')
const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const size = (bytes: number) =>
  bytes < 1048576
    ? Math.max(1, Math.round(bytes / 1024)) + ' KB'
    : (bytes / 1048576).toFixed(1) + ' MB'

function locationOf(content: Portfolio, id: string) {
  const used: string[] = []
  if (content.portrait === id) used.push('Portrait')
  if (content.shareImage === id) used.push('Homepage sharing image')
  if (content.cv === id) used.push('CV')
  for (const project of content.projects)
    if (project.image === id || project.mobileImage === id || project.page?.image === id)
      used.push(project.title || 'Untitled project')
  for (const group of content.recognition?.groups ?? [])
    for (const item of group.items)
      if (item.asset === id) used.push(group.title + ' · ' + (item.title || 'Draft'))
  return used.join(', ')
}

function Thumbnail({ file }: { file: Media }) {
  const [broken, setBroken] = useState(false)
  return (
    <span className="lib-thumb">
      {kindOf(file) === 'cv' ? (
        <span className="lib-sheet" aria-hidden="true">
          <FileText size={36} strokeWidth={1.4} />
          <b>PDF</b>
        </span>
      ) : broken ? (
        <span className="lib-missing">
          <ImageOff size={20} /> Preview unavailable
        </span>
      ) : (
        <img src={mediaUrl(file.id)} loading="lazy" alt="" onError={() => setBroken(true)} />
      )}
    </span>
  )
}

export function Library({ media, setMedia, draft, saved, update, picker }: LibraryProps) {
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Kind | 'all'>('all')
  const [hover, setHover] = useState(false)
  const [progress, setProgress] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [deleting, setDeleting] = useState('')
  const [confirmId, setConfirmId] = useState('')
  const busy = !!(progress || deleting)
  const kind = picker?.kind === 'certificate' ? undefined : picker?.kind
  const accept = kind ? formats[kind] : [...formats.photo, ...formats.cv]
  const photos = media.filter((m) => kindOf(m) === 'photo').length
  const groups = [
    ['all', 'All files', media.length],
    ['photo', 'Photos', photos],
    ['cv', 'PDFs', media.length - photos],
  ] as const
  const selected = kind || filter
  const matching = media.filter((file) => selected === 'all' || kindOf(file) === selected)
  const files = matching.filter((file) =>
    file.name.toLowerCase().includes(query.trim().toLowerCase()),
  )
  const used = new Set([...references(draft), ...references(saved)])

  function clearNotice() {
    setConfirmId('')
    setMessage('')
    setErrors([])
  }
  async function upload(batch: File[]) {
    if (busy || !batch.length) return
    clearNotice()
    const issues: string[] = []
    let done = 0
    // Send each file separately so a failed file never blocks the rest of the batch.
    for (const [i, file] of batch.entries()) {
      const label = 'Uploading ' + (i + 1) + ' of ' + batch.length + ' · ' + file.name
      setProgress(label)
      const limit = kindOf(file) === 'cv' ? 12 : 8
      try {
        if (!accept.includes(file.type))
          throw new Error(
            kind === 'cv'
              ? 'Choose a PDF for the CV.'
              : kind === 'photo'
                ? 'Choose a JPEG, PNG or WebP image.'
                : 'Choose a JPEG, PNG, WebP or PDF file.',
          )
        if (!file.size) throw new Error('This file is empty.')
        if (file.size > limit * 1024 * 1024)
          throw new Error('Choose a file up to ' + limit + ' MB.')
        const item = await uploadMedia(file, (part, parts) =>
          setProgress(label + ' · Part ' + part + ' of ' + parts),
        )
        // Keep completed uploads even if the owner closes the picker during the batch.
        setMedia((current) => [item, ...current.filter((m) => m.id !== item.id)])
        done++
      } catch (error) {
        issues.push(
          file.name +
            ' — ' +
            (error instanceof Error ? error.message : 'Upload failed. Please try again.'),
        )
      }
    }
    if (done) {
      setFilter('all')
      setQuery('')
      setMessage(
        (done === 1 ? '1 file' : done + ' files') +
          ' added.' +
          (picker ? ' Select a file below to use it.' : ''),
      )
    }
    setErrors(issues)
    setProgress('')
  }
  async function remove(file: Media) {
    if (busy || used.has(file.id) || confirmId !== file.id) return
    clearNotice()
    setDeleting(file.id)
    try {
      await request<{ ok: true }>('media/delete', { id: file.id })
      setMedia((current) => current.filter((item) => item.id !== file.id))
      setMessage(file.name + ' was deleted.')
    } catch (error) {
      setErrors([
        error instanceof Error ? error.message : 'Could not delete the file. Please try again.',
      ])
    } finally {
      setDeleting('')
    }
  }
  function apply(file: Media) {
    clearNotice()
    const cv = kindOf(file) === 'cv'
    if (cv) update({ cv: file.id, cvVisible: true })
    else if (draft.portrait === file.id) update({ portraitVisible: true })
    else
      update({
        portrait: file.id,
        portraitAlt: 'Portrait of ' + (draft.name.trim() || 'Profile'),
        portraitVisible: true,
        portraitX: 50,
        portraitY: 38,
        portraitZoom: 100,
      })
    setMessage(
      (cv ? 'CV' : 'Portrait') +
        ' updated in your draft. Save your changes to update the portfolio.',
    )
  }

  return (
    <div className={'library' + (picker ? ' lib-picker' : '')}>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept.join(',')}
        multiple
        aria-label={
          kind === 'cv' ? 'Upload PDFs' : kind === 'photo' ? 'Upload photos' : 'Upload files'
        }
        onChange={(event) => {
          const field = event.currentTarget
          void upload(Array.from(field.files || []))
          field.value = ''
        }}
      />
      <button
        type="button"
        className={'lib-drop' + (hover ? ' drag' : '')}
        aria-disabled={busy}
        aria-busy={!!progress}
        onClick={() => {
          if (!busy) input.current?.click()
        }}
        onDragOver={(event) => {
          event.preventDefault()
          event.dataTransfer.dropEffect = busy ? 'none' : 'copy'
          setHover(!busy)
        }}
        onDragLeave={() => setHover(false)}
        onDrop={(event) => {
          event.preventDefault()
          setHover(false)
          void upload(Array.from(event.dataTransfer.files))
        }}
      >
        <span className="lib-glyph" aria-hidden="true">
          {kind === 'cv' ? <FileText /> : <Photo />}
        </span>
        <span className="lib-prompt">
          <strong>
            {hover
              ? 'Release to upload'
              : kind === 'photo'
                ? 'Drop photos here'
                : kind === 'cv'
                  ? 'Drop your CV here'
                  : 'Drop images or PDFs here'}
          </strong>
          <span>
            {kind !== 'cv' ? 'JPEG, PNG or WebP up to 8 MB' : ''}
            {!kind && ' · '}
            {kind !== 'photo' ? 'PDF up to 12 MB' : ''}
          </span>
        </span>
        <span className="lib-browse">
          {progress ? <LoaderCircle className="lib-spin" /> : <Upload />}
          {progress ? 'Uploading' : 'Browse files'}
        </span>
      </button>
      <div role="status" className="lib-status">
        {progress || message}
      </div>
      {errors.length > 0 && (
        <div className="lib-error" role="alert">
          <CircleAlert size={17} aria-hidden="true" />
          <div>
            {errors.map((error, i) => (
              <div key={i}>{error}</div>
            ))}
          </div>
          <button type="button" onClick={() => setErrors([])} aria-label="Dismiss errors">
            <X size={16} />
          </button>
        </div>
      )}

      {(!picker || matching.length > 6 || query) && (
        <div className="lib-tools">
          {!picker && (
            <div role="group" aria-label="Filter files" className="lib-filters">
              {groups.map(([value, label, count]) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={filter === value}
                  onClick={() => {
                    setFilter(value)
                    setConfirmId('')
                  }}
                >
                  {label}
                  <span>{count}</span>
                </button>
              ))}
            </div>
          )}
          {(picker || media.length > 0) && (
            <div className="lib-search">
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                aria-label="Search files"
                placeholder="Search files"
                value={query}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') event.preventDefault()
                }}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setConfirmId('')
                }}
              />
            </div>
          )}
        </div>
      )}
      {!files.length ? (
        <div className="lib-empty">
          {query.trim() ? (
            <>
              <Search />
              <strong>No matching files</strong>
              <button type="button" onClick={() => setQuery('')}>
                Clear search
              </button>
            </>
          ) : (
            <>
              {selected === 'cv' ? <FileText /> : <Photo />}
              <strong>
                {selected === 'cv'
                  ? 'No PDFs yet'
                  : selected === 'photo'
                    ? 'No photos yet'
                    : 'No uploads yet'}
              </strong>
              {!picker && (
                <span>Your original photo and CV are available under Portrait &amp; CV.</span>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="lib-grid">
          {files.map((file) => {
            const caption = (
              <span className="lib-caption">
                <strong title={file.name}>{file.name}</strong>
                <span>
                  {size(file.size)} · {date.format(new Date(file.createdAt))}
                </span>
              </span>
            )
            if (picker)
              return (
                <button
                  key={file.id}
                  type="button"
                  className="lib-card lib-choice"
                  aria-label={'Select ' + file.name}
                  onClick={() => picker.select(file.id)}
                >
                  <Thumbnail file={file} />
                  {caption}
                </button>
              )
            const cv = kindOf(file) === 'cv'
            const current = cv
              ? draft.cv === file.id && draft.cvVisible
              : draft.portrait === file.id && draft.portraitVisible
            const inDraft = locationOf(draft, file.id),
              inSaved = locationOf(saved, file.id)
            const usage =
              inDraft === inSaved
                ? inDraft
                : [inDraft && 'Draft · ' + inDraft, inSaved && 'Saved · ' + inSaved]
                    .filter(Boolean)
                    .join(' / ')
            return (
              <div key={file.id} className="lib-card">
                <a
                  className="lib-link"
                  href={mediaUrl(file.id)}
                  target={cv ? undefined : '_blank'}
                  download={cv ? file.name : undefined}
                  rel="noopener noreferrer"
                  aria-label={(cv ? 'Download ' : 'Open ') + file.name}
                >
                  <Thumbnail file={file} />
                  <span className="lib-open">
                    {cv ? <Download size={16} /> : <ArrowUpRight size={17} />}
                  </span>
                </a>
                {caption}
                <div className={'lib-usage' + (usage ? ' attached' : '')} title={usage}>
                  <span>{usage || 'Unused'}</span>
                </div>
                {confirmId === file.id && !used.has(file.id) ? (
                  <div
                    className="lib-confirm"
                    role="group"
                    aria-label={'Delete ' + file.name + ' permanently?'}
                  >
                    <strong>Delete permanently?</strong>
                    <span>Earlier versions using this file will lose access to it too.</span>
                    <div>
                      <button type="button" autoFocus onClick={() => setConfirmId('')}>
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="lib-danger"
                        onClick={() => void remove(file)}
                      >
                        Delete file
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="lib-actions">
                    <button
                      type="button"
                      disabled={current || !!deleting}
                      onClick={() => apply(file)}
                    >
                      {current && <Check size={14} />}
                      {current ? 'Selected' : cv ? 'Use as CV' : 'Use as portrait'}
                    </button>
                    <button
                      type="button"
                      className="lib-remove"
                      aria-label={'Delete ' + file.name}
                      disabled={used.has(file.id) || busy}
                      title={
                        used.has(file.id)
                          ? 'Detach this file and save your changes before deleting it.'
                          : 'Delete file'
                      }
                      onClick={() => {
                        clearNotice()
                        setConfirmId(file.id)
                      }}
                    >
                      {deleting === file.id ? (
                        <LoaderCircle className="lib-spin" size={16} />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

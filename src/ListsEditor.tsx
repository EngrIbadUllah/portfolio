import { useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  BookOpen,
  Braces,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Globe2,
  ImagePlus,
  Layers,
  Plus,
  Search,
  Trash2,
  Users,
  Wrench,
  X,
} from 'lucide-react'
import { projectSlug, siteOrigin, validSlug } from './publication.mjs'
import { SharingCard, SharingImage } from './SharingFields'
import {
  mediaUrl,
  pageSettings,
  projectPath,
  sharePreview,
  type Job,
  type Portfolio,
  type Project,
  type ProjectPageSettings,
  type Skill,
} from './model'
import { ProjectPreview } from './ProjectPreview'
import { ProjectArt, ProjectDialog, screenshots } from './Projects'
import './lists.css'

type ChoosePhoto = (onSelect: (id: string) => void) => void
type ListsProps = {
  section: 'projects' | 'experience' | 'skills'
  content: Portfolio
  saved: Portfolio
  update: (changes: Partial<Portfolio>) => void
  choosePhoto: ChoosePhoto
}

type FieldProps = {
  label: string
  value: string
  max: number
  change: (value: string) => void
  rows?: number
  url?: boolean
  hint?: string
  optional?: boolean
  draft?: boolean
}
function Field({ label, value, max, change, rows, url, hint, optional = url, draft }: FieldProps) {
  const attrs = { value, maxLength: max, required: !optional && !draft, placeholder: hint }
  return (
    <label className="le-field">
      <span>
        {label}
        {optional && <span aria-hidden="true"> (optional)</span>}
      </span>
      {rows ? (
        <textarea {...attrs} rows={rows} onChange={(e) => change(e.target.value)} />
      ) : (
        <input
          {...attrs}
          type={url ? 'url' : 'text'}
          pattern={url ? 'https://.+' : undefined}
          title={url ? 'Start the address with https://' : undefined}
          onChange={(e) => change(e.target.value)}
        />
      )}
      {rows && (
        <span aria-hidden="true" className="le-count">
          {value.length} / {max}
        </span>
      )}
    </label>
  )
}

// Keep delimiters while typing. The draft and preview receive clean, unique tags.
function Technologies({ tags, change }: { tags: string[]; change: (tags: string[]) => void }) {
  const [raw, setRaw] = useState<string>()
  const error =
    tags.length > 16
      ? 'Use up to 16 technologies.'
      : tags.some((s) => s.length > 42)
        ? 'Use up to 42 characters per technology.'
        : ''
  const hint = useId()
  return (
    <div>
      <label className="le-field">
        Technologies
        <input
          value={raw ?? tags.join(', ')}
          placeholder="React, Supabase, Tailwind CSS"
          aria-describedby={hint}
          aria-invalid={!!error}
          onBlur={() => setRaw(undefined)}
          onChange={(e) => {
            const value = e.target.value
            setRaw(value)
            change([
              ...new Set(
                value
                  .split(',')
                  .map((t) => t.trim())
                  .filter(Boolean),
              ),
            ])
          }}
        />
      </label>
      <small id={hint} className={error ? 'le-danger' : ''}>
        {error || 'Separate technologies with commas. You can leave this field empty.'}
      </small>
      {tags.length > 0 && (
        <div className="le-tags">
          {tags.map((tag) => (
            <button
              type="button"
              key={tag}
              onClick={() => change(tags.filter((t) => t !== tag))}
              aria-label={'Remove ' + tag}
            >
              <span>{tag}</span>
              <X size={13} aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const icons = {
  code: Braces,
  book: BookOpen,
  layers: Layers,
  tools: Wrench,
  globe: Globe2,
  people: Users,
}
function SkillIcon({ name }: { name: string }) {
  const Icon = icons[name as keyof typeof icons] ?? Braces
  return <Icon size={21} aria-hidden="true" />
}

type Fields<T> = { item: T; patch: (changes: Partial<T>) => void }
function SkillFields({ item, patch }: Fields<Skill>) {
  return (
    <>
      <Field label="Group name" value={item.title} max={80} change={(title) => patch({ title })} />
      <div role="group" aria-label="Choose an icon">
        <span className="le-caption">Icon</span>
        <div className="le-icons">
          {Object.keys(icons).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={item.icon === key}
              aria-label={key}
              title={key}
              onClick={() => patch({ icon: key as Skill['icon'] })}
            >
              <SkillIcon name={key} />
            </button>
          ))}
        </div>
      </div>
      <Field
        label="Skills"
        value={item.body}
        rows={3}
        max={650}
        change={(body) => patch({ body })}
        hint="Separate short skills with commas or line breaks. Use full sentences for a paragraph."
      />
    </>
  )
}

function JobFields({ item, patch }: Fields<Job>) {
  return (
    <>
      <div className="le-pair">
        <Field
          label="Organization"
          value={item.company}
          max={100}
          change={(company) => patch({ company })}
        />
        <Field label="Role" value={item.role} max={100} change={(role) => patch({ role })} />
      </div>
      <Field
        label="Dates"
        value={item.date}
        max={65}
        change={(date) => patch({ date })}
        hint="Jan 2025 – Present"
      />
      <Field
        label="Responsibilities and achievements"
        value={item.body}
        rows={5}
        max={1600}
        change={(body) => patch({ body })}
      />
    </>
  )
}

function Cover({ project }: { project: Project }) {
  return project.image ? (
    <img src={mediaUrl(project.image)} alt="" loading="lazy" />
  ) : (
    <ProjectArt project={project} />
  )
}

const emptyStudy = {
  enabled: false,
  headline: '',
  challenge: '',
  solution: '',
  result: '',
  caption: '',
}
const studyFields = [
  { key: 'headline', label: 'Headline', max: 100, hint: 'What did the project make possible?' },
  {
    key: 'challenge',
    label: 'Challenge',
    max: 850,
    rows: 3,
    hint: 'Who faced the problem, and what made it difficult?',
  },
  {
    key: 'solution',
    label: 'Solution',
    max: 1400,
    rows: 4,
    hint: 'Explain one technical decision and why it mattered.',
  },
  {
    key: 'result',
    label: 'Results',
    max: 850,
    rows: 3,
    hint: 'Describe what someone can now do. Use numbers only when verified.',
  },
] as const

function studyProgress(study: Project['study']) {
  return studyFields.filter(({ key }) => study?.[key]?.trim()).length
}

function StudyFields({ item, patch }: Fields<Project>) {
  const study = { ...emptyStudy, ...item.study }
  const count = studyProgress(study)
  const complete = count === studyFields.length
  const change = (update: Partial<typeof study>) => patch({ study: { ...study, ...update } })
  return (
    <>
      <div className="le-study-state">
        <button
          type="button"
          role="switch"
          aria-checked={study.enabled}
          onClick={() => change({ enabled: !study.enabled })}
        >
          <span aria-hidden="true" />
          Show case study
        </button>
        <span className="le-progress" data-ready={complete} role="status">
          {complete && <CheckCircle2 size={15} aria-hidden="true" />}
          {count} of {studyFields.length} complete
        </span>
        <small className={study.enabled && !complete ? 'le-danger' : ''}>
          {!study.enabled
            ? 'Hidden from visitors. You can save a draft and preview it here.'
            : !complete
              ? 'Complete all four fields or switch off the case study to save a draft.'
              : item.visible
                ? 'Visitors will see this story when they open the saved project.'
                : 'Show the project in your portfolio to publish this story.'}
        </small>
      </div>
      {studyFields.map((field) => (
        <Field
          key={field.key}
          label={field.label}
          value={study[field.key]}
          max={field.max}
          rows={'rows' in field ? field.rows : undefined}
          hint={field.hint}
          draft={!study.enabled}
          change={(text) => change({ [field.key]: text })}
        />
      ))}
      <Field
        label="Screenshot caption"
        value={study.caption}
        max={220}
        rows={2}
        hint="Explain what the screenshot demonstrates and flag any sample data."
        optional
        change={(caption) => change({ caption })}
      />
    </>
  )
}

function slugWarning(item: Project, projects: Project[]) {
  const slug = item.page?.slug?.trim() ?? ''
  if (slug && !validSlug.test(slug)) {
    return 'Use lowercase letters, numbers and single hyphens between words.'
  }
  const path = projectPath(item)
  if (projects.some((other) => other.id !== item.id && projectPath(other) === path))
    return 'Another project uses this address. Choose a different slug.'
  return ''
}

type ProjectEditorProps = Fields<Project> & Pick<ListsProps, 'choosePhoto' | 'content' | 'saved'>
function ProjectSharing({ item, patch, choosePhoto, content, saved }: ProjectEditorProps) {
  const hint = useId()
  const page: ProjectPageSettings = pageSettings(item)
  const slug = item.page?.slug ?? ''
  const change = (values: Partial<typeof page>) => patch({ page: { ...page, slug, ...values } })
  const warning = slugWarning(item, content.projects)
  const path = projectPath(item)
  const published = saved.projects.find((p) => p.id === item.id && p.visible)
  const visible = item.visible && content.sections.some((s) => s.id === 'projects' && s.visible)
  const isLive =
    visible &&
    !warning &&
    published &&
    projectPath(published) === path &&
    saved.sections.some((s) => s.id === 'projects' && s.visible)
  const defaultTitle = [item.title.trim(), content.name.trim()].filter(Boolean).join(' — ')
  const shot = screenshots(item)
  return (
    <div className="sharing-layout">
      <div className="sharing-inputs">
        <div className="sharing-slug">
          <label className="le-field">
            <span>
              Page slug <span aria-hidden="true">(optional)</span>
            </span>
            <input
              maxLength={72}
              value={slug}
              placeholder={projectSlug({ ...item, page: undefined })}
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={!!warning}
              aria-describedby={hint}
              onChange={(e) => change({ slug: e.target.value })}
            />
          </label>
          {!warning && (
            <span className="sharing-url">
              {siteOrigin}
              {path}
            </span>
          )}
          <small id={hint} className={warning ? 'le-danger' : ''}>
            {warning ||
              (!visible
                ? 'Show this project and the Projects section to publish its page.'
                : published && path !== projectPath(published)
                  ? 'Saving this slug changes the public address. Update links you’ve shared.'
                  : 'Leave blank for an automatic address. Use lowercase words separated by hyphens.')}
          </small>
        </div>
        <Field
          label="SEO title"
          max={80}
          value={page.title}
          change={(title) => change({ title })}
          hint={defaultTitle}
          optional
        />
        <Field
          label="SEO description"
          max={200}
          rows={3}
          value={page.description}
          change={(description) => change({ description })}
          hint={item.summary}
          optional
        />
        <Field
          label="Contact button label"
          max={42}
          value={page.cta}
          change={(cta) => change({ cta })}
          hint="Discuss a similar project"
          optional
        />
        <div className="le-study-state">
          <button
            type="button"
            role="switch"
            aria-checked={page.indexable}
            onClick={() => change({ indexable: !page.indexable })}
          >
            <span aria-hidden="true" />
            Allow search indexing
          </button>
          <small>
            {page.indexable
              ? 'Published pages appear in the sitemap and can be indexed by search engines.'
              : 'This removes the page from the sitemap and requests no indexing. Anyone with the link can still open a published page.'}
          </small>
        </div>
      </div>
      <div>
        <div className="sharing-preview-head">
          <span className="le-caption">Sharing preview</span>
          {isLive && (
            <a href={siteOrigin + path} target="_blank" rel="noopener noreferrer">
              Open published page <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}
        </div>
        <SharingCard
          title={page.title.trim() || defaultTitle}
          description={page.description.trim() || item.summary}
          src={sharePreview(item)}
          alt={page.image ? page.alt : shot?.alt || ''}
        />
        <SharingImage
          image={page.image}
          alt={page.alt}
          choosePhoto={choosePhoto}
          fallback={shot ? 'the project screenshot' : 'the portfolio artwork'}
          change={(image, alt) => change({ image, alt })}
        />
      </div>
    </div>
  )
}

function ProjectFields(props: ProjectEditorProps) {
  const { item } = props
  const [tab, setTab] = useState(0)
  const [preview, setPreview] = useState(false)
  const id = useId()
  const labels = ['Project', 'Case study', 'SEO & sharing']
  return (
    <>
      <div className="le-project-tools">
        <div role="tablist" aria-label="Project editor">
          {labels.map((label, index) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={tab === index}
              tabIndex={tab === index ? 0 : -1}
              id={id + '-tab-' + index}
              aria-controls={id + '-fields-' + index}
              onClick={() => setTab(index)}
              onKeyDown={(e) => {
                if (e.altKey || e.ctrlKey || e.metaKey) return
                const n = labels.length
                const next = {
                  Home: 0,
                  End: n - 1,
                  ArrowLeft: (index + n - 1) % n,
                  ArrowRight: (index + 1) % n,
                }[e.key]
                if (next === undefined) return
                e.preventDefault()
                setTab(next)
                document.getElementById(id + '-tab-' + next)?.focus()
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="le-outline"
          onClick={() => setPreview(true)}
          aria-haspopup="dialog"
        >
          <Eye size={15} aria-hidden="true" />{' '}
          {tab === 2 ? 'Preview project page' : 'Preview case study'}
        </button>
      </div>
      {labels.map((label, index) => (
        <div
          key={label}
          role="tabpanel"
          className="le-project-fields"
          id={id + '-fields-' + index}
          aria-labelledby={id + '-tab-' + index}
          hidden={tab !== index}
        >
          {index === 0 ? (
            <ProjectBasics {...props} />
          ) : index === 1 ? (
            <StudyFields item={item} patch={props.patch} />
          ) : (
            tab === index && <ProjectSharing {...props} />
          )}
        </div>
      ))}
      {preview &&
        createPortal(
          tab === 2 ? (
            <ProjectPreview
              content={props.content}
              project={item}
              close={() => setPreview(false)}
            />
          ) : (
            <ProjectDialog
              project={{
                ...item,
                title: item.title.trim() || 'Untitled project',
                study: { ...emptyStudy, ...item.study, enabled: true },
              }}
              close={() => setPreview(false)}
            />
          ),
          document.body,
        )}
    </>
  )
}

function ProjectBasics({ item, patch, choosePhoto }: ProjectEditorProps) {
  const defaults = !item.image && screenshots({ ...item, alt: '', mobileAlt: '' })
  return (
    <>
      <div className="le-pair">
        <Field
          label="Project name"
          value={item.title}
          max={80}
          change={(title) => patch({ title })}
        />
        <Field
          label="Category"
          value={item.category}
          max={60}
          change={(category) => patch({ category })}
          hint="Web application"
        />
      </div>
      <div className="le-cover">
        <div className="le-art">
          <Cover project={item} />
        </div>
        {defaults && (
          <img className="le-mobile-preview" src={defaults.mobile} alt={defaults.mobileAlt} />
        )}
        <div>
          <span className="le-caption">
            {defaults ? 'Desktop and mobile screenshots' : 'Cover image'}
          </span>
          {!item.image && (
            <p className="le-cover-note">
              {defaults
                ? 'Choosing a cover replaces both screenshots. You can restore them at any time.'
                : 'Choose a cover to add an optional mobile screenshot.'}
            </p>
          )}
          <div className="le-choices">
            <button
              className="le-outline"
              type="button"
              onClick={() =>
                choosePhoto((image) =>
                  patch(defaults ? { image, alt: '', mobileAlt: '' } : { image }),
                )
              }
            >
              <ImagePlus size={16} aria-hidden="true" />
              {item.image ? 'Change image' : 'Choose image'}
            </button>
            {item.image && (
              <button
                className="le-reset"
                type="button"
                onClick={() => patch({ image: '', alt: '', mobileImage: '', mobileAlt: '' })}
              >
                Restore default cover
              </button>
            )}
          </div>
        </div>
      </div>
      {defaults && (
        <details className="le-image-text">
          <summary>Image descriptions</summary>
          <small>Leave either field blank to use the original description.</small>
          <div className="le-pair">
            <Field
              label="Image description"
              value={item.alt}
              max={140}
              rows={4}
              optional
              hint={defaults.alt}
              change={(alt) => patch({ alt })}
            />
            <Field
              label="Mobile image description"
              value={item.mobileAlt}
              max={140}
              rows={4}
              optional
              hint={defaults.mobileAlt}
              change={(mobileAlt) => patch({ mobileAlt })}
            />
          </div>
        </details>
      )}
      {item.image && (
        <Field
          label="Image description"
          value={item.alt}
          max={140}
          change={(alt) => patch({ alt })}
          hint="Describe what the image shows for screen readers."
        />
      )}
      {item.image && (
        <div className="le-cover">
          {item.mobileImage && (
            <img className="le-mobile-preview" src={mediaUrl(item.mobileImage)} alt="" />
          )}
          <div>
            <span className="le-caption">Mobile screenshot (optional)</span>
            <div className="le-choices">
              <button
                className="le-outline"
                type="button"
                onClick={() => choosePhoto((mobileImage) => patch({ mobileImage }))}
              >
                <ImagePlus size={16} aria-hidden="true" />
                {item.mobileImage ? 'Change mobile image' : 'Choose mobile image'}
              </button>
              {item.mobileImage && (
                <button
                  className="le-reset"
                  type="button"
                  onClick={() => patch({ mobileImage: '', mobileAlt: '' })}
                >
                  Remove mobile image
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      {item.mobileImage && (
        <Field
          label="Mobile image description"
          value={item.mobileAlt}
          max={140}
          change={(mobileAlt) => patch({ mobileAlt })}
          hint="Describe the mobile screenshot for screen readers."
        />
      )}
      <Field
        label="Card summary"
        value={item.summary}
        rows={2}
        max={260}
        change={(summary) => patch({ summary })}
      />
      <Field
        label="Overview"
        value={item.detail}
        rows={3}
        max={3000}
        change={(detail) => patch({ detail })}
      />
      <Technologies tags={item.stack} change={(stack) => patch({ stack })} />
      <div className="le-pair">
        <Field
          label="Website or demo URL"
          value={item.url}
          max={500}
          change={(url) =>
            patch({ url, link: url ? item.link : item.link.trim() || 'Visit website' })
          }
          hint="https://example.com"
          url
        />
        {item.url && (
          <Field
            label="Button label"
            value={item.link}
            max={32}
            change={(link) => patch({ link })}
          />
        )}
      </div>
      <Field
        label="Source code URL"
        value={item.source}
        max={500}
        change={(source) => patch({ source })}
        hint="https://github.com/…"
        url
      />
    </>
  )
}

type Entry = { id: string; visible: boolean }
type CollectionProps<T extends Entry> = {
  noun: string
  items: T[]
  limit: number
  blank: () => T
  describe: (item: T) => { title: string; subtitle: string; icon: ReactNode; incomplete: boolean }
  edit: (props: Fields<T>) => ReactNode
  save: (items: T[]) => void
}

function Collection<T extends Entry>({
  items,
  noun,
  limit,
  blank,
  describe,
  edit,
  save,
}: CollectionProps<T>) {
  const [open, setOpen] = useState('')
  const [remove, setRemove] = useState('')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const id = useId()
  const addButton = useRef<HTMLButtonElement>(null)
  const search = query.trim().toLowerCase()
  const matches = items
    .map((item, index) => ({ item, index, ...describe(item) }))
    .filter((row) => [row.title, row.subtitle].some((s) => s.toLowerCase().includes(search)))

  function focus(key: string, selector = 'button') {
    requestAnimationFrame(() => {
      const card = document.getElementById(id + key)
      const target =
        card?.querySelector<HTMLElement>(selector) ??
        card?.querySelector('button') ??
        addButton.current
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'nearest' })
    })
  }

  function add() {
    const entry = blank()
    setQuery('')
    setRemove('')
    setOpen(entry.id)
    save([entry, ...items])
    focus(entry.id, 'input')
    setStatus('Added a new ' + noun + ' at the top.')
  }

  function move(index: number, delta: number, label: string) {
    const next = items.slice()
    const to = index + delta
    const entry = next[index]
    next[index] = next[to]
    next[to] = entry
    save(next)
    focus(entry.id, delta < 0 ? '.le-up:enabled' : '.le-down:enabled')
    setStatus(label + ' moved to position ' + (to + 1) + ' of ' + items.length + '.')
  }

  function erase(key: string, label: string) {
    const position = matches.findIndex((row) => row.item.id === key)
    const next = matches[position + 1] ?? matches[position - 1]
    save(items.filter((item) => item.id !== key))
    setRemove('')
    if (open === key) setOpen('')
    focus(next?.item.id ?? '')
    setStatus(label + ' removed from this draft.')
  }

  function filter(value: string) {
    setQuery(value)
    setRemove('')
    setOpen('')
  }

  return (
    <div className="le-list">
      <div className="le-toolbar">
        <div>
          <strong>
            {items.length} {noun}
            {items.length === 1 ? '' : 's'}
          </strong>
          <small>{items.filter((i) => i.visible).length} marked visible</small>
        </div>
        <button
          ref={addButton}
          type="button"
          className="btn primary"
          disabled={items.length >= limit}
          onClick={add}
        >
          <Plus size={17} aria-hidden="true" />
          Add {noun}
        </button>
      </div>
      <span className="sr" role="status">
        {status}
      </span>
      {items.length >= limit && (
        <small>Limit reached. Remove a {noun} before adding another.</small>
      )}
      {(items.length > 5 || query) && (
        <div>
          <label className="le-search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              aria-label={'Search ' + noun + 's'}
              placeholder={'Search ' + noun + 's'}
              value={query}
              onChange={(e) => filter(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.preventDefault()
              }}
            />
          </label>
          {search && <small>Clear the search to change the order.</small>}
        </div>
      )}
      {matches.length === 0 && (
        <div className="le-empty">
          {search ? (
            <>
              <p>No results for “{query}”.</p>
              <button type="button" onClick={() => filter('')}>
                Clear search
              </button>
            </>
          ) : (
            <p>Add your first {noun} to this section.</p>
          )}
        </div>
      )}
      {matches.map(({ item, index, title, subtitle, incomplete, icon }) => {
        const key = item.id
        const name = title.trim() || 'Untitled ' + noun
        const expanded = open === key
        const patch = (changes: Partial<T>) =>
          save(items.map((row) => (row.id === key ? { ...row, ...changes } : row)))
        return (
          <section className="le-row" key={key} id={id + key} aria-label={name}>
            <div className="le-summary">
              <button
                type="button"
                className="le-toggle"
                aria-expanded={expanded}
                aria-controls={id + key + '-editor'}
                aria-label={(expanded ? 'Collapse ' : 'Edit ') + name}
                onClick={() => {
                  setRemove('')
                  setOpen(expanded ? '' : key)
                  if (search) {
                    setQuery('')
                    focus(key)
                  }
                }}
              >
                <span
                  className={'le-thumb' + (noun === 'project' ? ' le-art' : '')}
                  aria-hidden="true"
                >
                  {icon}
                </span>
                <span className="le-name">
                  <strong>{name}</strong>
                  {incomplete ? (
                    <small className="le-danger">Check required fields</small>
                  ) : (
                    <small>{subtitle}</small>
                  )}
                </span>
                <ChevronDown size={17} aria-hidden="true" />
              </button>
              <div className="le-actions">
                <button
                  type="button"
                  className="le-visibility"
                  data-visible={item.visible}
                  title={item.visible ? 'Hide from portfolio' : 'Show on portfolio'}
                  aria-label={(item.visible ? 'Hide ' : 'Show ') + name}
                  onClick={() => patch({ visible: !item.visible } as Partial<T>)}
                >
                  {item.visible ? <Eye size={15} /> : <EyeOff size={15} />}
                  {item.visible ? 'Visible' : 'Hidden'}
                </button>
                <button
                  type="button"
                  className="le-up"
                  title="Move up"
                  aria-label={'Move ' + name + ' up'}
                  disabled={!!search || index === 0}
                  onClick={() => move(index, -1, name)}
                >
                  <ArrowUp size={16} />
                </button>
                <button
                  type="button"
                  className="le-down"
                  title="Move down"
                  aria-label={'Move ' + name + ' down'}
                  disabled={!!search || index === items.length - 1}
                  onClick={() => move(index, 1, name)}
                >
                  <ArrowDown size={16} />
                </button>
                <button
                  type="button"
                  className="le-delete"
                  title={'Remove ' + noun}
                  aria-label={'Remove ' + name}
                  onClick={() => {
                    setRemove(key)
                    focus(key, '.le-cancel')
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            {remove === key && (
              <div
                className="le-confirm"
                role="group"
                aria-label={'Remove ' + name + '?'}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setRemove('')
                    focus(key, '.le-delete')
                  }
                }}
              >
                <strong>Remove “{name}” from this draft?</strong>
                <button
                  type="button"
                  className="le-cancel"
                  onClick={() => {
                    setRemove('')
                    focus(key, '.le-delete')
                  }}
                >
                  Cancel
                </button>
                <button type="button" className="le-remove" onClick={() => erase(key, name)}>
                  Remove {noun}
                </button>
              </div>
            )}
            <div id={id + key + '-editor'} hidden={!expanded}>
              {expanded && (
                <div className="le-edit">
                  {edit({ item, patch })}
                  <button
                    type="button"
                    className="le-close"
                    onClick={() => {
                      setOpen('')
                      focus(key)
                    }}
                  >
                    Close editor
                  </button>
                </div>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}

const missing = (...values: string[]) => values.some((value) => !value.trim())
function invalidURL(value: string) {
  if (!value) return false
  try {
    return new URL(value).protocol !== 'https:'
  } catch {
    return true
  }
}

export function ListsEditor({ section, content, saved, update, choosePhoto }: ListsProps) {
  if (section === 'experience')
    return (
      <Collection<Job>
        key={section}
        items={content.experience}
        noun="position"
        limit={30}
        save={(experience) => update({ experience })}
        blank={() => ({
          id: crypto.randomUUID(),
          visible: true,
          company: '',
          role: '',
          date: '',
          body: '',
        })}
        describe={(item) => ({
          title: item.company,
          subtitle: [item.role, item.date].filter(Boolean).join(' · '),
          icon: <BriefcaseBusiness size={20} />,
          incomplete: missing(item.company, item.role, item.date, item.body),
        })}
        edit={(props) => <JobFields {...props} />}
      />
    )
  if (section === 'skills')
    return (
      <Collection<Skill>
        key={section}
        items={content.skills}
        noun="skill group"
        limit={30}
        save={(skills) => update({ skills })}
        blank={() => ({
          id: crypto.randomUUID(),
          visible: true,
          title: '',
          body: '',
          icon: 'code',
        })}
        describe={(item) => ({
          title: item.title,
          subtitle: item.body,
          icon: <SkillIcon name={item.icon} />,
          incomplete: missing(item.title, item.body),
        })}
        edit={(props) => <SkillFields {...props} />}
      />
    )
  return (
    <Collection<Project>
      key={section}
      items={content.projects}
      noun="project"
      limit={60}
      save={(projects) => update({ projects })}
      blank={() => ({
        id: crypto.randomUUID(),
        visible: true,
        title: '',
        category: '',
        summary: '',
        detail: '',
        study: { ...emptyStudy },
        stack: [],
        url: '',
        link: 'Visit website',
        source: '',
        image: '',
        alt: '',
        mobileImage: '',
        mobileAlt: '',
      })}
      describe={(item) => ({
        title: item.title,
        subtitle: [item.category, item.study?.enabled ? 'Case study' : 'Overview only']
          .filter(Boolean)
          .join(' · '),
        icon: <Cover project={item} />,
        incomplete:
          missing(item.title, item.category, item.summary, item.detail) ||
          (!!item.study?.enabled && studyProgress(item.study) < studyFields.length) ||
          (!!item.page?.image && missing(item.page.alt)) ||
          !!slugWarning(item, content.projects) ||
          (!!item.image && missing(item.alt)) ||
          (!!item.mobileImage && missing(item.mobileAlt)) ||
          (!!item.url && missing(item.link)) ||
          invalidURL(item.url) ||
          invalidURL(item.source) ||
          item.stack.length > 16 ||
          item.stack.some((t) => t.length > 42),
      })}
      edit={(props) => (
        <ProjectFields {...props} choosePhoto={choosePhoto} content={content} saved={saved} />
      )}
    />
  )
}

export { Collection, Field }

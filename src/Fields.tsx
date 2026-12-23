import scenes from './scenes.json'
import { useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2, X } from 'lucide-react'
import type { Portfolio, Education, Section } from './model'
import './fields.css'

type Props = {
  page: string
  content: Portfolio
  update: (patch: Partial<Portfolio>) => void
}

type InputProps = {
  name: string
  value: string
  change: (value: string) => void
  max: number
  rows?: number
  optional?: boolean
  type?: 'url' | 'text' | 'email'
}
function Input({ name, value, change, max, rows, optional = false, type = 'text' }: InputProps) {
  const props = { value, maxLength: max, required: !optional }
  return (
    <label className="fd-input">
      <span>
        {name}
        {optional && <small> (optional)</small>}
      </span>
      {rows ? (
        <textarea {...props} rows={rows} onChange={(event) => change(event.currentTarget.value)} />
      ) : (
        <input
          {...props}
          type={type}
          placeholder={type === 'url' ? 'https://' : undefined}
          pattern={type === 'url' ? 'https://.+' : undefined}
          title={type === 'url' ? 'Use a complete HTTPS address.' : undefined}
          onChange={(event) => change(event.currentTarget.value)}
        />
      )}
      {rows && (
        <small className="fd-count" aria-hidden="true">
          {value.length} / {max}
        </small>
      )}
    </label>
  )
}

function Visibility({
  name,
  visible,
  toggle,
}: {
  name: string
  visible: boolean
  toggle: () => void
}) {
  return (
    <button
      type="button"
      className="fd-visible"
      role="switch"
      aria-checked={visible}
      aria-label={name + ' visible on portfolio'}
      onClick={toggle}
    >
      {visible ? <Eye size={14} /> : <EyeOff size={14} />} {visible ? 'Shown' : 'Hidden'}
    </button>
  )
}

function Move({
  name,
  index,
  length,
  onMove,
}: {
  name: string
  index: number
  length: number
  onMove: (direction: number) => void
}) {
  return (
    <>
      <button
        className="iconbtn"
        type="button"
        disabled={!index}
        aria-label={'Move ' + name + ' up'}
        onClick={() => onMove(-1)}
      >
        <ArrowUp />
      </button>
      <button
        className="iconbtn"
        type="button"
        disabled={index === length - 1}
        aria-label={'Move ' + name + ' down'}
        onClick={() => onMove(1)}
      >
        <ArrowDown />
      </button>
    </>
  )
}

function reorder<T>(items: T[], index: number, direction: number) {
  const next = items.slice()
  next.splice(index + direction, 0, ...next.splice(index, 1))
  return next
}

function Roles({ items, change }: { items: string[]; change: (roles: string[]) => void }) {
  const list = useRef<HTMLDivElement>(null)
  function focus(index: number) {
    requestAnimationFrame(() => list.current?.querySelectorAll('input')[index]?.focus())
  }
  return (
    <section className="panel">
      <div className="fd-head">
        <h2>Rotating roles</h2>
        <button
          type="button"
          className="fd-add"
          disabled={items.length >= 8}
          onClick={() => {
            change([...items, ''])
            focus(items.length)
          }}
        >
          <Plus size={16} /> Add role
        </button>
      </div>
      <p className="hint">
        The first role appears on page load. Use one role to keep it fixed or add up to eight.
      </p>
      <div className="fd-roles" ref={list}>
        {items.map((role, i) => {
          const name = 'Role ' + (i + 1)
          return (
            <div className="fd-role" key={i}>
              <span className="fd-number" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <label>
                <span className="sr">{name}</span>
                <input
                  required
                  value={role}
                  maxLength={42}
                  placeholder="Role title"
                  onChange={(e) =>
                    change(items.map((r, n) => (i === n ? e.currentTarget.value : r)))
                  }
                />
              </label>
              <div className="fd-actions">
                <Move
                  name={name}
                  index={i}
                  length={items.length}
                  onMove={(d) => {
                    change(reorder(items, i, d))
                    focus(i + d)
                  }}
                />
                <button
                  type="button"
                  className="iconbtn fd-remove"
                  aria-label={'Remove ' + name}
                  disabled={items.length === 1}
                  onClick={() => change(items.filter((_, n) => n !== i))}
                >
                  <Trash2 />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Studies({
  items,
  change,
}: {
  items: Education[]
  change: (education: Education[]) => void
}) {
  const [remove, setRemove] = useState('')
  const list = useRef<HTMLDivElement>(null)
  function add() {
    setRemove('')
    change([
      ...items,
      { id: crypto.randomUUID(), visible: true, degree: '', school: '', period: '' },
    ])
    requestAnimationFrame(() => list.current?.lastElementChild?.querySelector('input')?.focus())
  }
  return (
    <section className="panel">
      <div className="fd-head">
        <h2>Education</h2>
        <button className="fd-add" type="button" disabled={items.length >= 12} onClick={add}>
          <Plus size={16} /> Add education
        </button>
      </div>
      {!items.length && (
        <p className="hint">Add a qualification to show your education alongside your biography.</p>
      )}
      <div ref={list}>
        {items.map((item, i) => {
          const name = 'Education ' + (i + 1)
          const patch = (values: Partial<Education>) =>
            change(items.map((v) => (v.id === item.id ? { ...v, ...values } : v)))
          return (
            <div className="fd-row" key={item.id} role="group" aria-label={name}>
              <div className="fd-row-head">
                <strong>{name}</strong>
                <div className="fd-actions">
                  <Visibility
                    name={name}
                    visible={item.visible}
                    toggle={() => patch({ visible: !item.visible })}
                  />
                  <Move
                    name={name}
                    index={i}
                    length={items.length}
                    onMove={(d) => change(reorder(items, i, d))}
                  />
                  <button
                    type="button"
                    className="iconbtn fd-remove"
                    aria-label={'Remove ' + name}
                    onClick={() => setRemove(item.id)}
                  >
                    <Trash2 />
                  </button>
                </div>
              </div>
              {remove === item.id && (
                <div className="fd-confirm" role="group" aria-label="Confirm removal">
                  <span>Remove this qualification?</span>
                  <button type="button" autoFocus onClick={() => setRemove('')}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      change(items.filter((v) => v.id !== item.id))
                      setRemove('')
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}
              <Input
                name="Qualification"
                value={item.degree}
                max={100}
                change={(degree) => patch({ degree })}
              />
              <div className="pair">
                <Input
                  name="School or university"
                  value={item.school}
                  max={120}
                  change={(school) => patch({ school })}
                />
                <Input
                  name="Dates"
                  value={item.period}
                  max={65}
                  change={(period) => patch({ period })}
                  optional
                />
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Chapters({
  sections,
  change,
}: {
  sections: Section[]
  change: (sections: Section[]) => void
}) {
  return (
    <section className="panel">
      <h2>Section order and visibility</h2>
      <p className="hint">
        Reordering a section also moves its navigation link. Hidden sections and empty lists stay
        off the page.
      </p>
      {sections.map((item, i) => {
        const name = item.id[0].toUpperCase() + item.id.slice(1)
        const patch = (values: Partial<Section>) =>
          change(sections.map((v) => (v.id === item.id ? { ...v, ...values } : v)))
        return (
          <div className="fd-row" key={item.id} role="group" aria-label={name}>
            <div className="fd-row-head">
              <strong>
                <span className="fd-number">{String(i + 1).padStart(2, '0')}</span>
                {name}
              </strong>
              <div className="fd-actions">
                <Visibility
                  name={name}
                  visible={item.visible}
                  toggle={() => patch({ visible: !item.visible })}
                />
                <Move
                  name={name}
                  index={i}
                  length={sections.length}
                  onMove={(d) => change(reorder(sections, i, d))}
                />
              </div>
            </div>
            <div className="pair">
              <Input
                name="Navigation label"
                value={item.label}
                max={18}
                change={(label) => patch({ label })}
              />
              <Input
                name="Section title"
                value={item.title}
                max={56}
                change={(title) => patch({ title })}
              />
            </div>
          </div>
        )
      })}
    </section>
  )
}

function Technologies({
  items,
  change,
  visible,
  toggle,
}: {
  items: string[]
  change: (items: string[]) => void
  visible: boolean
  toggle: () => void
}) {
  // Keep in-progress delimiters out of the portfolio while editing.
  const [raw, setRaw] = useState<string>()
  const warning =
    items.length > 20
      ? 'Use up to 20 technologies.'
      : items.some((t) => t.length > 32)
        ? 'Keep each name to 32 characters or fewer.'
        : ''
  return (
    <section className="panel">
      <div className="fd-head">
        <h2>Technology strip</h2>
        <Visibility name="Technology strip" visible={visible} toggle={toggle} />
      </div>
      <p className="hint">
        These names appear in Skills under Highlights, or above the footer if Skills is hidden.
        Separate names with commas.
      </p>
      <label className="fd-input">
        Technologies
        <input
          value={raw ?? items.join(', ')}
          aria-invalid={!!warning}
          onBlur={() => setRaw(undefined)}
          placeholder="React, JavaScript, Git"
          onChange={(e) => {
            const value = e.currentTarget.value
            setRaw(value)
            change([
              ...new Set(
                value
                  .split(',')
                  .map((v) => v.trim())
                  .filter(Boolean),
              ),
            ])
          }}
        />
      </label>
      {warning && (
        <p className="fd-warning" role="alert">
          {warning}
        </p>
      )}
      {!!items.length && (
        <div className="fd-tags">
          {items.map((t) => (
            <button
              key={t}
              type="button"
              aria-label={'Remove ' + t}
              onClick={() => {
                setRaw(undefined)
                change(items.filter((v) => v !== t))
              }}
            >
              <span>{t}</span>
              <X size={14} />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

export function Fields({ page, content: c, update }: Props) {
  if (!['home', 'about', 'layout', 'contact', 'skills'].includes(page)) return null
  return (
    <div className="fd-wrap">
      {page === 'home' && (
        <>
          <section className="panel">
            <h2>Introduction</h2>
            <fieldset className="background-choices">
              <legend>Portrait background</legend>
              <div>
                {scenes.map((scene) => (
                  <button
                    type="button"
                    key={scene}
                    aria-pressed={c.scene === scene}
                    onClick={() => update({ scene })}
                  >
                    <span className={'sample-' + scene.toLowerCase()} aria-hidden="true">
                      {scene === 'Code' ? '</>' : ''}
                    </span>
                    {scene}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="pair">
              <Input
                name="Display name"
                value={c.name}
                max={46}
                change={(name) => update({ name })}
              />
              <Input
                name="Location"
                value={c.location}
                max={64}
                change={(location) => update({ location })}
                optional
              />
            </div>
            <Input
              name="Homepage summary"
              value={c.intro}
              max={320}
              rows={4}
              change={(intro) => update({ intro })}
            />
            <Input
              name="Projects button label"
              value={c.workLabel}
              max={24}
              change={(workLabel) => update({ workLabel })}
            />
          </section>
          <Roles items={c.roles} change={(roles) => update({ roles })} />
        </>
      )}
      {page === 'about' && (
        <>
          <section className="panel">
            <h2>About me</h2>
            <Input
              name="Biography"
              value={c.bio}
              max={1500}
              rows={5}
              change={(bio) => update({ bio })}
            />
            <Input
              name="Current interests"
              value={c.learning}
              max={1200}
              rows={4}
              change={(learning) => update({ learning })}
              optional
            />
          </section>
          <Studies items={c.education} change={(education) => update({ education })} />
        </>
      )}
      {page === 'contact' && (
        <>
          <section className="panel">
            <div className="fd-head">
              <h2>Contact links</h2>
              <Visibility
                name="Contact"
                visible={c.contactVisible}
                toggle={() => update({ contactVisible: !c.contactVisible })}
              />
            </div>
            <p className="hint">
              Add an email address to show the form and a public email link. New submissions appear
              in Messages.
            </p>
            <Input
              name="Contact email"
              value={c.email}
              max={120}
              change={(email) => update({ email })}
              type="email"
              optional
            />
            <div className="pair">
              <Input
                name="GitHub profile"
                value={c.github}
                max={500}
                change={(github) => update({ github })}
                type="url"
                optional
              />
              <Input
                name="LinkedIn profile"
                value={c.linkedin}
                max={500}
                change={(linkedin) => update({ linkedin })}
                type="url"
                optional
              />
            </div>
            {c.contactVisible && ![c.email, c.github, c.linkedin].some((v) => v.trim()) && (
              <p className="fd-warning" role="alert">
                Add an email or profile, or hide Contact.
              </p>
            )}
          </section>
          <section className="panel">
            <h2>Contact button and footer</h2>
            <div className="pair">
              <Input
                name="Contact button label"
                value={c.contactLabel}
                max={20}
                change={(contactLabel) => update({ contactLabel })}
              />
              <Input
                name="Contact heading"
                value={c.contactTitle}
                max={72}
                change={(contactTitle) => update({ contactTitle })}
              />
            </div>
            <Input
              name="Copyright name"
              value={c.footerName}
              max={75}
              change={(footerName) => update({ footerName })}
            />
          </section>
        </>
      )}
      {page === 'layout' && (
        <>
          <section className="panel">
            <h2>Site details</h2>
            <Input
              name="Browser title"
              value={c.siteTitle}
              max={120}
              change={(siteTitle) => update({ siteTitle })}
            />
            <Input
              name="Page description"
              value={c.siteDescription}
              max={280}
              rows={3}
              change={(siteDescription) => update({ siteDescription })}
            />
            <Input
              name="Home navigation label"
              value={c.homeLabel}
              max={16}
              change={(homeLabel) => update({ homeLabel })}
            />
          </section>
          <Chapters sections={c.sections} change={(sections) => update({ sections })} />
        </>
      )}
      {page === 'skills' && (
        <Technologies
          items={c.technologies}
          change={(technologies) => update({ technologies })}
          visible={c.techVisible}
          toggle={() => update({ techVisible: !c.techVisible })}
        />
      )}
    </div>
  )
}

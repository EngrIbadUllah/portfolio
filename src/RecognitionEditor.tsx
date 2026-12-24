import { useId, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  EyeOff,
  FileText,
  ImagePlus,
  Paperclip,
  Quote,
} from 'lucide-react'
import { Collection, Field } from './ListsEditor'
import {
  mediaUrl,
  type Media,
  type Recognition,
  type RecognitionGroup,
  type RecognitionItem,
} from './model'
import './recognition-editor.css'

type Props = {
  value: Recognition
  change: (value: Recognition) => void
  choose: (kind: 'photo' | 'certificate', select: (id: string) => void) => void
  media: Media[]
}

const labels = {
  achievements: {
    tab: 'Achievements',
    noun: 'achievement',
    icon: Award,
    title: 'Achievement title',
    subtitle: 'Organization',
    date: 'Date',
    body: 'What you achieved',
    url: 'Supporting link',
    asset: 'Supporting file',
  },
  certificates: {
    tab: 'Certificates',
    noun: 'certificate',
    icon: BadgeCheck,
    title: 'Certificate title',
    subtitle: 'Issuer',
    date: 'Date issued',
    body: 'Credential ID or details',
    url: 'Verification URL',
    asset: 'Certificate file',
  },
  testimonials: {
    tab: 'Testimonials',
    noun: 'testimonial',
    icon: Quote,
    title: 'Client name',
    subtitle: 'Role and company',
    date: 'Date',
    body: 'Client quote',
    url: 'Attribution URL',
    asset: 'Client photo',
  },
}

function needsAttention(group: RecognitionGroup, item: RecognitionItem) {
  const url = item.url.trim()
  if (url) {
    if (!/^https:\/\//i.test(url) || /\s/.test(url) || !URL.canParse(url)) return true
    const parsed = new URL(url)
    if (parsed.username || parsed.password) return true
  }
  return (
    item.visible &&
    (!item.title.trim() ||
      (group.id === 'certificates' && !item.subtitle.trim()) ||
      (group.id === 'testimonials' && !item.body.trim()))
  )
}

function Entries({
  group,
  save,
  choose,
  media,
}: Pick<Props, 'choose' | 'media'> & {
  group: RecognitionGroup
  save: (items: RecognitionItem[]) => void
}) {
  const copy = labels[group.id]
  const photo = group.id === 'testimonials'
  const FileIcon = photo ? ImagePlus : Paperclip
  const noun = photo ? 'photo' : 'file'
  return (
    <Collection<RecognitionItem>
      items={group.items}
      noun={copy.noun}
      limit={30}
      save={save}
      blank={() => ({
        id: crypto.randomUUID(),
        visible: false,
        title: '',
        subtitle: '',
        date: '',
        body: '',
        url: '',
        asset: '',
      })}
      describe={(item) => ({
        title: item.title,
        subtitle:
          [item.subtitle, item.date].filter(Boolean).join(' · ') ||
          (item.visible ? copy.tab : 'Hidden draft'),
        incomplete: needsAttention(group, item),
        icon:
          photo && item.asset ? (
            <img className="re-avatar" src={mediaUrl(item.asset)} loading="lazy" alt="" />
          ) : (
            <copy.icon size={21} />
          ),
      })}
      edit={({ item, patch }) => {
        const file = media.find((m) => m.id === item.asset)
        return (
          <>
            <div className="le-pair">
              <Field
                label={copy.title}
                value={item.title}
                max={96}
                draft={!item.visible}
                change={(title) => patch({ title })}
              />
              <Field
                label={copy.subtitle}
                value={item.subtitle}
                max={100}
                draft={!item.visible}
                optional={group.id !== 'certificates'}
                change={(subtitle) => patch({ subtitle })}
              />
            </div>
            <Field
              label={copy.body}
              value={item.body}
              max={600}
              rows={photo ? 4 : 3}
              draft={!item.visible}
              optional={!photo}
              change={(body) => patch({ body })}
            />
            <div className="le-pair">
              <Field
                label={copy.date}
                value={item.date}
                max={48}
                optional
                change={(date) => patch({ date })}
              />
              <Field
                label={copy.url}
                value={item.url}
                max={500}
                hint="https://"
                url
                change={(url) => patch({ url })}
              />
            </div>
            <div className="le-cover re-upload">
              {file &&
                (file.type === 'application/pdf' ? (
                  <FileText size={28} aria-hidden="true" />
                ) : (
                  <img src={mediaUrl(file.id)} alt="" className={photo ? 're-avatar' : undefined} />
                ))}
              <div>
                <span className="le-caption">{copy.asset} (optional)</span>
                {file ? (
                  <a href={mediaUrl(file.id)} target="_blank" rel="noopener noreferrer">
                    {file.name}
                  </a>
                ) : (
                  <small>
                    {item.asset
                      ? 'File unavailable. Choose a replacement or remove it.'
                      : photo
                        ? 'JPEG, PNG or WebP'
                        : 'PDF, JPEG, PNG or WebP'}
                  </small>
                )}
                <div className="le-choices">
                  <button
                    type="button"
                    className="le-outline"
                    aria-haspopup="dialog"
                    onClick={() =>
                      choose(photo ? 'photo' : 'certificate', (asset) => patch({ asset }))
                    }
                  >
                    <FileIcon size={15} aria-hidden="true" />
                    {item.asset ? 'Change ' : 'Choose '}
                    {noun}
                  </button>
                  {item.asset && (
                    <button type="button" className="le-reset" onClick={() => patch({ asset: '' })}>
                      Remove {noun}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </>
        )
      }}
    />
  )
}

export function RecognitionEditor({ value, change, choose, media }: Props) {
  const id = useId()
  const [selected, select] = useState(value.groups[0].id)
  const group = value.groups.find((g) => g.id === selected) ?? value.groups[0]
  const index = value.groups.indexOf(group)
  const patch = (fields: Partial<RecognitionGroup>) =>
    change({
      ...value,
      groups: value.groups.map((g) => (g.id === group.id ? { ...g, ...fields } : g)),
    })
  function move(by: number) {
    const groups = value.groups.slice()
    groups.splice(index + by, 0, ...groups.splice(index, 1))
    change({ ...value, groups })
    requestAnimationFrame(() => document.getElementById(id + group.id)?.focus())
  }

  return (
    <div className="re-editor">
      <div className="re-config panel">
        <div className="re-setting">
          <Field
            label="Section title"
            max={48}
            value={value.title}
            change={(title) => change({ ...value, title })}
          />
          <button
            type="button"
            role="switch"
            aria-checked={value.visible}
            onClick={() => change({ ...value, visible: !value.visible })}
          >
            <span aria-hidden="true" />
            Show section
          </button>
        </div>
        <div role="tablist" aria-label="Recognition groups">
          {value.groups.map((g, i) => {
            const { icon: Icon, tab } = labels[g.id]
            const invalid = !g.title.trim() || g.items.some((item) => needsAttention(g, item))
            return (
              <button
                type="button"
                role="tab"
                key={g.id}
                id={id + g.id}
                aria-label={tab}
                data-group={g.id}
                aria-selected={g.id === group.id}
                tabIndex={g.id === group.id ? 0 : -1}
                aria-controls={id + '-page-' + g.id}
                onClick={() => select(g.id)}
                onKeyDown={(e) => {
                  if (e.altKey || e.ctrlKey || e.metaKey) return
                  const n = value.groups.length
                  const next = {
                    Home: 0,
                    End: n - 1,
                    ArrowLeft: (i + n - 1) % n,
                    ArrowRight: (i + 1) % n,
                  }[e.key]
                  if (next === undefined) return
                  e.preventDefault()
                  select(value.groups[next].id)
                  document.getElementById(id + value.groups[next].id)?.focus()
                }}
              >
                {g.visible ? (
                  <Icon size={17} aria-hidden="true" />
                ) : (
                  <EyeOff size={17} aria-hidden="true" />
                )}
                {tab}
                <span data-invalid={invalid} title={invalid ? 'Check required fields' : undefined}>
                  {invalid ? '!' : g.items.length}
                </span>
              </button>
            )
          })}
        </div>
      </div>
      {value.groups.map((g) => (
        <div
          key={g.id}
          role="tabpanel"
          id={id + '-page-' + g.id}
          aria-labelledby={id + g.id}
          hidden={g.id !== group.id}
        >
          {g.id === group.id && (
            <>
              <div className="re-group">
                <div className="re-setting">
                  <Field
                    label="Public tab label"
                    max={32}
                    value={group.title}
                    change={(title) => patch({ title })}
                  />
                  <button
                    type="button"
                    role="switch"
                    aria-checked={group.visible}
                    onClick={() => patch({ visible: !group.visible })}
                  >
                    <span aria-hidden="true" />
                    Show group
                  </button>
                  <div className="re-order" role="group" aria-label="Tab order">
                    <button
                      type="button"
                      className="iconbtn"
                      aria-label="Move tab left"
                      title="Move tab left"
                      disabled={!index}
                      onClick={() => move(-1)}
                    >
                      <ArrowLeft />
                    </button>
                    <span>
                      {index + 1} / {value.groups.length}
                    </span>
                    <button
                      type="button"
                      className="iconbtn"
                      aria-label="Move tab right"
                      title="Move tab right"
                      disabled={index === value.groups.length - 1}
                      onClick={() => move(1)}
                    >
                      <ArrowRight />
                    </button>
                  </div>
                </div>
                <p className="hint" role="status">
                  {!value.visible
                    ? 'The entire section is hidden.'
                    : !group.visible
                      ? 'This group is hidden.'
                      : 'New entries start hidden. Use the eye button to show them when you save.'}
                  {group.id === 'testimonials' &&
                    ' Publish quotes and photos only with client permission.'}
                </p>
              </div>
              <Entries
                group={group}
                save={(items) => patch({ items })}
                choose={choose}
                media={media}
              />
            </>
          )}
        </div>
      ))}
    </div>
  )
}

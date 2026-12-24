import { useEffect, useId, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Award, Download, Plus, Quote } from 'lucide-react'
import { mediaUrl, type Recognition, type RecognitionGroup, type RecognitionItem } from './model'

export function visibleRecognition(data?: Recognition) {
  if (!data?.visible) return
  const groups = data.groups
    .filter((g) => g.visible)
    .map((g) => ({ ...g, items: g.items.filter((item) => item.visible) }))
    .filter((g) => g.items.length)
  if (groups.length) return { ...data, groups }
}

function Links({ item }: { item: RecognitionItem }) {
  const pdf = item.asset.endsWith('.pdf')
  if (!item.url && !item.asset) return null
  return (
    <div className="rec-links">
      {item.asset && (
        <a
          href={mediaUrl(item.asset)}
          download={pdf || undefined}
          target={pdf ? undefined : '_blank'}
          rel="noreferrer"
        >
          {pdf ? (
            <>
              Download PDF <Download size={15} />
            </>
          ) : (
            <>
              View image <ArrowUpRight size={15} />
            </>
          )}
        </a>
      )}
      {item.url && (
        <a href={item.url} target="_blank" rel="noreferrer">
          View source <ArrowUpRight size={15} />
        </a>
      )}
    </div>
  )
}

function Milestone({
  item,
  expanded,
  toggle,
}: {
  item: RecognitionItem
  expanded: boolean
  toggle: () => void
}) {
  const id = useId()
  const more = !!(item.body || item.url || item.asset)
  const title = (
    <>
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            transform={'rotate(' + i * 45 + ' 12 12)'}
            fill="currentColor"
            d="M11 1h2l-.35 8h-1.3Z"
          />
        ))}
      </svg>
      <span>{item.title}</span>
      {(item.subtitle || item.date) && (
        <small>{[item.subtitle, item.date].filter(Boolean).join(' · ')}</small>
      )}
      {more && <Plus size={18} aria-hidden="true" />}
    </>
  )
  return (
    <li>
      <h3>
        {more ? (
          <button
            type="button"
            className="rec-row"
            aria-controls={id}
            aria-expanded={expanded}
            onClick={toggle}
          >
            {title}
          </button>
        ) : (
          <span className="rec-row">{title}</span>
        )}
      </h3>
      {more && (
        <div id={id} className="rec-fold" inert={!expanded}>
          <div>
            {item.body && <p>{item.body}</p>}
            <Links item={item} />
          </div>
        </div>
      )}
    </li>
  )
}

function Certificate({ item }: { item: RecognitionItem }) {
  return (
    <article className="rec-certificate">
      <svg className="rec-medallion" viewBox="0 0 112 112" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth=".7">
          {Array.from({ length: 28 }, (_, i) => (
            <ellipse
              key={i}
              cx="56"
              cy="56"
              rx="51"
              ry="31"
              transform={'rotate(' + (i * 180) / 28 + ' 56 56)'}
            />
          ))}
        </g>
        <Award x="36" y="36" width="40" height="40" strokeWidth={1.4} />
      </svg>
      <div>
        <h3>{item.title}</h3>
        <div className="rec-meta">{[item.subtitle, item.date].filter(Boolean).join(' · ')}</div>
        {item.body && <p>{item.body}</p>}
        <Links item={item} />
      </div>
    </article>
  )
}

function Testimonial({ item }: { item: RecognitionItem }) {
  return (
    <figure className="rec-quote">
      <Quote aria-hidden="true" size={27} />
      <blockquote>{item.body}</blockquote>
      <figcaption>
        {item.asset && (
          <img src={mediaUrl(item.asset)} width="42" height="42" loading="lazy" alt="" />
        )}
        <div>
          {item.url ? (
            <a href={item.url} target="_blank" rel="noreferrer">
              {item.title} <ArrowUpRight size={15} />
            </a>
          ) : (
            <strong>{item.title}</strong>
          )}
          <div className="rec-meta">{[item.subtitle, item.date].filter(Boolean).join(' · ')}</div>
        </div>
      </figcaption>
    </figure>
  )
}

function Entries({ group }: { group: RecognitionGroup }) {
  const [page, setPage] = useState(0)
  const [expanded, expand] = useState('')
  const size = group.id === 'achievements' ? 3 : 1
  const count = Math.ceil(group.items.length / size)
  const current = Math.min(count - 1, page)
  const items = group.items.slice(current * size, (current + 1) * size)
  const move = (offset: number) => {
    expand('')
    setPage((current + count + offset) % count)
  }
  return (
    <>
      <div aria-live="polite" aria-atomic="true">
        <div key={current} className="rec-content">
          {group.id === 'testimonials' ? (
            <Testimonial item={items[0]} />
          ) : group.id === 'certificates' ? (
            <Certificate item={items[0]} />
          ) : (
            <ul className="rec-list">
              {items.map((item) => (
                <Milestone
                  key={item.id}
                  item={item}
                  expanded={expanded === item.id}
                  toggle={() => expand(expanded === item.id ? '' : item.id)}
                />
              ))}
            </ul>
          )}
        </div>
      </div>
      {count > 1 && (
        <div className="rec-pager">
          <span>
            {current + 1} / {count}
          </span>
          <button type="button" onClick={() => move(-1)} aria-label="Previous page">
            <ArrowLeft size={17} />
          </button>
          <button type="button" onClick={() => move(1)} aria-label="Next page">
            <ArrowRight size={17} />
          </button>
        </div>
      )}
    </>
  )
}

export function RecognitionSection({ data, index }: { data: Recognition; index: number }) {
  const [selection, select] = useState(() => location.hash.slice(1))
  const group = data.groups.find((g) => g.id === selection) ?? data.groups[0]
  useEffect(() => {
    const sync = () => select(location.hash.slice(1))
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  const choose = (id: string) => {
    select(id)
    window.history.replaceState(history.state, '', '#' + id)
  }
  return (
    <section id="recognition" className="portfolio-chapter" aria-labelledby="recognition-heading">
      {data.groups.map((g) => (
        <span key={g.id} id={g.id} className="rec-anchor" aria-hidden="true" />
      ))}
      <div className="wrap">
        <div className="chapter-heading">
          <div className="chapter-label">
            <span aria-hidden="true">{String(index).padStart(2, '0')}</span>
            {data.groups.length === 1 && group.title !== data.title && group.title}
          </div>
          <div className="chapter-title">
            <h2 id="recognition-heading">
              {data.title}
              {!/[.?!]$/.test(data.title) && <span aria-hidden="true">.</span>}
            </h2>
          </div>
          {data.groups.length > 1 && (
            <div className="rec-tabs" role="tablist" aria-labelledby="recognition-heading">
              {data.groups.map((g, i) => (
                <button
                  type="button"
                  role="tab"
                  key={g.id}
                  id={'rec-tab-' + g.id}
                  aria-controls={'rec-panel-' + g.id}
                  aria-selected={g.id === group.id}
                  tabIndex={g.id === group.id ? 0 : -1}
                  onClick={() => choose(g.id)}
                  onKeyDown={(event) => {
                    const n = data.groups.length
                    const next = {
                      ArrowLeft: (i + n - 1) % n,
                      ArrowUp: (i + n - 1) % n,
                      ArrowRight: (i + 1) % n,
                      ArrowDown: (i + 1) % n,
                      Home: 0,
                      End: n - 1,
                    }[event.key]
                    if (next === undefined || event.altKey || event.ctrlKey || event.metaKey) return
                    event.preventDefault()
                    const id = data.groups[next].id
                    choose(id)
                    document.getElementById('rec-tab-' + id)?.focus()
                  }}
                >
                  {g.title}
                  <small aria-hidden="true">{String(g.items.length).padStart(2, '0')}</small>
                </button>
              ))}
            </div>
          )}
        </div>
        {data.groups.map((g) => (
          <div
            key={g.id}
            id={'rec-panel-' + g.id}
            hidden={g.id !== group.id}
            role={data.groups.length > 1 ? 'tabpanel' : 'group'}
            tabIndex={0}
            aria-label={g.title}
          >
            {g.id === group.id && <Entries group={group} />}
          </div>
        ))}
      </div>
    </section>
  )
}

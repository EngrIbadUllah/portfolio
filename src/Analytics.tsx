import { useEffect, useId, useState, type KeyboardEvent, type PointerEvent } from 'react'
import {
  Activity,
  ChartNoAxesCombined,
  Download,
  PanelsTopLeft,
  RefreshCw,
  ShieldCheck,
  UsersRound,
} from 'lucide-react'
import { request, type Portfolio } from './model'
import './analytics.css'

type Totals = Record<string, number>
type Day = {
  date: string
  views: number
  visits: number
  pages: Totals
  devices: Totals
  sources: Totals
}
type Traffic = { today: string; days: Day[] }
type Props = { content: Portfolio; update: (patch: Partial<Portfolio>) => void }
const number = new Intl.NumberFormat('en')
const shortDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})
const fullDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const metrics = [
  { key: 'views', label: 'Page views', Icon: Activity },
  { key: 'visits', label: 'Visits', Icon: UsersRound },
  { key: 'projects', label: 'Project views', Icon: PanelsTopLeft },
] as const
type Metric = (typeof metrics)[number]['key']

function period(data: Traffic, range: number) {
  const records = new Map(data.days.map((d) => [d.date, d]))
  const today = Date.parse(data.today)
  return Array.from({ length: range }, (_, index) => {
    const date = new Date(today - (range - 1 - index) * 86400000).toISOString().slice(0, 10)
    const day: Day = records.get(date) ?? {
      date,
      views: 0,
      visits: 0,
      pages: {},
      devices: {},
      sources: {},
    }
    const projects = Object.entries(day.pages).reduce(
      (sum, [key, value]) => (key.startsWith('project:') ? sum + value : sum),
      0,
    )
    return { ...day, projects }
  })
}
type Series = ReturnType<typeof period>

function exportDays(days: Series) {
  const rows = days.map((day) => [day.date, +day.views, +day.visits, +day.projects].join(','))
  const file = new Blob(
    [['Date (UTC),Page views,Estimated visits,Project views', ...rows].join('\r\n')],
    { type: 'text/csv;charset=utf-8;' },
  )
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = 'traffic-' + days[0].date + '-to-' + days[days.length - 1].date + '.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

function Chart({ days, metric }: { days: Series; metric: Metric }) {
  const [cursor, setCursor] = useState<number>()
  const gradient = useId()
  const last = days.length - 1
  const selected = cursor ?? last
  const active = days[selected]
  const name = metrics.find((m) => m.key === metric)!.label
  const peak = Math.max(...days.map((d) => d[metric]))
  const x = (index: number) => (index / last) * 100
  const y = (day: Series[number]) => 100 - (day[metric] / Math.max(peak, 1)) * 100
  const points = days.map((day, i) => x(i) + ',' + y(day)).join(' ')
  function inspect(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const position = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width))
    setCursor(Math.round(last * position))
  }
  function onKey(e: KeyboardEvent) {
    const destination = {
      ArrowLeft: selected - 1,
      ArrowDown: selected - 1,
      ArrowRight: selected + 1,
      ArrowUp: selected + 1,
      Home: 0,
      End: last,
    }[e.key]
    if (destination === undefined) return
    e.preventDefault()
    setCursor(Math.max(0, Math.min(last, destination)))
  }
  return (
    <div className="traffic-chart">
      <div className="traffic-chart-head">
        <h2>Daily {name.toLowerCase()}</h2>
        <div>
          {fullDate.format(Date.parse(active.date))} · <b>{number.format(active[metric])}</b>
        </div>
      </div>
      <div className="traffic-plot">
        <div className="traffic-scale" aria-hidden="true">
          <span>{number.format(peak || 1)}</span>
          <span>{peak && peak % 2 === 0 ? number.format(peak / 2) : ''}</span>
          <span>0</span>
        </div>
        <div
          className="traffic-series"
          role="slider"
          aria-label={'Daily ' + name.toLowerCase() + ' in UTC'}
          tabIndex={0}
          aria-valuemin={1}
          aria-valuemax={days.length}
          aria-valuenow={selected + 1}
          aria-valuetext={
            fullDate.format(Date.parse(active.date)) +
            ', ' +
            name +
            ' ' +
            number.format(active[metric])
          }
          onKeyDown={onKey}
          onPointerMove={inspect}
          onPointerDown={inspect}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse' && document.activeElement !== e.currentTarget)
              setCursor(undefined)
          }}
          onBlur={() => setCursor(undefined)}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity=".34" />
                <stop offset="100%" stopColor="currentColor" stopOpacity=".015" />
              </linearGradient>
            </defs>
            <polygon points={'0,100 ' + points + ' 100,100'} fill={'url(#' + gradient + ')'} />
            <polyline
              points={points}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span className="traffic-pointer" style={{ left: x(selected) + '%' }}>
            <span style={{ top: y(active) + '%' }} />
          </span>
        </div>
        <div className="traffic-dates" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((step) => (
            <span key={step}>
              {shortDate.format(Date.parse(days[Math.round((last * step) / 4)].date))}
            </span>
          ))}
        </div>
      </div>
      {!peak && <small>No {name.toLowerCase()} in this period.</small>}
    </div>
  )
}

function Breakdown({
  title,
  column,
  days,
  projectNames,
}: {
  title: string
  column: 'pages' | 'sources' | 'devices'
  days: Series
  projectNames?: Map<string, string>
}) {
  const totals = new Map<string, number>()
  for (const day of days) {
    for (const [key, value] of Object.entries(day[column])) {
      if (value > 0 && (column !== 'pages' || key.startsWith('project:')))
        totals.set(key, (totals.get(key) ?? 0) + value)
    }
  }
  const ranked = [...totals.entries()].sort((a, b) => b[1] - a[1])
  const sum = ranked.reduce((count, [, value]) => count + value, 0)
  const unit = column === 'sources' ? 'Visits' : 'Views'
  return (
    <section className="panel">
      <div className="row">
        <h2>{title}</h2>
        <small>{unit}</small>
      </div>
      {ranked.length ? (
        <ul className="traffic-list">
          {(column === 'pages' ? ranked.slice(0, 5) : ranked).map(([key, value]) => {
            const label = projectNames
              ? projectNames.get(key.slice('project:'.length)) || 'Removed project'
              : key
            return (
              <li key={key}>
                <span title={label}>{label}</span>
                <b>{number.format(value)}</b>
                <div aria-hidden="true">
                  <i style={{ width: (value / sum) * 100 + '%' }} />
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="hint">
          No {column === 'pages' ? 'project views' : unit.toLowerCase()} in this period.
        </p>
      )}
    </section>
  )
}

export function Analytics({ content, update }: Props) {
  const [data, setData] = useState<Traffic>()
  const [range, setRange] = useState(30)
  const [metric, setMetric] = useState<Metric>('views')
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const enabled = content.analyticsEnabled !== false
  async function refresh() {
    setBusy(true)
    setError('')
    try {
      setData(await request<Traffic>('analytics'))
    } catch (e) {
      setData(undefined)
      setError(e instanceof Error ? e.message : 'Unable to load traffic data.')
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    void refresh()
  }, [])
  const days = data ? period(data, range) : []
  const populated = days.some((day) => day.views)
  return (
    <div className="traffic">
      <div className="traffic-tools">
        <div className="traffic-period" role="group" aria-label="Reporting period">
          {[7, 30, 90].map((n) => (
            <button key={n} type="button" onClick={() => setRange(n)} aria-pressed={range === n}>
              {n} days
            </button>
          ))}
        </div>
        <button type="button" className="btn" disabled={busy} onClick={refresh}>
          <RefreshCw size={16} aria-hidden="true" className={busy ? 'traffic-spin' : ''} />
          Refresh
        </button>
        <button
          type="button"
          className="btn"
          disabled={busy || !data}
          onClick={() => exportDays(days)}
          title="Download daily totals"
        >
          <Download size={16} aria-hidden="true" />
          Export CSV
        </button>
      </div>
      {busy && (
        <span role="status" className={data ? 'sr' : 'hint'}>
          Loading analytics…
        </span>
      )}
      {error && (
        <div className="problem" role="alert">
          {error}
          <button type="button" onClick={refresh}>
            Retry
          </button>
        </div>
      )}
      {data && (
        <>
          <section className="panel traffic-trend" aria-label="Traffic over time" aria-busy={busy}>
            <div className="traffic-metrics" role="group" aria-label="Chart metric">
              {metrics.map(({ key, label, Icon }) => {
                const total = days.reduce((sum, day) => sum + day[key], 0)
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={metric === key}
                    onClick={() => setMetric(key)}
                  >
                    <span>
                      <Icon size={16} aria-hidden="true" />
                      {label}
                    </span>
                    <strong>{number.format(total)}</strong>
                  </button>
                )
              })}
            </div>
            {populated ? (
              <Chart days={days} key={range} metric={metric} />
            ) : (
              <div className="traffic-empty" role="status">
                <ChartNoAxesCombined size={28} aria-hidden="true" />
                <h2>No views in the last {range} days</h2>
                <p className="hint">
                  {enabled
                    ? 'Refresh after someone visits the homepage or a public project page.'
                    : 'Enable tracking and save to start counting visits.'}
                </p>
              </div>
            )}
          </section>
          {populated && (
            <div className="traffic-breakdown">
              <Breakdown
                days={days}
                column="pages"
                title="Top projects"
                projectNames={
                  new Map(content.projects.map((project) => [project.id, project.title]))
                }
              />
              <Breakdown days={days} column="sources" title="Sources" />
              <Breakdown days={days} column="devices" title="Devices" />
            </div>
          )}
        </>
      )}
      <section className="panel traffic-settings">
        <ShieldCheck size={21} aria-hidden="true" />
        <div>
          <h2>Visitor tracking</h2>
          <p className="hint">
            Visits are estimated per tab per UTC day. Reports show up to 90 days of daily totals.
            Save changes to apply this setting.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="Visitor tracking"
          onClick={() => update({ analyticsEnabled: !enabled })}
        >
          {enabled ? 'On' : 'Off'}
          <span aria-hidden="true" />
        </button>
      </section>
    </div>
  )
}

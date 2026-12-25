import { check, read, update } from './database.mjs'
import { publicSnapshot } from './content.mjs'
import { authorized } from './auth.mjs'
const devices = ['Mobile', 'Tablet', 'Desktop']
const sources = ['Direct', 'Search', 'LinkedIn', 'GitHub', 'Social', 'Other', 'Internal']

// Persist daily totals only. No event log, IP, identifier, user agent, or referrer URL.
export function windowOf(days, now = Date.now()) {
  const iso = (ts) => new Date(ts).toISOString().slice(0, 10)
  const today = iso(now)
  const start = iso(now - 89 * 86400000)
  return { today, days: days.filter((row) => row.date >= start && row.date <= today) }
}

export async function analytics() {
  return windowOf((await read('analytics')).days)
}

export async function visit(req, sessionId, data) {
  const get = (k) => req.headers.get(k)
  if (
    get('dnt') === '1' ||
    get('sec-gpc') === '1' ||
    get('purpose') === 'prefetch' ||
    /bot\b|spider|crawler|preview|lighthouse|headless|facebookexternalhit|slurp|curl\/|wget\//i.test(
      get('user-agent') || '',
    ) ||
    (sessionId && (await authorized(sessionId)))
  )
    return
  check(
    data &&
      typeof data.page === 'string' &&
      devices.includes(data.device) &&
      (data.source === null || sources.includes(data.source)),
    400,
    'Invalid view.',
  )
  const { content } = publicSnapshot((await read('portfolio')).state)
  if (content.analyticsEnabled === false) return
  check(
    data.page === 'home' || content.projects.some((p) => 'project:' + p.id === data.page),
    400,
    'Unknown page.',
  )
  await update('analytics', (doc) => {
    const { today, days } = windowOf(doc.days)
    let day = days.find((d) => d.date === today)
    if (!day) {
      day = { date: today, views: 0, visits: 0, pages: {}, sources: {}, devices: {} }
      days.push(day)
    }
    const add = (bucket, key) => {
      bucket[key] = (bucket[key] || 0) + 1
    }
    day.views++
    add(day.pages, data.page)
    add(day.devices, data.device)
    if (data.source) {
      day.visits++
      add(day.sources, data.source)
    }
    doc.days = days
  })
}

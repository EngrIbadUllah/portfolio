import type { Portfolio } from './model'

function source() {
  if (!document.referrer) return 'Direct'
  try {
    const host = new URL(document.referrer).hostname
    if (host === location.hostname) return 'Internal'
    if (/(^|\.)(linkedin\.com|lnkd\.in)$/.test(host)) return 'LinkedIn'
    if (/(^|\.)github\.com$/.test(host)) return 'GitHub'
    if (/(^|\.)(google|bing|duckduckgo|yahoo|baidu|brave|yandex)\./.test(host)) return 'Search'
    if (
      /(^|\.)(facebook\.com|instagram\.com|whatsapp\.com|x\.com|twitter\.com|t\.co|reddit\.com|youtube\.com|tiktok\.com)$/.test(
        host,
      )
    )
      return 'Social'
  } catch {}
  return 'Other'
}

// A tab holds only the UTC day of its first pageview. No persistent identifier or cookie.
let counted = false
export function recordView(content: Portfolio, page = 'home') {
  if (
    counted ||
    content.analyticsEnabled === false ||
    navigator.webdriver ||
    navigator.doNotTrack === '1' ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl ||
    location.hostname !== 'www.ibadullah.tech'
  )
    return
  counted = true
  const send = () => {
    if (document.visibilityState !== 'visible') return
    document.removeEventListener('visibilitychange', send)
    const today = new Date().toISOString().slice(0, 10)
    let first = true
    try {
      first = sessionStorage.getItem('iu-visit-day') !== today
      sessionStorage.setItem('iu-visit-day', today)
    } catch {
      first = source() !== 'Internal'
    }
    const device = innerWidth < 700 ? 'Mobile' : innerWidth < 1060 ? 'Tablet' : 'Desktop'
    void fetch('/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page, device, source: first ? source() : null }),
      referrerPolicy: 'origin',
      keepalive: true,
    }).catch(() => {}) // Analytics must never interrupt browsing.
  }
  if (document.visibilityState === 'visible') send()
  else document.addEventListener('visibilitychange', send)
}

import type defaults from './defaults.json'
export type RecognitionItem = {
  id: string
  visible: boolean
  title: string
  subtitle: string
  date: string
  body: string
  url: string
  asset: string
}
export type RecognitionGroup = {
  id: 'achievements' | 'certificates' | 'testimonials'
  title: string
  visible: boolean
  items: RecognitionItem[]
}
export type Recognition = { title: string; visible: boolean; groups: RecognitionGroup[] }
export const emptyRecognition = (): Recognition => ({
  title: 'Recognition',
  visible: true,
  groups: [
    { id: 'achievements', title: 'Achievements', visible: true, items: [] },
    { id: 'certificates', title: 'Certificates', visible: true, items: [] },
    { id: 'testimonials', title: 'Testimonials', visible: true, items: [] },
  ],
})
export { projectPath, pageSettings, sharePreview } from './publication.mjs'
export type ProjectPageSettings = {
  slug: string
  title: string
  description: string
  image: string
  alt: string
  cta: string
  indexable: boolean
}
export type Project = Omit<(typeof defaults)['projects'][number], 'page'> & {
  page?: ProjectPageSettings
}
export type Portfolio = Omit<typeof defaults, 'recognition' | 'projects'> & {
  projects: Project[]
  recognition?: Recognition
  shareImage?: string
  shareAlt?: string
  analyticsEnabled?: boolean
}
export type Job = Portfolio['experience'][number]
export type Skill = Portfolio['skills'][number]
export type Section = Portfolio['sections'][number]
export type Education = Portfolio['education'][number]
export type Snapshot = {
  revision: number
  content: Portfolio
  savedAt?: string
}
export type Media = { id: string; name: string; type: string; size: number; createdAt: string }
export function visibleSections(content: Portfolio): Section[] {
  return content.sections.filter(
    (s) =>
      s.visible &&
      (s.id === 'about' ||
        content[s.id as 'projects' | 'experience' | 'skills']?.some((x) => x.visible)),
  )
}

export const mediaUrl = (id: string) => '/api/media/' + encodeURIComponent(id)
export const references = (content: Portfolio) =>
  new Set(
    [
      content.portrait,
      content.cv,
      content.shareImage || '',
      ...(content.recognition?.groups.flatMap((g) => g.items.map((item) => item.asset)) ?? []),
      ...content.projects.flatMap((p) => [p.image, p.mobileImage, p.page?.image || '']),
    ].filter(Boolean),
  )

async function api<T>(path: string, options: RequestInit): Promise<T> {
  const res = await fetch('/api/' + path, { ...options, cache: 'no-store' })
  if (!res.headers.get('Content-Type')?.includes('application/json'))
    throw new Error('The server is unavailable. Please try again.')
  const result = await res.json()
  if (!res.ok) throw new Error(result.error || 'The request failed. Try again.')
  return result
}

export function request<T>(path: string, data?: unknown): Promise<T> {
  return api<T>(
    path,
    data === undefined
      ? {}
      : {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        },
  )
}

// Keep every request below the hosting provider's function body limit.
const chunkSize = 3 * 1024 * 1024

export async function uploadMedia(file: File, progress: (part: number, count: number) => void) {
  const headers = { 'Content-Type': file.type, 'X-File-Name': encodeURIComponent(file.name) }
  const parts = Math.ceil(file.size / chunkSize)
  if (parts <= 1) return api<Media>('media', { method: 'POST', headers, body: file })
  const id = crypto.randomUUID()
  for (let part = 0; part < parts; part++) {
    progress(part + 1, parts)
    const body = file.slice(part * chunkSize, (part + 1) * chunkSize, file.type)
    const result = await api<Media | { ok: true }>('media', {
      method: 'POST',
      body,
      headers: {
        ...headers,
        'X-Upload-Id': id,
        'X-Part': String(part),
        'X-Parts': String(parts),
      },
    })
    if (part === parts - 1 && 'id' in result) return result
    if (!('ok' in result) || result.ok !== true) break
  }
  throw new Error('Upload could not be confirmed. Refresh the library before trying again.')
}

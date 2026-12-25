// Keep the same routes in HTML, social tags, Studio and the project gallery.
export const siteOrigin = 'https://www.ibadullah.tech'
const builtIn = new Map([
  ['raahiq', 'raahiq'],
  ['campus', 'campusora'],
  ['wallet', 'agent-wallet'],
  ['clinic', 'dr-alaf-khan-clinic'],
  ['cafe', 'dream-cafe'],
])
export const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
function slugify(value) {
  return value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 72)
    .replace(/^-+|-+$/g, '')
}
export function projectSlug(project) {
  return (
    project.page?.slug?.trim() ||
    builtIn.get(project.id) ||
    slugify(project.title) ||
    slugify(project.id) ||
    'project'
  )
}
export function projectPath(project) {
  return '/projects/' + projectSlug(project)
}
/** @param {import('./model').Project} [project] */
export function sharePreview(project) {
  if (project?.page?.image) return '/api/media/' + encodeURIComponent(project.page.image)
  if (project?.image) return '/api/media/' + encodeURIComponent(project.image)
  return '/social/' + (builtIn.has(project?.id) ? project.id : 'portfolio') + '.jpg'
}
export function pageSettings(project) {
  return {
    title: '',
    description: '',
    image: '',
    alt: '',
    cta: '',
    indexable: true,
    ...project.page,
    slug: projectSlug(project),
  }
}

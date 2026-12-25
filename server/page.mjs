import { readFile } from 'node:fs/promises'
import { embed, publicSnapshot, initial } from './content.mjs'
import { read } from './database.mjs'
import { projectPath, sharePreview, siteOrigin } from '../src/publication.mjs'

const home = siteOrigin + '/'
const escape = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const indexed = (p) => p.page?.indexable !== false
function sitemap(projects) {
  const urls = [home, ...projects.filter(indexed).map((p) => siteOrigin + projectPath(p))]
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls.map((url) => '<url><loc>' + escape(url) + '</loc></url>').join('\n') +
      '\n</urlset>',
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
}
function sharing(content, project) {
  if (project) {
    const path = sharePreview(project)
    const alt = project.page?.image
      ? project.page.alt
      : project.image
        ? project.alt
        : project.title + ' · ' + content.name
    return { path, alt }
  }
  if (content.shareImage)
    return { path: '/api/media/' + encodeURIComponent(content.shareImage), alt: content.shareAlt }
  return { path: sharePreview(), alt: content.name }
}
function metadata(c, p, canonical, portrait) {
  const { path, alt } = sharing(c, p)
  const image = siteOrigin + path
  const title = p ? p.page?.title || p.title + ' — ' + c.name : c.siteTitle
  const description = p ? p.page?.description || p.summary : c.siteDescription
  const author = { '@type': 'Person', name: c.name, url: home }
  const card = 'summary_large_image'
  const structured = p
    ? {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        name: p.title,
        headline: title,
        description,
        url: canonical,
        author,
        image,
        keywords: p.stack,
        genre: p.category,
        ...(p.url && { about: { '@type': 'WebSite', name: p.title, url: p.url } }),
      }
    : {
        '@context': 'https://schema.org',
        ...author,
        jobTitle: c.roles[0],
        image: portrait ? siteOrigin + portrait : undefined,
        sameAs: [c.github, c.linkedin].filter(Boolean),
        subjectOf: c.projects.filter(indexed).map((item) => ({
          '@type': 'CreativeWork',
          name: item.title,
          url: siteOrigin + projectPath(item),
        })),
      }
  const meta = (name, value) =>
    '<meta ' +
    (name.startsWith('og:') ? 'property' : 'name') +
    '="' +
    name +
    '" content="' +
    escape(value) +
    '"/>'
  const tags = [
    '<link rel="canonical" href="' + escape(canonical) + '"/>',
    meta('author', c.name),
    meta('robots', p && !indexed(p) ? 'noindex, follow' : 'index, follow, max-image-preview:large'),
    meta('og:url', canonical),
    meta('og:type', p ? 'article' : 'profile'),
    meta('og:site_name', c.name),
    meta('og:title', title),
    meta('og:description', description),
    meta('og:image', image),
    meta('og:image:alt', alt),
    ...(path.startsWith('/social/')
      ? [
          meta('og:image:width', '1200'),
          meta('og:image:height', '630'),
          meta('og:image:type', 'image/jpeg'),
        ]
      : []),
    meta('twitter:card', card),
    meta('twitter:title', title),
    meta('twitter:description', description),
    meta('twitter:image', image),
    meta('twitter:image:alt', alt),
    ...(!p && portrait ? ['<link rel="preload" as="image" href="' + escape(portrait) + '"/>'] : []),
    '<script type="application/ld+json">' +
      JSON.stringify(structured).replaceAll('<', '\\u003c') +
      '</script>',
  ]
  return { siteTitle: title, siteDescription: description, tags: tags.join('\n') }
}
const headers = {
  'Content-Type': 'text/html; charset=utf-8',
  'Content-Security-Policy':
    "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https://formsubmit.co; form-action 'self'",
}
function missing() {
  return new Response(
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Project unavailable</title><main style="padding:10vw;font:18px system-ui;color:#101216"><h1>Project unavailable</h1><a style="color:#234ae1" href="/#projects">Browse published projects</a></main></html>',
    { status: 404, headers: { ...headers, 'X-Robots-Tag': 'noindex' } },
  )
}
export async function page(path) {
  if (path.startsWith('/admin')) {
    const shell = await readFile(process.cwd() + '/server/shell.html', 'utf8')
    return new Response(
      shell.replace('<title>Portfolio</title>', '<title>Portfolio Studio</title>'),
      {
        headers: {
          ...headers,
          'Content-Security-Policy': headers['Content-Security-Policy'] + ' https://formsubmit.co',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      },
    )
  }
  const doc =
    process.env.VERCEL_ENV === 'preview' && !process.env.BLOB_READ_WRITE_TOKEN
      ? { state: initial, history: [] }
      : await read('portfolio')
  const snapshot = publicSnapshot(doc.state)
  const c = snapshot.content
  if (path === '/sitemap.xml') return sitemap(c.projects)
  const route = path.replace(/\/$/, '')
  const project = c.projects.find((p) => projectPath(p) === route)
  if (path.startsWith('/projects/') && !project) {
    // Follow recent renames only when the same public project is still available.
    for (const revision of doc.history || []) {
      const previous = publicSnapshot(revision).content.projects.find(
        (p) => projectPath(p) === route,
      )
      if (!previous) continue
      const current = c.projects.find((p) => p.id === previous.id)
      if (current)
        return new Response(null, {
          status: 307,
          headers: { Location: siteOrigin + projectPath(current) },
        })
      break
    }
    return missing()
  }
  const shell = await readFile(process.cwd() + '/server/shell.html', 'utf8')
  const portrait = c.portraitVisible
    ? c.portrait
      ? '/api/media/' + encodeURIComponent(c.portrait)
      : '/ibad.png'
    : ''
  const canonical = project ? siteOrigin + projectPath(project) : home
  const head = metadata(c, project, canonical, portrait)
  let html = embed(shell, snapshot, head).replace('</head>', () => head.tags + '</head>')
  if (project) {
    const { renderProject } = await import('./generated/render.mjs')
    const markup = renderProject(c, project, canonical)
    html = html
      .replace('<html ', '<html data-theme="light" ')
      .replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div>')
  } else {
    const links = c.projects
      .filter(indexed)
      .map((p) => '<li><a href="' + escape(projectPath(p)) + '">' + escape(p.title) + '</a></li>')
      .join('')
    html = html.replace(
      '<noscript></noscript>',
      () =>
        '<noscript><h1>' +
        escape(c.name) +
        '</h1><p>' +
        escape(c.intro) +
        '</p><ul>' +
        links +
        '</ul></noscript>',
    )
  }
  return new Response(html, {
    headers:
      project && !indexed(project) ? { ...headers, 'X-Robots-Tag': 'noindex, follow' } : headers,
  })
}

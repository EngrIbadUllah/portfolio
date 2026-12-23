import { readFile } from 'node:fs/promises'
import { embed, publicSnapshot, initial } from './content.mjs'
import { read } from './database.mjs'
const site = 'https://www.ibadullah.tech/'
const escape = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export async function page(admin) {
  const shell = await readFile(process.cwd() + '/server/shell.html', 'utf8')
  const headers = {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy':
      "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https://formsubmit.co; form-action 'self'",
  }
  if (admin) {
    headers['Content-Security-Policy'] += ' https://formsubmit.co'
    headers['X-Robots-Tag'] = 'noindex, nofollow'
    return new Response(
      shell.replace('<title>Portfolio</title>', '<title>Portfolio Studio</title>'),
      { headers },
    )
  }
  const state =
    process.env.VERCEL_ENV === 'preview' && !process.env.BLOB_READ_WRITE_TOKEN
      ? initial
      : (await read('portfolio')).state
  const snapshot = publicSnapshot(state)
  const c = snapshot.content
  const image = c.portraitVisible
    ? site + (c.portrait ? 'api/media/' + c.portrait : 'ibad.png')
    : ''
  const profile = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    url: site,
    name: c.name,
    jobTitle: c.roles[0],
    image: image || undefined,
    sameAs: [c.github, c.linkedin].filter(Boolean),
  }
  const meta = [
    '<link rel="canonical" href="' + site + '"/>',
    '<meta property="og:url" content="' + site + '"/>',
    '<meta property="og:type" content="profile"/>',
    '<meta property="og:title" content="' + escape(c.siteTitle) + '"/>',
    '<meta property="og:description" content="' + escape(c.siteDescription) + '"/>',
    ...(image
      ? [
          '<link rel="preload" as="image" href="' + image + '"/>',
          '<meta property="og:image" content="' + image + '"/>',
          '<meta property="og:image:alt" content="' + escape(c.portraitAlt) + '"/>',
        ]
      : []),
    '<meta name="twitter:card" content="summary"/>',
    '<script type="application/ld+json">' +
      JSON.stringify(profile).replaceAll('<', '\\u003c') +
      '</script>',
  ].join('\n')
  const html = embed(shell, snapshot)
    .replace('</head>', () => meta + '</head>')
    .replace(
      '<noscript></noscript>',
      () => '<noscript>' + escape(c.name) + ' · ' + escape(c.intro) + '</noscript>',
    )
  return new Response(html, { headers })
}

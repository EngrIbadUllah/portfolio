import { pageSettings, validSlug } from '../src/publication.mjs'
import scenes from '../src/scenes.json' with { type: 'json' }
import defaults from '../src/defaults.json' with { type: 'json' }

export const initial = { revision: 0, content: defaults }

// Give pre-page revisions their own editable metadata. Never reorder projects,
// write during a read, or reapply defaults to fields the owner cleared.
function withPage(project) {
  if (project.page !== undefined) return project
  const original = defaults.projects.find(
    (p) => p.id === project.id && p.title === project.title && p.summary === project.summary,
  )
  return { ...project, page: original ? { ...original.page } : pageSettings(project) }
}
export function studioSnapshot(state) {
  return {
    ...state,
    content: { ...state.content, projects: state.content.projects.map(withPage) },
  }
}

// Shared by Vite and the local server. Escape markup before inserting edited text into HTML.
export function embed(html, snapshot, metadata = snapshot.content) {
  const data = JSON.stringify(snapshot).replaceAll('<', '\\u003c')
  const tag = '<script type="application/json" id="site-data">' + data + '</script>'
  const placeholder = /<script type="application\/json" id="site-data">[\s\S]*?<\/script>/
  if (metadata?.siteTitle) {
    const escape = (s) =>
      s
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
    html = html
      .replace(/<title>.*?<\/title>/s, () => '<title>' + escape(metadata.siteTitle) + '</title>')
      .replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
        () => '<meta name="description" content="' + escape(metadata.siteDescription) + '" />',
      )
  }
  return placeholder.test(html)
    ? html.replace(placeholder, () => tag)
    : html.replace('</head>', () => tag + '\n</head>')
}

function check(ok, message) {
  if (!ok) throw new Error(message)
}
function text(value, max, label, allowBlank = false) {
  check(
    typeof value === 'string' &&
      (allowBlank || value.trim()) &&
      value.length <= max &&
      !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value),
    'Check ' + label + ' (' + (allowBlank ? '0' : '1') + '–' + max + ' characters).',
  )
  return value.trim()
}
function bool(v) {
  check(typeof v === 'boolean', 'Check visibility settings.')
  return v
}
function number(v, min, max) {
  check(Number.isFinite(v) && v >= min && v <= max, 'Check portrait position.')
  return v
}
function url(v, label) {
  const value = text(v, 500, label, true)
  if (!value) return ''
  let parsed
  try {
    parsed = new URL(value)
  } catch {}
  check(
    parsed?.protocol === 'https:' &&
      !parsed.username &&
      !parsed.password &&
      /^https:\/\//i.test(value) &&
      !/\s/.test(value),
    'Use a complete HTTPS address for ' + label + '.',
  )
  return value
}
function tags(values, max, len, label, required = false) {
  check(
    Array.isArray(values) && values.length <= max && (!required || values.length > 0),
    'Check ' + label + ' (up to ' + max + ').',
  )
  return [...new Set(values.map((v) => text(v, len, label)))]
}
// Older revisions can still be restored without a case study.
function caseStudy(study, key) {
  if (study === undefined)
    return { enabled: false, headline: '', challenge: '', solution: '', result: '', caption: '' }
  const enabled = bool(study?.enabled)
  return {
    enabled,
    headline: text(study.headline ?? '', 100, key + ' case study headline', !enabled),
    challenge: text(study.challenge ?? '', 850, key + ' challenge', !enabled),
    solution: text(study.solution ?? '', 1400, key + ' solution', !enabled),
    result: text(study.result ?? '', 850, key + ' result', !enabled),
    caption: text(study.caption ?? '', 220, key + ' screenshot caption', true),
  }
}
export const namedMedia = (content) =>
  new Set(
    [
      content.cv,
      content.shareImage,
      content.portrait,
      ...(content.recognition?.groups.flatMap((g) => g.items.map((item) => item.asset)) ?? []),
      ...content.projects.flatMap((p) => [p.image, p.mobileImage, p.page?.image]),
    ].filter(Boolean),
  )
export function cleanContent(input, media = []) {
  const files = new Map(media.map((m) => [m.id, m]))
  function asset(id, kind) {
    if (id === '') return ''
    const file = files.get(id)
    check(
      file &&
        (kind === 'CV'
          ? file.type === 'application/pdf'
          : file.type.startsWith('image/') ||
            (kind === 'attachment' && file.type === 'application/pdf')),
      'Choose an existing ' + kind + ' in the media library.',
    )
    return id
  }
  function rows(key, max, convert, source = input) {
    const values = source[key],
      ids = new Set()
    check(
      Array.isArray(values) && values.length <= max,
      'Check ' + key + ' (up to ' + max + ' entries).',
    )
    return values.map((v, i) => {
      check(
        v && typeof v.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(v.id) && !ids.has(v.id),
        'Check the IDs in ' + key + '.',
      )
      ids.add(v.id)
      return { id: v.id, visible: bool(v.visible), ...convert(v, key + ' #' + (i + 1)) }
    })
  }
  function recognition(section) {
    const ids = ['achievements', 'certificates', 'testimonials']
    const groups = rows(
      'groups',
      ids.length,
      (group) => {
        check(ids.includes(group.id), 'Unknown recognition group.')
        const quote = group.id === 'testimonials'
        const credential = group.id === 'certificates'
        const items = rows(
          'items',
          30,
          (item, key) => {
            const label = group.id + ' ' + key
            return {
              title: text(
                item.title,
                96,
                label + (quote ? ' client name' : ' title'),
                !item.visible,
              ),
              subtitle: text(
                item.subtitle,
                100,
                label + (credential ? ' issuer' : ' subtitle'),
                !credential || !item.visible,
              ),
              date: text(item.date, 48, label + ' date', true),
              body: text(
                item.body,
                600,
                label + (quote ? ' quote' : ' details'),
                !quote || !item.visible,
              ),
              url: url(item.url, label + ' link'),
              asset: asset(item.asset, quote ? 'avatar' : 'attachment'),
            }
          },
          group,
        )
        return { title: text(group.title, 32, 'group title'), items }
      },
      section,
    )
    check(groups.length === ids.length, 'Keep all three recognition groups.')
    return {
      title: text(section.title, 48, 'recognition title'),
      visible: bool(section.visible),
      groups,
    }
  }
  const email = text(input?.email, 120, 'contact email', true)
  check(
    !email || /^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email),
    'Enter a valid contact email.',
  )
  const github = url(input.github, 'GitHub'),
    linkedin = url(input.linkedin, 'LinkedIn')
  check(
    !input.contactVisible || email || github || linkedin,
    'Add an email or social profile, or hide Contact.',
  )
  const sections = rows('sections', 4, (s) => {
    check(
      defaults.sections.some((d) => d.id === s.id),
      'Unknown section.',
    )
    return {
      label: text(s.label, 18, 'navigation label'),
      title: text(s.title, 56, 'section title'),
    }
  })
  check(sections.length === 4, 'Keep all four section settings.')
  const slugs = new Set()
  function projectPage(p, key) {
    check(
      p.page === undefined || (p.page && typeof p.page === 'object' && !Array.isArray(p.page)),
      'Check ' + key + ' page settings.',
    )
    const page = pageSettings(withPage(p))
    const slug = text(page.slug, 72, key + ' URL')
    check(
      validSlug.test(slug),
      'Use lowercase letters, numbers and single hyphens for ' + key + ' URL.',
    )
    check(
      !slugs.has(slug),
      'Another project already uses /projects/' + slug + '. Choose a different URL.',
    )
    slugs.add(slug)
    return {
      slug,
      title: text(page.title, 80, key + ' search title', true),
      description: text(page.description, 200, key + ' search description', true),
      image: asset(page.image, 'sharing image'),
      alt: text(page.alt, 140, key + ' sharing image description', !page.image),
      cta: text(page.cta, 42, key + ' contact button', true),
      indexable: bool(page.indexable),
    }
  }
  const projects = rows('projects', 60, (p, key) => {
    check(!p.mobileImage || p.image, 'Choose a desktop cover before adding a mobile screenshot.')
    return {
      title: text(p.title, 80, key + ' title'),
      category: text(p.category, 60, key + ' category'),
      summary: text(p.summary, 260, key + ' summary'),
      detail: text(p.detail, 3000, key + ' details'),
      study: caseStudy(p.study, key),
      page: projectPage(p, key),
      stack: tags(p.stack, 16, 42, key + ' technologies'),
      url: url(p.url, key + ' project link'),
      source: url(p.source, key + ' source link'),
      link: text(p.link, 32, key + ' button label', !p.url) || 'Visit website',
      image: asset(p.image, 'project photo'),
      alt: text(p.alt, 140, key + ' photo description', !p.image),
      mobileImage: asset(p.mobileImage ?? '', 'mobile screenshot'),
      mobileAlt: text(p.mobileAlt ?? '', 140, key + ' mobile image description', !p.mobileImage),
    }
  })
  const experience = rows('experience', 30, (v, key) => ({
    company: text(v.company, 100, key + ' organization'),
    role: text(v.role, 100, key + ' role'),
    date: text(v.date, 65, key + ' dates'),
    body: text(v.body, 1600, key + ' description'),
  }))
  const skills = rows('skills', 30, (v, key) => {
    check(
      ['code', 'book', 'layers', 'tools', 'globe', 'people'].includes(v.icon),
      'Select an icon for ' + key + '.',
    )
    return {
      title: text(v.title, 80, key + ' title'),
      body: text(v.body, 650, key + ' description'),
      icon: v.icon,
    }
  })
  const education = rows('education', 12, (v, key) => ({
    degree: text(v.degree, 100, key + ' qualification'),
    school: text(v.school, 120, key + ' school'),
    period: text(v.period, 65, key + ' dates', true),
  }))
  check(scenes.includes(input.scene ?? defaults.scene), 'Choose a background for your portrait.')
  if (input.recognition !== undefined) check(input.recognition, 'Check recognition settings.')
  return {
    name: text(input.name, 46, 'display name'),
    homeLabel: text(input.homeLabel, 16, 'home label'),
    scene: input.scene ?? defaults.scene,
    intro: text(input.intro, 320, 'introduction'),
    roles: tags(input.roles, 8, 42, 'roles', true),
    location: text(input.location, 64, 'location', true),
    portrait: asset(input.portrait, 'portrait'),
    portraitAlt: text(input.portraitAlt, 140, 'portrait description'),
    portraitVisible: bool(input.portraitVisible),
    portraitX: number(input.portraitX, 0, 100),
    portraitY: number(input.portraitY, 0, 100),
    portraitZoom: number(input.portraitZoom, 100, 200),
    cv: asset(input.cv, 'CV'),
    cvLabel: text(input.cvLabel, 24, 'CV button'),
    cvVisible: bool(input.cvVisible),
    workLabel: text(input.workLabel, 24, 'work button'),
    contactLabel: text(input.contactLabel, 20, 'contact button'),
    contactTitle: text(input.contactTitle, 72, 'contact heading'),
    contactVisible: bool(input.contactVisible),
    footerName: text(input.footerName, 75, 'footer name'),
    github,
    linkedin,
    email,
    shareImage: asset(input.shareImage ?? '', 'homepage sharing image'),
    shareAlt: text(
      input.shareAlt ?? '',
      140,
      'homepage sharing image description',
      !input.shareImage,
    ),
    analyticsEnabled: bool(input.analyticsEnabled ?? true),
    siteTitle: text(input.siteTitle, 120, 'browser title'),
    siteDescription: text(input.siteDescription, 280, 'page description'),
    technologies: tags(input.technologies, 20, 32, 'technology strip'),
    techVisible: bool(input.techVisible),
    bio: text(input.bio, 1500, 'biography'),
    learning: text(input.learning, 1200, 'interests', true),
    sections,
    projects,
    experience,
    skills,
    education,
    ...(input.recognition !== undefined && { recognition: recognition(input.recognition) }),
  }
}
export function publicSnapshot(state) {
  const { revision, content: c } = studioSnapshot(state)
  const { recognition, ...rest } = c
  const groups = recognition?.visible
    ? recognition.groups
        .filter((g) => g.visible)
        .map((g) => ({
          ...g,
          items: g.items.filter((item) => item.visible),
        }))
        .filter((g) => g.items.length > 0)
    : []
  const show = (key) => c.sections.some((s) => s.id === key && s.visible)
  const list = (key, chapter = key) => (show(chapter) ? c[key].filter((v) => v.visible) : [])
  return {
    revision,
    content: {
      ...rest,
      ...(groups.length > 0 && { recognition: { ...recognition, groups } }),
      sections: c.sections.filter((s) => s.visible),
      projects: list('projects').map(({ study, ...p }) => (study?.enabled ? { ...p, study } : p)),
      experience: list('experience'),
      skills: list('skills'),
      education: list('education', 'about'),
      ...(!show('about') && { bio: '', learning: '' }),
      ...(!c.contactVisible && { email: '', github: '', linkedin: '' }),
      ...(!c.portraitVisible && { portrait: '', portraitAlt: '' }),
      ...(!c.cvVisible && { cv: '' }),
      ...(!c.techVisible && { technologies: [] }),
    },
  }
}

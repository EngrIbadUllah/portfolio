import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import {
  Blocks,
  BookOpen,
  Braces,
  Cpu,
  FileText,
  GitBranch,
  Globe2,
  Layers,
  LayoutGrid,
  SquareTerminal,
  Users,
  Wrench,
} from 'lucide-react'
import {
  siCplusplus,
  siHtml5,
  siCss,
  siJavascript,
  siReact,
  siTailwindcss,
  siGit,
  siGithub,
  siSupabase,
  siVercel,
  siWordpress,
  siTypescript,
  siPython,
  siFlask,
  siLeaflet,
} from 'simple-icons'
import type { Job, Skill } from './model'

export function Experience({ jobs }: { jobs: Job[] }) {
  const [choice, choose] = useState<string | null>(null)
  const active = choice === '' ? '' : (jobs.find((j) => j.id === choice)?.id ?? jobs[0]?.id)
  return (
    <ol className="career-list">
      {jobs.map((job, i) => {
        const expanded = job.id === active
        const label = 'job-' + job.id,
          details = 'role-' + job.id
        return (
          <li
            key={job.id}
            data-open={expanded}
            style={{ '--order': Math.min(i, 5) } as CSSProperties}
          >
            <h3>
              <button
                id={label}
                type="button"
                className="career-role"
                aria-expanded={expanded}
                aria-controls={details}
                onClick={() => choose(expanded ? '' : job.id)}
              >
                <span className="career-when">{job.date}</span>
                <span className="career-company">
                  {job.company}
                  <span>{job.role}</span>
                </span>
                <span className="career-expand" aria-hidden="true" />
              </button>
            </h3>
            <div
              id={details}
              className="career-details"
              aria-hidden={!expanded}
              aria-labelledby={label}
            >
              <div>
                <p>{job.body}</p>
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

const groups = {
  code: Braces,
  book: BookOpen,
  layers: Layers,
  tools: Wrench,
  globe: Globe2,
  people: Users,
  highlight: LayoutGrid,
}
const logos: Record<string, { path: string; hex: string }> = {
  react: siReact,
  javascript: siJavascript,
  typescript: siTypescript,
  'tailwind css': siTailwindcss,
  'c++': siCplusplus,
  html5: siHtml5,
  css: siCss,
  supabase: siSupabase,
  git: siGit,
  github: siGithub,
  vercel: siVercel,
  wordpress: siWordpress,
  python: siPython,
  flask: siFlask,
  leaflet: siLeaflet,
}
const concepts: Record<string, typeof Blocks> = {
  'masm assembly': Cpu,
  'visual studio code': SquareTerminal,
  'object-oriented programming': Blocks,
  'data structures and algorithms': GitBranch,
  'software requirements documentation': FileText,
}
function ToolIcon({ name, group }: { name: string; group: string }) {
  const key = name.trim().toLowerCase()
  if (Object.hasOwn(logos, key)) {
    const logo = logos[key]
    const fill = ['github', 'vercel', 'flask'].includes(key) ? 'currentColor' : '#' + logo.hex
    return (
      <svg
        width="30"
        height="30"
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={'tool-logo' + (key === 'react' ? ' tool-react' : '')}
      >
        {key === 'javascript' && <rect width="24" height="24" fill="#191b21" />}
        <path d={logo.path} fill={fill} />
      </svg>
    )
  }
  const Icon = Object.hasOwn(concepts, key)
    ? concepts[key]
    : (groups[group as keyof typeof groups] ?? Braces)
  return <Icon className="tool-logo tool-symbol" size={30} strokeWidth={1.7} aria-hidden="true" />
}

export function ToolList({ items, icon }: { items: string[]; icon: string }) {
  const long = items.some((s) => s.length > 25)
  return (
    <ul className="skill-set" data-long={long}>
      {items.map((name, i) => (
        <li key={i} style={{ '--order': Math.min(i, 8) } as CSSProperties}>
          <ToolIcon group={icon} name={name} />
          <span>{name}</span>
        </li>
      ))}
    </ul>
  )
}
function splitSkills(skill: Skill) {
  // Keep sentences, including commas, intact when Studio contains prose.
  const words = skill.body
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
  return words.length && !/[.!?](?:\s|$)/.test(skill.body) && words.every((s) => s.length <= 48)
    ? words
    : null
}

export function Toolkit({ skills, technologies }: { skills: Skill[]; technologies: string[] }) {
  const [selected, select] = useState('')
  const prefix = useId()
  const tabs = useRef<HTMLDivElement>(null)
  const choices = [
    ...(technologies.length
      ? [
          {
            id: 'tech:highlights',
            title: 'Highlights',
            icon: 'highlight',
            items: technologies,
            body: '',
          },
        ]
      : []),
    ...skills.map((skill) => ({ ...skill, items: splitSkills(skill) })),
  ]
  const current = choices.find((item) => item.id === selected) ?? choices[0]
  function keyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    const counts = choices.length
    const moves: Record<string, number> = {
      ArrowRight: (index + 1) % counts,
      ArrowLeft: (index - 1 + counts) % counts,
      Home: 0,
      End: counts - 1,
    }
    if (!Object.hasOwn(moves, e.key) || e.altKey || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    const at = moves[e.key]
    select(choices[at].id)
    ;(tabs.current?.children[at] as HTMLElement)?.focus()
  }
  return (
    <div className="skill-browser">
      <div ref={tabs} className="skill-tabs" role="tablist" aria-label="Skill groups">
        {choices.map((skill, i) => {
          const Icon = groups[skill.icon as keyof typeof groups] ?? Braces
          const active = current.id === skill.id
          return (
            <button
              key={skill.id}
              id={prefix + skill.id}
              role="tab"
              type="button"
              aria-selected={active}
              aria-controls={prefix + 'panel:' + skill.id}
              tabIndex={active ? 0 : -1}
              onKeyDown={(e) => keyDown(e, i)}
              onClick={() => select(skill.id)}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{skill.title}</span>
            </button>
          )
        })}
      </div>
      {choices.map((skill) => (
        <div
          className="skill-panel"
          role="tabpanel"
          tabIndex={0}
          key={skill.id}
          id={prefix + 'panel:' + skill.id}
          aria-labelledby={prefix + skill.id}
          hidden={current.id !== skill.id}
        >
          {current.id === skill.id &&
            (skill.items ? (
              <ToolList icon={skill.icon} items={skill.items} />
            ) : (
              <p>{skill.body}</p>
            ))}
        </div>
      ))}
    </div>
  )
}

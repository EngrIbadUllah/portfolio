import type defaults from './defaults.json'
export type Portfolio = typeof defaults
export type Project = Portfolio['projects'][number]
export type Job = Portfolio['experience'][number]
export type Skill = Portfolio['skills'][number]
export type Section = Portfolio['sections'][number]
export type Education = Portfolio['education'][number]
export function visibleSections(content: Portfolio): Section[] {
  return content.sections.filter(
    (s) =>
      s.visible &&
      (s.id === 'about' ||
        content[s.id as 'projects' | 'experience' | 'skills']?.some((x) => x.visible)),
  )
}
export const mediaUrl = (file: string) => '/media/' + encodeURIComponent(file)

import { renderToString } from 'react-dom/server'
import { ProjectPage } from './ProjectPage'
import { screenshots } from './screenshots'
import type { Portfolio, Project } from './model'

export function renderProject(content: Portfolio, project: Project, canonical: string) {
  return renderToString(
    <ProjectPage
      content={content}
      project={project}
      canonical={canonical}
      cover={screenshots(project)}
    />,
  )
}

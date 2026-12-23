import { createRoot } from 'react-dom/client'
import { useLayoutEffect } from 'react'
import { Site } from './Site'
import content from './defaults.json'
import './style.css'
import './portrait.css'
import './sections.css'
import './home.css'
import './projects.css'
import './about.css'
import './career.css'
import './contact.css'

function App() {
  useLayoutEffect(() => {
    const id = location.hash.slice(1)
    if (id && !window.scrollY) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])
  return <Site content={content} />
}
createRoot(document.getElementById('root')!).render(<App />)

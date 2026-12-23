import { flushSync } from 'react-dom'
import './theme.css'

let active: ViewTransition | undefined

export function switchTheme(button: HTMLButtonElement, apply: () => void, paused: boolean) {
  active?.skipTransition()
  if (
    paused ||
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    typeof document.startViewTransition !== 'function'
  ) {
    apply()
    return
  }

  const root = document.documentElement
  const rect = button.getBoundingClientRect()
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2
  const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)))
  root.style.setProperty('--theme-origin', `${x}px ${y}px`)
  root.style.setProperty('--theme-radius', radius + 'px')
  root.classList.add('theme-reveal')
  const clear = () => {
    active = undefined
    root.classList.remove('theme-reveal')
    root.style.removeProperty('--theme-origin')
    root.style.removeProperty('--theme-radius')
  }
  try {
    const transition = document.startViewTransition(() => flushSync(apply))
    active = transition
    // A second click can skip the animation while the first update still commits.
    transition.ready.catch(() => {})
    const finish = () => {
      if (active === transition) clear()
    }
    transition.finished.then(finish, finish)
  } catch {
    clear()
    apply()
  }
}

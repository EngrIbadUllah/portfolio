import { useEffect, useRef } from 'react'

// Track a horizontal drag around the base of the portrait. Restore it with a damped spring.
export function usePortraitMotion(available: boolean, photo: string) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = ref.current
    const target = root?.querySelector<SVGSVGElement | HTMLDivElement>('.person, .photo-frame')
    if (!available || !root || !target) return
    const surface = root
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    let pointer = -1,
      originX = 0,
      originY = 0,
      x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      tx = 0,
      ty = 0,
      last = 0,
      frame = 0
    const clamp = (n: number, max: number) => Math.max(-max, Math.min(max, n))
    function paint() {
      surface.style.setProperty('--dx', x + 'px')
      surface.style.setProperty('--dy', y + 'px')
      surface.style.setProperty('--angle', x * 0.098 + 'deg')
    }
    function tick(now: number) {
      const dt = Math.max(0.001, Math.min(0.032, (now - last) / 1000))
      last = now
      const damping = Math.exp(-16 * dt)
      vx = (vx + (tx - x) * 340 * dt) * damping
      vy = (vy + (ty - y) * 340 * dt) * damping
      x += vx * dt
      y += vy * dt
      frame = 0
      if (Math.abs(vx) + Math.abs(vy) + Math.abs(tx - x) + Math.abs(ty - y) < 0.07) {
        x = tx
        y = ty
        vx = vy = 0
      } else frame = requestAnimationFrame(tick)
      paint()
    }
    function wake() {
      if (!frame) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }
    const start = (event: PointerEvent) => {
      if (still.matches || !event.isPrimary || event.button !== 0) return
      pointer = event.pointerId
      originX = event.clientX
      originY = event.clientY
      target.setPointerCapture(pointer)
    }
    function move(event: PointerEvent) {
      if (pointer !== event.pointerId) return
      tx = clamp((event.clientX - originX) * 0.39, Math.min(innerWidth * 0.055, 57))
      ty = clamp((event.clientY - originY) * 0.22, 22)
      wake()
    }
    function end() {
      if (pointer < 0) return
      pointer = -1
      tx = ty = 0
      wake()
    }
    const prevent = (event: Event) => event.preventDefault()
    const options = new AbortController()
    const signal = options.signal
    const el: Element = target
    el.addEventListener('pointerdown', start as EventListener, { signal })
    el.addEventListener('pointermove', move as EventListener, { signal })
    el.addEventListener('lostpointercapture', end, { signal })
    el.addEventListener('pointerup', end, { signal })
    el.addEventListener('pointercancel', end, { signal })
    el.addEventListener('dragstart', prevent, { signal })
    window.addEventListener('blur', end, { signal })
    still.addEventListener('change', end, { signal })
    return () => {
      options.abort()
      cancelAnimationFrame(frame)
      x = y = 0
      paint()
    }
  }, [available, photo])
  return ref
}

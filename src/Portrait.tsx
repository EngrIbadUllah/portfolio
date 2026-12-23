import scenes from './scenes.json'
import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { usePortraitMotion } from './usePortraitMotion'
import { mediaUrl, type Portfolio } from './model'
const photo = '/ibad.png'
const outline = `M195 640L187 571L163 569Q148 568 140 539C125 489 122 438 130 381Q128 364 133 347C142 287 151 284 199 267L256 245Q267 219 274 215L277 198Q271 199 270 189L267 176L263 171L261 157Q255 151 255 132L251 108Q252 83 276 64Q287 47 307 46Q327 41 339 43Q367 46 394 76Q408 87 403 92Q405 96 400 98L401 109L399 120L398 128L400 135L398 143L395 148Q399 169 391 186Q387 207 378 221Q377 232 371 237L372 246L383 250Q386 255 392 256L446 276Q475 285 485 314C494 337 502 365 503 397Q513 436 510 478Q505 548 486 554Q465 557 439 559L447 640Z`

function Flow({ mode, paused, light }: { mode: number; paused: boolean; light: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext('2d')!
    const host = canvas.closest('section')!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0,
      width = 1,
      height = 1,
      visible = true,
      tx = 0,
      ty = 0,
      x = 0,
      y = 0,
      t = 0,
      prev = 0
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 1.75)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.floor(dpr * width)
      canvas.height = Math.floor(dpr * height)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    }
    function draw() {
      ctx.clearRect(0, 0, width, height)
      const { sin, cos, PI } = Math
      const paint = ctx.createLinearGradient(0, height * 0.8, width, height * 0.2)
      paint.addColorStop(0, light ? '#4362ff00' : '#152cfe00')
      paint.addColorStop(0.23, light ? '#586dff' : '#3044ff')
      paint.addColorStop(0.48, light ? '#0825ee' : '#849aff')
      paint.addColorStop(0.79, light ? '#425aff' : '#4863ff')
      paint.addColorStop(1, light ? '#627efb' : '#a2d1ff')
      ctx.strokeStyle = ctx.fillStyle = paint
      ctx.globalCompositeOperation = light ? 'source-over' : 'lighter'
      const lines = mode === 1 ? 54 : 100
      // A rotating ruled surface with a variable pitch. Each stroke follows one fiber.
      for (let i = 0; i < lines; i++) {
        const v = i / (lines - 1),
          a = (v - 0.5) * 2
        ctx.beginPath()
        ctx.globalAlpha = (light ? 0.55 : 0.78) * (0.25 + 0.5 * v + 0.22 * cos(v * PI * 4 + t))
        ctx.lineWidth = 0.65 + v * 0.45
        if (mode === 2) {
          const theta = t * 0.36 + i * 0.042
          ctx.ellipse(
            width * 0.58 + x * 28,
            height * 0.5 + y * 22,
            width * 0.433,
            height * (0.24 + 0.09 * sin(v * 6 + t)),
            theta,
            0,
            PI * 2,
          )
        } else {
          const steps = mode === 1 ? 120 : 108
          for (let j = 0; j <= steps; j++) {
            const u = j / steps
            const turn = 6.5 * u + 1.42 + 0.44 * sin(t * 0.6 + u * 3) + x * 0.8
            const curve =
              0.54 -
              0.23 * sin((u - 0.18) * PI * 1.86 + t * 0.28) -
              0.24 * (u - 0.51) +
              0.14 * cos(u * 10 + t * 0.62)
            const xx = width * (u + a * 0.044 * cos(turn) * sin(u * PI)) + x * 15
            const yy =
              height *
              (curve + 0.255 * a * cos(turn) + 0.065 * sin(v * 4 + 7 * u + t * 0.58) + 0.04 * y)
            if (mode === 1) {
              ctx.rect(xx, yy, 1.1 + v, 1.1 + v)
            } else if (j === 0) ctx.moveTo(xx, yy)
            else ctx.lineTo(xx, yy)
          }
        }
        if (mode === 1) ctx.fill()
        else ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }
    function step(now: number) {
      frame = 0
      if (!visible || document.hidden || paused || reduced.matches) return
      if (now - prev >= 33) {
        t += Math.min(50, now - prev) * 0.00072
        prev = now
        x += (tx - x) * 0.12
        y += (ty - y) * 0.12
        draw()
      }
      frame = requestAnimationFrame(step)
    }
    const start = () => {
      if (!frame) frame = requestAnimationFrame(step)
    }
    function point(event: PointerEvent) {
      const rect = host.getBoundingClientRect()
      tx = (event.clientX - rect.left) / rect.width - 0.5
      ty = (event.clientY - rect.top) / rect.height - 0.5
    }
    function reset() {
      tx = 0
      ty = 0
    }
    const size = new ResizeObserver(resize)
    size.observe(canvas)
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      start()
    })
    view.observe(host)
    host.addEventListener('pointermove', point)
    host.addEventListener('pointerleave', reset)
    document.addEventListener('visibilitychange', start)
    reduced.addEventListener('change', start)
    resize()
    start()
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      view.disconnect()
      host.removeEventListener('pointermove', point)
      host.removeEventListener('pointerleave', reset)
      document.removeEventListener('visibilitychange', start)
      reduced.removeEventListener('change', start)
    }
  }, [mode, paused, light])
  return <canvas ref={ref} aria-hidden="true" className="flow" />
}

function CodeScene({ content: c }: { content: Portfolio }) {
  const stack = c.techVisible ? c.technologies.filter((v) => v.length <= 14).slice(0, 3) : []
  const strings = stack.length ? stack : c.roles.slice(0, 1)
  return (
    <div className="code-scene" aria-hidden="true">
      <div className="code-fragment">
        <span>
          <em>const</em> {stack.length ? 'stack' : 'roles'} = [
        </span>
        {strings.map((str, i) => (
          <span key={i}>
            <b>{JSON.stringify(str)}</b>
            {i + 1 < strings.length ? ',' : ''}
          </span>
        ))}
        <span>]</span>
      </div>
      <div className="code-symbol">{'</>'}</div>
    </div>
  )
}
export function Portrait({
  content: c,
  light,
  paused,
  setPaused,
}: {
  content: Portfolio
  light: boolean
  paused: boolean
  setPaused: (b: boolean) => void
}) {
  const [mode, setMode] = useState(() => Math.max(0, scenes.indexOf(c.scene)))
  const code = scenes[mode] === 'Code'
  const move = (step: number) =>
    setMode((current) => (current + step + scenes.length) % scenes.length)
  const motion = usePortraitMotion(c.portraitVisible && !paused, c.portrait)
  return (
    <div className="portrait" ref={motion}>
      <div className="sky" />
      {code ? <CodeScene content={c} /> : <Flow mode={mode} paused={paused} light={light} />}
      {c.portraitVisible &&
        (c.portrait ? (
          <div className="photo-frame">
            <img
              alt={c.portraitAlt}
              src={mediaUrl(c.portrait)}
              style={{
                objectPosition: c.portraitX + '% ' + c.portraitY + '%',
                transform: 'scale(' + c.portraitZoom / 100 + ')',
                transformOrigin: c.portraitX + '% ' + c.portraitY + '%',
              }}
            />
          </div>
        ) : (
          <svg viewBox="0 0 640 640" className="person" role="img" aria-label={c.portraitAlt}>
            <defs>
              <clipPath id="silhouette">
                <path d={outline} />
              </clipPath>
            </defs>
            <image href={photo} width="640" height="640" clipPath="url(#silhouette)" />
          </svg>
        ))}
      <div className="scene" role="group" aria-label="Interactive background">
        <button
          type="button"
          title="Previous scene"
          aria-label="Previous scene"
          onClick={() => move(-1)}
        >
          <ArrowLeft />
        </button>
        <span aria-live="polite">
          {String(mode + 1).padStart(2, '0')} / {scenes[mode].toUpperCase()}
        </span>
        <button type="button" title="Next scene" aria-label="Next scene" onClick={() => move(1)}>
          <ArrowRight />
        </button>
        <button
          type="button"
          className="pause"
          title={paused ? 'Play motion' : 'Pause motion'}
          aria-label={paused ? 'Play motion' : 'Pause motion'}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play /> : <Pause />}
        </button>
      </div>
    </div>
  )
}

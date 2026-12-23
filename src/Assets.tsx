import { useRef, useState, type PointerEvent } from 'react'
import { Download, Eye, EyeOff, FileText, ImagePlus, Move, RotateCcw, ZoomIn } from 'lucide-react'
import { mediaUrl, type Portfolio, type Media } from './model'
import './assets.css'

const originalPhoto = '/ibad.png'
const originalCV = '/Ibad_Ullah_CV.pdf'

type Props = {
  content: Portfolio
  media: Media[]
  update: (patch: Partial<Portfolio>) => void
  choose: (kind: 'photo' | 'cv', select: (id: string) => void) => void
}
type Position = { portraitX: number; portraitY: number }
const defaultCrop = { portraitX: 50, portraitY: 38, portraitZoom: 100 }
const bound = (value: number) => Math.min(100, Math.max(0, Math.round(value)))

function Visibility({
  visible,
  name,
  toggle,
}: {
  visible: boolean
  name: string
  toggle: () => void
}) {
  return (
    <button
      type="button"
      className="as-visibility"
      role="switch"
      aria-checked={visible}
      aria-label={name + ' visible on portfolio'}
      onClick={toggle}
    >
      {visible ? <Eye size={15} /> : <EyeOff size={15} />}
      {visible ? 'Shown' : 'Hidden'}
    </button>
  )
}

function PortraitEditor({ content, update }: Pick<Props, 'content' | 'update'>) {
  const frame = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const drag = useRef<{
    pointer: number
    x: number
    y: number
    rangeX: number
    rangeY: number
  } | null>(null)
  const [pending, setPending] = useState<Position | null>(null)
  const [broken, setBroken] = useState(false)
  const { portraitX: x, portraitY: y } = pending ?? content
  const zoom = content.portraitZoom / 100
  const position = x + '% ' + y + '%'

  // CSS cover and transform-origin use the same focal point. Drag deltas are
  // proportional to the part of the scaled bitmap outside the frame.
  function begin(event: PointerEvent<HTMLDivElement>) {
    const photo = img.current
    if (
      !content.portrait ||
      !event.isPrimary ||
      event.button !== 0 ||
      !frame.current ||
      !photo?.naturalWidth
    )
      return
    const { width, height } = frame.current.getBoundingClientRect()
    const cover = Math.max(width / photo.naturalWidth, height / photo.naturalHeight)
    drag.current = {
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      rangeX: photo.naturalWidth * cover * zoom - width,
      rangeY: photo.naturalHeight * cover * zoom - height,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current
    if (start?.pointer !== event.pointerId) return
    setPending({
      portraitX:
        start.rangeX > 1
          ? bound(content.portraitX - (100 * (event.clientX - start.x)) / start.rangeX)
          : content.portraitX,
      portraitY:
        start.rangeY > 1
          ? bound(content.portraitY - (100 * (event.clientY - start.y)) / start.rangeY)
          : content.portraitY,
    })
  }
  function end(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointer !== event.pointerId) return
    if (event.type === 'pointerup' && pending) update(pending)
    drag.current = null
    setPending(null)
  }
  return (
    <div className="as-preview">
      <div
        className={'as-frame' + (content.portrait ? ' cropped' : '') + (pending ? ' dragging' : '')}
        ref={frame}
        onPointerDown={begin}
        onPointerMove={move}
        onPointerUp={end}
        onLostPointerCapture={end}
        onPointerCancel={end}
      >
        {broken ? (
          <span role="alert">Image unavailable. Choose another photo or restore the original.</span>
        ) : (
          <img
            src={content.portrait ? mediaUrl(content.portrait) : originalPhoto}
            ref={img}
            draggable={false}
            alt={content.portraitAlt}
            onError={() => setBroken(true)}
            style={
              content.portrait
                ? {
                    objectPosition: position,
                    transformOrigin: position,
                    transform: 'scale(' + zoom + ')',
                  }
                : undefined
            }
          />
        )}
      </div>
      {content.portrait && !broken && (
        <small>
          <Move size={14} /> Drag to position
        </small>
      )}
    </div>
  )
}

export function Assets({ content, media, update, choose }: Props) {
  const portrait = media.find((m) => m.id === content.portrait)
  const cv = media.find((m) => m.id === content.cv)
  const name = content.name.trim() || 'Profile'
  function selectPhoto(id: string) {
    if (id === content.portrait) return update({ portraitVisible: true })
    update({
      portrait: id,
      portraitVisible: true,
      portraitAlt: 'Portrait of ' + name,
      ...defaultCrop,
    })
  }
  function selectCV(id: string) {
    update({ cv: id, cvVisible: true })
  }
  return (
    <div className="as-assets">
      <section className="panel as-panel" aria-label="Profile portrait">
        <div className="as-heading">
          <h2>Profile portrait</h2>
          <Visibility
            visible={content.portraitVisible}
            name="Portrait"
            toggle={() => update({ portraitVisible: !content.portraitVisible })}
          />
        </div>
        <div className="as-layout">
          <PortraitEditor key={content.portrait} content={content} update={update} />
          <div className="as-options">
            <div>
              <strong>
                {content.portrait ? portrait?.name || 'Uploaded portrait' : 'Original portrait'}
              </strong>
              <p>
                {content.portrait
                  ? 'Zoom in to adjust both axes. The original image stays intact.'
                  : 'Choose the background in Home. A replacement photo uses a 4 × 5 frame.'}
              </p>
            </div>
            <div className="as-buttons">
              <button type="button" className="btn" onClick={() => choose('photo', selectPhoto)}>
                <ImagePlus size={16} /> Choose photo
              </button>
              {content.portrait && (
                <button type="button" className="as-text" onClick={() => selectPhoto('')}>
                  <RotateCcw size={14} /> Restore original photo
                </button>
              )}
            </div>
            {content.portrait && (
              <div className="as-sliders">
                {(
                  [
                    ['portraitZoom', 'Zoom', 100, 200],
                    ['portraitX', 'Horizontal', 0, 100],
                    ['portraitY', 'Vertical', 0, 100],
                  ] as const
                ).map(([key, label, min, max]) => (
                  <label key={key}>
                    <span>
                      {key === 'portraitZoom' && <ZoomIn size={14} />}
                      {label}
                    </span>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      value={content[key]}
                      aria-label={label}
                      aria-valuetext={content[key] + '%'}
                      onChange={(e) => update({ [key]: e.currentTarget.valueAsNumber })}
                    />
                    <span aria-hidden="true">{content[key]}%</span>
                  </label>
                ))}
                <button type="button" className="as-text" onClick={() => update(defaultCrop)}>
                  Reset framing
                </button>
              </div>
            )}
            <label>
              Photo description
              <input
                required
                value={content.portraitAlt}
                maxLength={140}
                onChange={(e) => update({ portraitAlt: e.target.value })}
              />
            </label>
          </div>
        </div>
      </section>
      <section className="panel as-panel" aria-label="Downloadable CV">
        <div className="as-heading">
          <h2>Downloadable CV</h2>
          <Visibility
            visible={content.cvVisible}
            name="CV"
            toggle={() => update({ cvVisible: !content.cvVisible })}
          />
        </div>
        <div className="as-options">
          <div className="as-document">
            <span>
              <FileText strokeWidth={1.65} />
            </span>
            <div>
              <strong>{content.cv ? cv?.name || 'Uploaded document' : 'Ibad-Ullah-CV.pdf'}</strong>
              <small>
                {content.cv
                  ? 'Uploaded PDF' +
                    (cv
                      ? ' · ' + Math.max(1, Math.round(cv.size / 1024)).toLocaleString() + ' KB'
                      : '')
                  : 'Original PDF'}
              </small>
            </div>
            <a
              className="as-text"
              href={content.cv ? mediaUrl(content.cv) : originalCV}
              download={cv?.name || 'Ibad-Ullah-CV.pdf'}
              aria-label="Download selected CV"
            >
              <Download size={16} /> Download
            </a>
          </div>
          <div className="as-buttons">
            <button type="button" className="btn" onClick={() => choose('cv', selectCV)}>
              <FileText size={16} /> Choose PDF
            </button>
            {content.cv && (
              <button type="button" className="as-text" onClick={() => selectCV('')}>
                <RotateCcw size={14} /> Restore original CV
              </button>
            )}
          </div>
          <label>
            CV button label
            <input
              required
              maxLength={24}
              value={content.cvLabel}
              onChange={(e) => update({ cvLabel: e.target.value })}
            />
          </label>
          <p>
            Visitors can download the selected PDF exactly as uploaded. Check the document for
            private contact details before showing it.
          </p>
        </div>
      </section>
    </div>
  )
}

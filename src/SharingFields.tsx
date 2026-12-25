import { ImagePlus } from 'lucide-react'
import { mediaUrl, sharePreview, type Portfolio } from './model'
import './sharing-fields.css'

type ChoosePhoto = (onSelect: (id: string) => void) => void
type ImageFields = {
  choosePhoto: ChoosePhoto
  image: string
  alt: string
  change: (image: string, alt: string) => void
  fallback: string
}
type CardProps = {
  title: string
  description: string
  src: string
  alt: string
}

export function SharingCard({ title, description, src, alt }: CardProps) {
  return (
    <div className="sharing-card">
      <img src={src} alt={alt} loading="lazy" />
      <div>
        <span>ibadullah.tech</span>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
    </div>
  )
}

export function SharingImage({ choosePhoto, image, alt, change, fallback }: ImageFields) {
  return (
    <div className="sharing-image">
      <div className="le-choices">
        <button
          type="button"
          className="le-outline"
          aria-haspopup="dialog"
          onClick={() => choosePhoto((selected) => change(selected, selected === image ? alt : ''))}
        >
          <ImagePlus size={16} aria-hidden="true" />
          {image ? 'Change sharing image' : 'Choose sharing image'}
        </button>
        {image && (
          <button type="button" className="le-reset" onClick={() => change('', '')}>
            Restore default
          </button>
        )}
      </div>
      {image ? (
        <label className="le-field">
          Sharing image description
          <input
            value={alt}
            required
            maxLength={140}
            aria-invalid={!alt.trim()}
            placeholder="Describe the image for screen readers."
            onChange={(e) => change(image, e.target.value)}
          />
        </label>
      ) : (
        <small>
          Using {fallback}. For a custom preview, choose a landscape image around 1200 × 630 pixels.
        </small>
      )}
    </div>
  )
}

export function HomeSharing({
  content,
  update,
  choosePhoto,
}: {
  content: Portfolio
  update: (changes: Partial<Portfolio>) => void
  choosePhoto: ChoosePhoto
}) {
  const image = content.shareImage || ''
  const src = image ? mediaUrl(image) : sharePreview()
  return (
    <section className="panel sharing-home">
      <div className="sharing-layout">
        <div>
          <h2>Homepage sharing preview</h2>
          <p className="hint">
            The browser title and page description in Site details also appear in link previews. You
            can choose a separate sharing image and keep the homepage portrait as it is.
          </p>
          <SharingImage
            choosePhoto={choosePhoto}
            image={image}
            alt={content.shareAlt || ''}
            fallback="the portfolio artwork"
            change={(shareImage, shareAlt) => update({ shareImage, shareAlt })}
          />
        </div>
        <SharingCard
          title={content.siteTitle}
          description={content.siteDescription}
          src={src}
          alt={content.shareAlt || content.name}
        />
      </div>
    </section>
  )
}

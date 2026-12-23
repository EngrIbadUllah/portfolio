import { useEffect, useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react'
import { type Portfolio } from './model'

function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)
  const [failed, fail] = useState(false)
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1900)
    return () => clearTimeout(t)
  }, [copied])
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      fail(false)
    } catch {
      fail(true)
    }
  }
  return (
    <>
      <button
        type="button"
        aria-label={copied ? 'Email copied' : 'Copy email address'}
        onClick={copy}
      >
        {copied ? <Check size={15} /> : <Copy size={15} />}
      </button>
      <span className={failed ? 'copy-hint' : 'sr'} aria-live="polite">
        {copied ? 'Email copied' : failed ? 'Select the email address to copy it.' : ''}
      </span>
    </>
  )
}

function MessageForm({ email }: { email: string }) {
  const [error, setError] = useState('')
  const [length, setLength] = useState(0)
  function draft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const value = (key: string) => String(data.get(key) || '').trim()
    const name = value('name'),
      sender = value('email'),
      message = value('message')
    if (!name || !message || !sender) {
      setError('Please fill in your name, email and message.')
      return
    }
    const subject = encodeURIComponent('Portfolio inquiry from ' + name)
    const body = encodeURIComponent(message + '\r\n\r\n' + name + '\r\n' + sender)
    window.location.href = 'mailto:' + email + '?subject=' + subject + '&body=' + body
  }
  return (
    <form
      className="contact-form"
      method="post"
      aria-label="Send a message"
      onSubmit={draft}
      onInput={() => setError('')}
    >
      <div className="contact-fields">
        <label>
          Name
          <input name="name" placeholder="Your name" maxLength={80} autoComplete="name" required />
        </label>
        <label>
          Email
          <input
            name="email"
            type="email"
            placeholder="you@example.com"
            maxLength={160}
            autoComplete="email"
            required
          />
        </label>
      </div>
      <label>
        <span>
          Message <small aria-hidden="true">{length} / 2000</small>
        </span>
        <textarea
          name="message"
          placeholder="What would you like to work on?"
          maxLength={2000}
          required
          rows={3}

          onChange={(e) => setLength(e.currentTarget.value.length)}
        />
      </label>

      <div className="contact-send">
        <button type="submit">
          Open email app <Mail size={16} />
        </button>
        <span role="status" aria-live="polite" data-state={error ? 'error' : 'idle'}>
          {error || 'Review and send the draft in your email app.'}
        </span>
      </div>
    </form>
  )
}
export function Contact({ content: c, index }: { content: Portfolio; index: number }) {
  return (
    <section
      className="contact-layout"
      data-form={Boolean(c.email)}
      aria-labelledby="contact-heading"
    >
      <div className="contact-copy">
        <div className="chapter-label">
          <span aria-hidden="true">{String(index).padStart(2, '0')}</span>Contact
        </div>
        <h2 id="contact-heading">
          {c.contactTitle}
          {!/[.!?…]$/.test(c.contactTitle.trim()) && <span>.</span>}
        </h2>
        {c.email && (
          <div className="contact-address">
            <a href={'mailto:' + c.email}>{c.email}</a>
            <CopyEmail email={c.email} />
          </div>
        )}
        {(c.github || c.linkedin) && (
          <div className="profile-links">
            {c.github && (
              <a href={c.github} target="_blank" rel="noopener noreferrer">
                GitHub
                <ArrowUpRight size={16} />
              </a>
            )}
            {c.linkedin && (
              <a href={c.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
                <ArrowUpRight size={16} />
              </a>
            )}
          </div>
        )}
      </div>
      {c.email && <MessageForm key={c.email} email={c.email} />}
    </section>
  )
}

import { notifyOwner } from './notifyOwner'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, Copy, Send, LoaderCircle } from 'lucide-react'
import type { Portfolio } from './model'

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

function MessageForm({ preview, prompt }: { preview: boolean; prompt: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [length, setLength] = useState(prompt.length)
  const pending = useRef<AbortController | null>(null)
  useEffect(() => () => pending.current?.abort(), [])
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (preview || busy || pending.current) return
    const form = event.currentTarget,
      data = new FormData(form)
    const field = (key: string) => String(data.get(key) || '').trim()
    const note = {
      name: field('name'),
      email: field('email'),
      message: field('message'),
      website: field('website'),
    }
    if (!note.name || !note.message || !note.email) {
      setError('Please fill in your name, email and message.')
      return
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(note.email)) {
      setError('Please check your email address.')
      return
    }
    setError('')
    const controller = new AbortController()
    pending.current = controller
    const timeout = window.setTimeout(() => controller.abort(), 30000)
    setBusy(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(note),
        signal: controller.signal,
      })
      const response = await res.json()
      if (!res.ok || response?.ok !== true) {
        setError(
          typeof response?.error === 'string'
            ? response.error
            : 'Couldn’t save your message. Please use the email link.',
        )
        return
      }
      if (response.receipt) void notifyOwner(response.receipt, note)
      form.reset()
      const message = form.elements.namedItem('message')
      if (message instanceof HTMLTextAreaElement) message.value = ''
      setLength(0)
      setSent(true)
    } catch {
      setError('Delivery could not be confirmed. Try again or use the email link.')
    } finally {
      clearTimeout(timeout)
      pending.current = null
      setBusy(false)
    }
  }
  return (
    <form
      className="contact-form"
      method="post"
      aria-label="Send a message"
      onSubmit={send}
      onInput={() => {
        setError('')
        setSent(false)
      }}
    >
      <input
        className="contact-trap"
        name="website"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        aria-label="Leave empty"
      />
      <div className="contact-fields">
        <label>
          Name
          <input
            name="name"
            placeholder="Your name"
            maxLength={80}
            autoComplete="name"
            required
            readOnly={busy}
          />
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
            readOnly={busy}
          />
        </label>
      </div>
      <label>
        <span>
          Message <small aria-hidden="true">{length} / 2000</small>
        </span>
        <textarea
          name="message"
          defaultValue={prompt}
          placeholder="What would you like to work on?"
          maxLength={2000}
          required
          rows={3}
          readOnly={busy}
          onChange={(e) => setLength(e.currentTarget.value.length)}
        />
      </label>
      <div className="contact-send">
        <button type="submit" disabled={busy || preview || sent}>
          {sent ? (
            <>
              <Check size={17} />
              Sent
            </>
          ) : busy ? (
            <>
              <LoaderCircle size={17} />
              Sending…
            </>
          ) : (
            <>
              Send message
              <Send size={16} />
            </>
          )}
        </button>
        <span
          role="status"
          aria-live="polite"
          data-state={error ? 'error' : sent ? 'sent' : 'idle'}
        >
          {error ||
            (preview
              ? 'Sending is disabled in preview.'
              : sent
                ? 'Thanks! Your message is in my inbox.'
                : '')}
        </span>
      </div>
    </form>
  )
}

export function Contact({
  content: c,
  index,
  preview,
}: {
  content: Portfolio
  index: number
  preview: boolean
}) {
  const projectId = new URLSearchParams(location.search).get('project')
  const project = !preview && c.projects.find((p) => p.visible && p.id === projectId)
  const prompt = project
    ? 'Hi ' + c.name + ', I’d like to discuss a project similar to ' + project.title + '. '
    : ''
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
      {c.email && <MessageForm key={c.email} preview={preview} prompt={prompt} />}
    </section>
  )
}

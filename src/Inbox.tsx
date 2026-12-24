import { notifyOwner } from './notifyOwner'
import { useCallback, useEffect, useState } from 'react'
import { ChevronDown, Mail, MailOpen, MailWarning, RefreshCw, Reply, Trash2 } from 'lucide-react'
import { request } from './model'
import './inbox.css'

type Note = {
  id: string
  name: string
  email: string
  message: string
  createdAt: string
  read: boolean
  notification: 'pending' | 'sent' | 'failed' | 'unconfigured' | 'received'
}
const delivery = {
  pending: 'Email notification pending',
  sent: 'Email request accepted (reported by browser)',
  received: 'Email receipt confirmed by owner',
  failed: 'Delivery unconfirmed. Check Gmail before retrying.',
  unconfigured: 'Check Gmail for the FormSubmit activation link',
}
function errorText(e: unknown) {
  return e instanceof Error ? e.message : 'Could not update the inbox.'
}

export function Inbox() {
  const [notes, setNotes] = useState<Note[]>([])
  const [selected, open] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirm, ask] = useState('')
  const [unreadOnly, filter] = useState(false)
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)
  const refresh = useCallback(async () => {
    setBusy(true)
    setError('')
    ask('')
    try {
      setNotes(await request<Note[]>('messages'))
      setLoaded(true)
    } catch (e) {
      setNotes([])
      setLoaded(false)
      setError(errorText(e))
    } finally {
      setBusy(false)
    }
  }, [])
  useEffect(() => {
    void refresh()
  }, [refresh])
  async function change(id: string, read?: boolean) {
    setBusy(true)
    setError('')
    try {
      if (read === undefined) {
        await request('messages/delete', { id })
        setNotes((old) => old.filter((note) => note.id !== id))
        ask('')
        open('')
      } else {
        await request('messages/read', { id, read })
        setNotes((old) => old.map((note) => (note.id === id ? { ...note, read } : note)))
      }
    } catch (e) {
      setError(errorText(e))
    } finally {
      setBusy(false)
    }
  }

  const [notifying, setNotifying] = useState('')
  async function confirmReceived(id: string) {
    setBusy(true)
    setError('')
    try {
      await request('messages/received', { id })
      setNotes((old) => old.map((n) => (n.id === id ? { ...n, notification: 'received' } : n)))
    } catch (e) {
      setError(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  async function retryEmail(id: string) {
    setBusy(true)
    setNotifying(id)
    setError('')
    try {
      const note = notes.find((n) => n.id === id)
      if (!note) return
      const { receipt } = await request<{ ok: true; receipt: string }>('messages/notify', { id })
      if (!receipt) throw new Error('Refresh the inbox before retrying.')
      const notification = await notifyOwner(receipt, note)
      setNotes((old) => old.map((n) => (n.id === id ? { ...n, notification } : n)))
      if (notification === 'failed')
        setError('The email service did not confirm delivery. Your message is safe in Studio.')
    } catch (e) {
      setError(errorText(e))
    } finally {
      setNotifying('')
      setBusy(false)
    }
  }
  const unread = notes.filter((n) => !n.read).length
  const visible = notes.filter((n) => !unreadOnly || !n.read || n.id === selected)
  return (
    <section className="mailbox" aria-busy={busy}>
      <div className="mail-tools">
        <button type="button" aria-pressed={!unreadOnly} onClick={() => filter(false)}>
          All <span>{notes.length}</span>
        </button>
        <button
          type="button"
          aria-pressed={unreadOnly}
          onClick={() => {
            filter(true)
            open('')
            ask('')
          }}
        >
          Unread <span>{unread}</span>
        </button>
        <button type="button" disabled={busy} aria-label="Refresh inbox" onClick={refresh}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>
      <details className="mail-setup">
        <summary>Email notifications</summary>
        <p>
          FormSubmit sends a copy to ibadullahse@gmail.com. For first-time setup, request activation
          and follow the link in Gmail. Check Spam if needed. Then open a saved message and choose
          Retry email.
        </p>
        <form
          action="https://formsubmit.co/ibadullahse@gmail.com"
          method="post"
          target="_blank"
          rel="noopener"
        >
          <input type="hidden" name="name" value="Portfolio Studio" />
          <input
            type="hidden"
            name="message"
            value="Email setup test for the contact form on www.ibadullah.tech."
          />
          <input type="hidden" name="_subject" value="Portfolio email setup" />
          <button type="submit">
            <Mail size={15} /> Request activation
          </button>
        </form>
        <small>
          Opens FormSubmit in a new tab. This sends a test only, with no visitor details.
        </small>
      </details>
      {error && (
        <p className="mail-error" role="alert">
          {error}
        </p>
      )}
      {loaded && !visible.length && (
        <div className="mail-empty">
          <Mail size={28} />
          <h2>{unreadOnly ? 'No unread messages' : 'No messages yet'}</h2>
          <p>New messages from your contact form will appear here.</p>
        </div>
      )}
      {!loaded && busy && <p role="status">Loading messages…</p>}
      {visible.map((note) => {
        const expanded = selected === note.id
        const retry = note.notification === 'failed' || note.notification === 'unconfigured'
        return (
          <article className="mail-note" key={note.id} data-read={note.read}>
            <h2>
              <button
                className="mail-row"
                type="button"
                disabled={busy}
                aria-expanded={expanded}
                aria-controls={'note-' + note.id}
                aria-label={(expanded ? 'Close' : 'Open') + ' message from ' + note.name}
                onClick={() => {
                  ask('')
                  open(expanded ? '' : note.id)
                  if (!expanded && !note.read) void change(note.id, true)
                }}
              >
                <span className="mail-sender">
                  {!note.read && <i />}
                  {note.name}
                  {retry && <MailWarning size={15} aria-label={delivery[note.notification]} />}
                </span>
                <span className="mail-excerpt">{note.message.slice(0, 130)}</span>
                <time dateTime={note.createdAt}>
                  {new Date(note.createdAt).toLocaleString(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </time>
                <ChevronDown size={16} />
              </button>
            </h2>
            <div hidden={!expanded} id={'note-' + note.id} className="mail-body">
              <span>{note.email}</span>
              <p>{note.message}</p>
              <div className="mail-delivery" data-warning={retry}>
                <span role="status">
                  {notifying === note.id ? 'Retrying email…' : delivery[note.notification]}
                </span>
                {note.notification !== 'received' && note.notification !== 'pending' && (
                  <button type="button" disabled={busy} onClick={() => confirmReceived(note.id)}>
                    Mark email received
                  </button>
                )}
                {retry && (
                  <button type="button" disabled={busy} onClick={() => retryEmail(note.id)}>
                    Retry email
                  </button>
                )}
              </div>
              <div className="mail-actions">
                {confirm === note.id ? (
                  <>
                    <strong>Delete this message permanently?</strong>
                    <button type="button" disabled={busy} onClick={() => ask('')}>
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      className="mail-danger"
                      onClick={() => change(note.id)}
                    >
                      Confirm delete
                    </button>
                  </>
                ) : (
                  <>
                    <a
                      href={
                        'mailto:' +
                        encodeURIComponent(note.email).replace('%40', '@') +
                        '?subject=Re%3A%20Portfolio%20message'
                      }
                    >
                      <Reply size={16} /> Reply by email
                    </a>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => change(note.id, !note.read)}
                    >
                      {note.read ? <Mail size={16} /> : <MailOpen size={16} />}{' '}
                      {note.read ? 'Mark unread' : 'Mark read'}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      className="mail-danger"
                      onClick={() => ask(note.id)}
                    >
                      <Trash2 size={15} />
                      Delete message
                    </button>
                  </>
                )}
              </div>
            </div>
          </article>
        )
      })}
    </section>
  )
}

import { useEffect, useState } from 'react'
import { ArrowLeft, Bell, ChevronRight, MessageCircle, Send } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { uid, useApp } from './state'
import { Avatar, Empty, profileLink, timeAgo } from './ui'

export function Inbox() {
  const { id } = useParams()
  const app = useApp()
  const selected = app.people.find(person => person.id === id && person.id !== app.me.id)
  const recipients = [...new Set(app.messages.slice().sort((a, b) => b.time - a.time)
    .map(message => message.from === app.me.id ? message.to : message.from))]
  return <>
    <div className="page-heading"><div><h1>Inbox<span>.</span></h1><p className="muted">A little room for conversation.</p></div></div>
    {selected ? <Thread key={app.me.id + selected.id} id={selected.id} /> :
      recipients.length ? <ul className="result-list conversations">{recipients.map(id => {
        const user = app.person(id)
        const recent = app.messages.filter(message => message.from === id || message.to === id).at(-1)
        const unread = app.unreadMessages.some(message => message.from === id)
        return <li key={id}><Link className="person-row" to={'/inbox/' + id}>
          <Avatar user={user} size={45} /><span><strong>{user.name}</strong><small>{recent?.text}</small></span>
          {unread && <span className="unread-dot" aria-label="Unread" />}<ChevronRight size={17} />
        </Link></li>
      })}</ul> : <Empty title="No conversations yet"><MessageCircle size={22} /><p>Open a profile to send the first message.</p><Link className="secondary" to="/explore">Find an account</Link></Empty>}
  </>
}

function Thread({ id }: { id: string }) {
  const app = useApp()
  const user = app.person(id)
  const [draft, setDraft] = useState('')
  const messages = app.messages.filter(message => message.from === id || message.to === id).sort((a, b) => a.time - b.time)
  const unreadKey = app.unreadMessages.filter(message => message.from === id).map(message => message.id).join(',')
  const mark = app.setForAccount
  useEffect(() => {
    if (unreadKey) mark('readMessages', ids => [...new Set([...ids, ...unreadKey.split(',')])])
  }, [unreadKey, mark])
  return <section className="thread">
    <header><Link className="icon-button" aria-label="Back to conversations" to="/inbox"><ArrowLeft size={20} /></Link>
      <Link className="author" to={profileLink(user)}><Avatar user={user} size={36} /><span><strong>{user.name}</strong><small>@{user.handle}</small></span></Link>
    </header>
    <div className="bubbles" aria-label="Message history">
      {!messages.length && <p className="muted">Say hello to {user.name.split(' ')[0]}.</p>}
      {messages.map(message => {
        const isMine = message.from === app.me.id
        const read = (app.data.readMessages[message.to] ?? []).includes(message.id)
        return <div className={'bubble' + (isMine ? ' outgoing' : '')} key={message.id}>
          <p>{message.text}</p><small>{isMine ? (read ? 'Read · ' : 'Sent · ') : ''}{timeAgo(message.time)}</small>
        </div>
      })}
    </div>
    <form className="inline-form" onSubmit={event => {
      event.preventDefault()
      if (!draft.trim()) return
      const message = { id: uid(), from: app.me.id, to: id, text: draft.trim(), time: Date.now() }
      if (app.update(current => ({ ...current, messages: [...current.messages, message] }))) setDraft('')
    }}>
      <input aria-label="Write a message" placeholder="Write a message…" maxLength={900} value={draft} onChange={event => setDraft(event.target.value)} />
      <button className="icon-button selected" aria-label="Send message" disabled={!draft.trim()}><Send size={20} /></button>
    </form>
  </section>
}

const noticeText = { like: 'liked your post.', comment: 'commented on your post.', follow: 'started following you.', request: 'sent you a follow request.' }
export function Notifications() {
  const app = useApp()
  const read = app.data.readNotices[app.me.id] ?? []
  const mark = (ids: string[]) => app.setForAccount('readNotices', current => [...new Set([...current, ...ids])])
  return <>
    <div className="page-heading">
      <div><h1>Notifications<span>.</span></h1><p className="muted">{app.unreadNotices.length ? app.unreadNotices.length + ' unread' : 'You’re all caught up.'}</p></div>
      {app.unreadNotices.length > 0 && <button className="text-button" onClick={() => mark(app.notices.map(notice => notice.id))}>Mark all as read</button>}
    </div>
    {app.notices.length ? <ul className="result-list notice-list">{app.notices.map(notice => {
      const user = app.person(notice.from)
      const destination = notice.post ? '/post/' + notice.post : profileLink(user)
      return <li key={notice.id} className={read.includes(notice.id) ? '' : 'unread'}>
        <Link className="person-row" to={destination} onClick={() => mark([notice.id])}>
          <Avatar user={user} /><span><strong>{user.handle}</strong> {noticeText[notice.type]}<small>{timeAgo(notice.time)}</small></span><ChevronRight size={17} />
        </Link>
        {!read.includes(notice.id) && <button className="text-button" onClick={() => mark([notice.id])}>Mark read</button>}
      </li>
    })}</ul> : <Empty title="All quiet here"><Bell size={22} /><p>New follows, likes, and comments will show up here.</p></Empty>}
  </>
}


import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Bookmark, ChevronLeft, ChevronRight, Clapperboard, Heart, Images, Link2, MessageCircle, MoreHorizontal, Send, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { photos, type Media, type Post, type User } from './seed'
import { asset, getImage, removeImages, toggle, useApp } from './state'

export const profileLink = (user: User) => '/u/' + user.handle
export const postLink = (post: Post) => '/post/' + post.id
export const tagLink = (tag: string) => '/explore?q=' + encodeURIComponent('#' + tag)

export function Brand() {
  return <Link to="/" className="brand" aria-label="Scrollmance home">
    <span className="brand-icon">
      <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M8 5.5h16a2 2 0 0 1 2 2v19l-10-5.8-10 5.8v-19a2 2 0 0 1 2-2Z"/><path fill="#a91934" d="M16 18.7c-2.4-1.8-5.7-3.8-5.7-6.4a3 3 0 0 1 5.7-1.3 3 3 0 0 1 5.7 1.3c0 2.6-3.3 4.6-5.7 6.4Z"/></svg>
    </span><span>Scrollmance<span className="brand-period">.</span></span>
  </Link>
}

export function Avatar({ user, size = 42 }: { user: User; size?: number }) {
  const [failed, setFailed] = useState(false)
  return <span className="avatar" style={{ width: size, height: size }} aria-hidden="true">
    {failed ? user.name.slice(0, 1) : <img src={asset(user.avatar)} alt="" onError={() => setFailed(true)} />}
  </span>
}

export function MediaView({ media, preview = false, eager = false }: { media: Media; preview?: boolean; eager?: boolean }) {
  const [blob, setBlob] = useState<{ id: string; url: string }>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!media.blob) return
    let active = true
    let url = ''
    getImage(media.src).then(file => {
      if (!active) return
      url = file ? URL.createObjectURL(file) : ''
      setBlob({ id: media.src, url })
    }).catch(() => { if (active) setBlob({ id: media.src, url: '' }) })
    return () => { active = false; if (url) URL.revokeObjectURL(url) }
  }, [media.blob, media.src])
  const src = media.blob ? (blob?.id === media.src ? blob.url : undefined) : asset(media.src)
  if (failed || src === '') return <div className="media-status">This media is unavailable.</div>
  if (src === undefined) return <div className="media-status" role="status">Loading image…</div>
  if (media.kind === 'video' && !preview) return <video aria-label={media.alt} src={src} poster={media.poster && asset(media.poster)} controls playsInline preload="metadata" onError={() => setFailed(true)} />
  return <img src={media.kind === 'video' && media.poster ? asset(media.poster) : src} alt={media.alt} loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(true)} />
}

export function Modal({ title, children, close, className = '' }: { title: string; children: ReactNode; close: () => void; className?: string }) {
  const { error } = useApp()
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const dialog = ref.current!
    const before = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (before instanceof HTMLElement && before.isConnected) before.focus()
    }
  }, [])
  return <dialog ref={ref} className={'modal ' + className} aria-labelledby={id} onCancel={event => { event.preventDefault(); close() }}
    onClick={event => { if (event.target === event.currentTarget) close() }}>
    <div className="modal-inner">
      <div className="modal-title"><h2 id={id}>{title}</h2><button className="icon-button" aria-label="Close dialog" onClick={close}><X size={21} /></button></div>
      {error && <p className="form-error modal-error" role="alert">{error}</p>}
      {children}
    </div>
  </dialog>
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <section className="empty"><h2>{title}</h2>{children}</section>
}

export function timeAgo(time: number) {
  const minutes = Math.max(0, Math.floor((Date.now() - time) / 60_000))
  if (!minutes) return 'Just now'
  if (minutes < 60) return minutes + 'm'
  const hours = Math.floor(minutes / 60)
  return hours < 24 ? hours + 'h' : Math.floor(hours / 24) + 'd'
}

function Carousel({ post, eager }: { post: Post; eager?: boolean }) {
  const [active, setActive] = useState(0)
  const start = useRef<number | null>(null)
  const count = post.media.length
  const move = (step: number) => setActive(index => (index + step + count) % count)
  return <div className="post-media" onTouchStart={event => { start.current = event.touches[0].clientX }}
    onTouchEnd={event => {
      if (start.current === null || count < 2) return
      const delta = event.changedTouches[0].clientX - start.current
      if (Math.abs(delta) > 35) move(delta < 0 ? 1 : -1)
      start.current = null
    }}>
    <MediaView key={active} media={post.media[active]} eager={eager} />
    {count > 1 && <>
      <span className="slide-count" aria-live="polite">{active + 1} / {count}</span>
      {active > 0 && <button className="slide-button prev" aria-label="Previous photo" onClick={() => move(-1)}><ChevronLeft size={21} /></button>}
      {active < count - 1 && <button className="slide-button next" aria-label="Next photo" onClick={() => move(1)}><ChevronRight size={21} /></button>}
      <div className="slide-dots">{post.media.map((_, index) =>
        <button key={index} type="button" aria-label={'Show photo ' + (index + 1)} aria-pressed={active === index} onClick={() => setActive(index)} />)}</div>
    </>}
  </div>
}

export function PostCard({ post, detail = false, eager = false }: { post: Post; detail?: boolean; eager?: boolean }) {
  const app = useApp()
  const location = useLocation()
  const author = app.person(post.author)
  const [draft, setDraft] = useState('')
  const [edit, setEdit] = useState(post.caption)
  const [dialog, setDialog] = useState<'edit' | 'delete' | 'copy' | null>(null)
  const [busy, setBusy] = useState(false)
  const seen = app.likes(post.id)
  const comments = app.comments(post.id)
  const saved = (app.data.saved[app.me.id] ?? []).includes(post.id)
  const link = new URL('#' + postLink(post), window.location.href).href
  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      app.setToast('Post link copied.')
    } catch { setDialog('copy') }
  }
  return <article className="post-card">
    <header className="post-head">
      <Link to={profileLink(author)} className="author" aria-label={'View ' + author.name + '’s profile'}>
        <Avatar user={author} /><span><strong>{author.handle}</strong><small>{post.place || author.interest}</small></span>
      </Link>
      <Link to={postLink(post)} className="post-date" aria-label="Open post">{timeAgo(post.time)}</Link>
      {app.me.id === post.author && <details className="post-menu"><summary aria-label="Post options"><MoreHorizontal size={21} /></summary>
        <div className="menu-panel"><button onClick={() => { setEdit(post.caption); setDialog('edit') }}>Edit caption</button>
          <button className="danger" onClick={() => setDialog('delete')}>Delete post</button></div>
      </details>}
    </header>
    <Carousel post={post} eager={eager} />
    <div className="post-body">
      <div className="post-actions">
        <button className={'icon-button ' + (seen.includes(app.me.id) ? 'selected' : '')} aria-label="Like post" aria-pressed={seen.includes(app.me.id)} onClick={() => app.like(post)}><Heart /></button>
        <Link className="icon-button" aria-label="Read comments" to={postLink(post) + '?comments=1'}><MessageCircle /></Link>
        <button className="icon-button" aria-label="Copy post link" onClick={copy}><Link2 /></button>
        <button className={'icon-button save ' + (saved ? 'selected' : '')} aria-label="Bookmark post" aria-pressed={saved} onClick={() => app.setForAccount('saved', ids => toggle(ids, post.id))}><Bookmark /></button>
      </div>
      <p className="like-count">{seen.length} {seen.length === 1 ? 'like' : 'likes'}</p>
      <p className="caption"><Link to={profileLink(author)}>{author.handle}</Link> {post.caption}</p>
      {post.tags.length > 0 && <p className="tags">{post.tags.map(tag => <Link key={tag} to={tagLink(tag)}>#{tag}</Link>)}</p>}
      {!detail && <Link className="muted comments-link" to={postLink(post) + '?comments=1'}>{comments.length ? 'View comments (' + comments.length + ')' : 'Be the first to comment'}</Link>}
      {detail && <section className="comment-thread" aria-label="Comments">
        <h2>Comments <small>{comments.length}</small></h2>
        {comments.length === 0 && <p className="muted">Start the conversation.</p>}
        {comments.map(comment => <div className="comment" key={comment.id}>
          <Link to={profileLink(app.person(comment.author))} aria-label={app.person(comment.author).name}><Avatar user={app.person(comment.author)} size={30} /></Link>
          <p><Link to={profileLink(app.person(comment.author))}>{app.person(comment.author).handle}</Link> {comment.text}</p>
        </div>)}
        <form className="inline-form" onSubmit={event => {
          event.preventDefault()
          if (draft.trim() && app.comment(post, draft.trim())) setDraft('')
        }}>
          <input aria-label="Write a comment" placeholder="Add a little kindness…" maxLength={500} value={draft} onChange={event => setDraft(event.target.value)}
            autoFocus={new URLSearchParams(location.search).has('comments')} />
          <button className="icon-button selected" aria-label="Send comment" disabled={!draft.trim()}><Send size={19} /></button>
        </form>
      </section>}
    </div>
    {dialog === 'copy' && <Modal title="Copy post link" close={() => setDialog(null)}><input aria-label="Post link" readOnly value={link} onFocus={event => event.target.select()} autoFocus /></Modal>}
    {dialog === 'edit' && <Modal title="Edit caption" close={() => setDialog(null)}>
      <form className="stack" onSubmit={event => {
        event.preventDefault()
        if (app.update(current => ({ ...current, edits: { ...current.edits, [post.id]: edit.trim() } }))) setDialog(null)
      }}>
        <label>Caption<textarea value={edit} onChange={event => setEdit(event.target.value)} maxLength={700} autoFocus /></label>
        <button className="primary">Save caption</button>
      </form>
    </Modal>}
    {dialog === 'delete' && <Modal title="Delete this post?" close={() => { if (!busy) setDialog(null) }}>
      <p>This removes the post and its media from the demo.</p>
      <div className="dialog-actions"><button className="secondary" disabled={busy} onClick={() => setDialog(null)}>Cancel</button>
        <button className="primary" disabled={busy} onClick={async () => {
          if (!app.update(current => ({ ...current, deleted: [...current.deleted, post.id], posts: current.posts.filter(item => item.id !== post.id) }))) return
          setBusy(true)
          try { await removeImages(post.media.filter(item => item.blob).map(item => item.src)) }
          catch { app.setError('The post was removed, but its uploaded media could not be cleared.') }
          setDialog(null)
        }}>Delete post</button></div>
    </Modal>}
  </article>
}

export function PostGrid({ posts }: { posts: Post[] }) {
  return <div className="post-grid">{posts.map(post => <Link className="grid-tile" key={post.id} to={postLink(post)}
    aria-label={post.caption || post.media[0].alt}>
    <MediaView media={post.media[0]} preview />
    {post.media[0].kind === 'video' ? <Clapperboard className="tile-indicator" size={19} /> : post.media.length > 1 ? <Images className="tile-indicator" size={19} /> : null}
  </Link>)}</div>
}

export function Discovery() {
  const app = useApp()
  const suggested = app.people.filter(person => person.id !== app.me.id && !app.follows(app.me.id).includes(person.id)).slice(0, 3)
  return <aside className="discovery" aria-label="Discover">
    <div className="side-profile"><Link to={profileLink(app.me)} className="author"><Avatar user={app.me} size={44} /><span><strong>{app.me.name}</strong><small>@{app.me.handle}</small></span></Link></div>
    <section className="discovery-card">
      <header><h2>Find your people</h2><Link to="/explore">Explore</Link></header>
      {suggested.length ? suggested.map(person => <div key={person.id} className="suggestion">
        <Link className="author" to={profileLink(person)}><Avatar user={person} size={34} /><span><strong>{person.handle}</strong><small>{person.interest}</small></span></Link>
        <Follow user={person} />
      </div>) : <p className="muted">You’ve found everyone in the demo.</p>}
    </section>
    <Link to={tagLink('weekendwalks')} className="side-editorial">
      <MediaView media={photos[2]} preview /><span><small>THIS WEEKEND</small><strong>Take the scenic route.</strong><span>#weekendwalks <span aria-hidden="true">↗</span></span></span>
    </Link>
  </aside>
}

export function Follow({ user }: { user: User }) {
  const app = useApp()
  const follows = app.follows(app.me.id).includes(user.id)
  const pending = (app.data.requests[app.me.id] ?? []).includes(user.id)
  return <button className="follow" aria-pressed={follows || pending} onClick={() => app.follow(user)}>
    {follows ? 'Following' : pending ? 'Requested' : 'Follow'}
  </button>
}


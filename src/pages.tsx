import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronRight, ImagePlus, LockKeyhole, Search, X } from 'lucide-react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { photos, type Media, type User } from './seed'
import { removeImages, saveImages, uid, useApp } from './state'
import { Avatar, Empty, Follow, MediaView, Modal, PostCard, PostGrid, profileLink, tagLink } from './ui'
import { Stories } from './stories'

const batch = 4

export function Home() {
  const app = useApp()
  const [count, setCount] = useState(batch)
  const more = useRef<HTMLButtonElement>(null)
  const feed = app.posts.filter(post => post.author === app.me.id || app.follows(app.me.id).includes(post.author))
  const hasMore = count < feed.length
  useEffect(() => {
    const button = more.current
    if (!hasMore || !button || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect()
        setCount(count + batch)
      }
    }, { rootMargin: '180px' })
    observer.observe(button)
    return () => observer.disconnect()
  }, [hasMore, count])
  return <>
    <div className="page-heading home-heading">
      <div><p className="welcome-small">GOOD TO SEE YOU, {app.me.name.split(' ')[0].toUpperCase()}</p><h1>Your feed<span>.</span></h1></div>
      <Link to="/explore" className="text-button">Explore <ArrowRight size={15} /></Link>
    </div>
    {!app.data.welcome && <div className="welcome-card">
      <div><strong>Fall for your feed</strong><p>Little moments from people you follow.</p></div>
      <button className="icon-button" aria-label="Dismiss welcome" onClick={() => app.update(current => ({ ...current, welcome: true }))}><X size={19} /></button>
    </div>}
    <Stories />
    <div className="feed">{feed.slice(0, count).map((post, index) => <PostCard key={post.id} post={post} eager={index === 0} />)}</div>
    {hasMore && <button ref={more} className="secondary load-more" onClick={() => setCount(count + batch)}>Load more</button>}
    {!feed.length && <Empty title="A fresh feed"><p>Follow someone or share your first photo.</p><Link className="primary" to="/explore">Explore</Link></Empty>}
  </>
}

export function PostDetail() {
  const app = useApp()
  const { id } = useParams()
  const post = app.posts.find(item => item.id === id)
  return <>
    <div className="page-heading"><h1>Post<span>.</span></h1><Link className="text-button" to="/"><ArrowLeft size={16} /> Back to feed</Link></div>
    {!post || !app.canSee(post.author) ? <Empty title="Post unavailable">
      <p>{id?.startsWith('local-') ? 'This post is only available in the browser where it was created, unless it was deleted.' : 'This post may be private or have been removed.'}</p>
      <Link className="secondary" to="/explore">Go to Explore</Link>
    </Empty> : <PostCard key={post.id} post={post} detail eager />}
  </>
}

export function Explore() {
  const app = useApp()
  const [params, setParams] = useSearchParams()
  const raw = params.get('q') ?? ''
  const query = raw.trim().toLowerCase().replace(/^[@#]/, '')
  const accountMatches = query && !raw.trim().startsWith('#')
    ? app.people.filter(user => (user.handle + ' ' + user.name).toLowerCase().includes(query)) : []
  const posts = app.posts.filter(post => app.canSee(post.author) && (!query || post.tags.some(tag => tag.includes(query))
    || (Array.isArray(accountMatches) && accountMatches.some(user => user.id === post.author))))
  return <>
    <div className="page-heading"><div><h1>Explore<span>.</span></h1><p className="muted">See what everyone’s into.</p></div></div>
    <label className="search-field"><Search size={20} /><input aria-label="Search accounts and hashtags" value={raw} placeholder="Search an account or hashtag"
      onChange={event => setParams(event.target.value ? { q: event.target.value } : {}, { replace: true })} />
      {raw && <button className="icon-button" aria-label="Clear search" onClick={() => setParams({})}><X size={18} /></button>}</label>
    <div className="chips">{['streetphotography', 'coffee', 'cats', 'design', 'beauty', 'outside'].map(tag =>
      <Link key={tag} className={raw === '#' + tag ? 'chip active' : 'chip'} to={tagLink(tag)}>#{tag}</Link>)}</div>
    {Array.isArray(accountMatches) && accountMatches.length > 0 && <ul className="result-list">{accountMatches.map(user =>
      <li key={user.id}><Link className="person-row" to={profileLink(user)}><Avatar user={user} /><span><strong>{user.name}</strong><small>@{user.handle}</small></span><ChevronRight size={18} /></Link></li>)}</ul>}
    {posts.length ? <PostGrid posts={posts} /> : <Empty title={Array.isArray(accountMatches) && accountMatches.length > 0 ? 'No visible posts from these accounts' : 'Nothing turned up'}><p>Try a different handle, name, or hashtag.</p></Empty>}
  </>
}

function EditProfile({ user, close }: { user: User; close: () => void }) {
  const app = useApp()
  const [name, setName] = useState(user.name)
  const [bio, setBio] = useState(user.bio)
  return <Modal title="Edit profile" close={close}><form className="stack" onSubmit={event => {
    event.preventDefault()
    if (name.trim() && app.update(current => ({ ...current, profiles: { ...current.profiles, [user.id]: { name: name.trim(), bio: bio.trim() } } }))) close()
  }}>
    <label>Display name<input autoFocus value={name} maxLength={45} onChange={event => setName(event.target.value)} required /></label>
    <label>Bio<textarea value={bio} maxLength={160} onChange={event => setBio(event.target.value)} /></label>
    <button className="primary" disabled={!name.trim()}>Save profile</button>
  </form></Modal>
}

export function Profile() {
  const { handle } = useParams()
  const app = useApp()
  const user = app.people.find(person => person.handle === handle)
  return user ? <UserProfile key={user.id + app.me.id} user={user} /> : <Empty title="Profile unavailable"><Link className="secondary" to="/explore">Explore accounts</Link></Empty>
}

function UserProfile({ user }: { user: User }) {
  const app = useApp()
  const [dialog, setDialog] = useState<'Followers' | 'Following' | 'Edit' | null>(null)
  const [tab, setTab] = useState<'posts' | 'saved'>('posts')
  const own = user.id === app.me.id
  const canSee = app.canSee(user.id)
  const posts = app.posts.filter(post => post.author === user.id)
  const followers = app.people.filter(other => app.follows(other.id).includes(user.id))
  const following = app.follows(user.id).map(app.person)
  const saved = app.posts.filter(post => app.canSee(post.author) && (app.data.saved[app.me.id] ?? []).includes(post.id))
  const list = dialog === 'Followers' ? followers : following
  return <>
    <section className="profile-head">
      <div className="profile-top"><Avatar user={user} size={88} /><div><h1>{user.name}<span>.</span></h1><p className="muted">@{user.handle}</p></div></div>
      <p>{user.bio}</p>
      <div className="profile-stats"><span><strong>{posts.length}</strong> posts</span>
        {canSee ? <><button onClick={() => setDialog('Followers')}><strong>{followers.length}</strong> followers</button>
          <button onClick={() => setDialog('Following')}><strong>{following.length}</strong> following</button></> :
          <><span><strong>{followers.length}</strong> followers</span><span><strong>{following.length}</strong> following</span></>}
      </div>
      <div className="profile-actions">
        {own ? <button className="secondary" onClick={() => setDialog('Edit')}>Edit profile</button> :
          <><Follow user={user} />{canSee && <Link className="secondary" to={'/inbox/' + user.id}>Message</Link>}</>}
      </div>
    </section>
    {own && <div className="tabs" aria-label="Profile views"><button aria-pressed={tab === 'posts'} onClick={() => setTab('posts')}>Posts</button>
      <button aria-pressed={tab === 'saved'} onClick={() => setTab('saved')}>Saved</button></div>}
    {!canSee ? <Empty title="This profile is private"><LockKeyhole size={21} /><p>Send a follow request to try the private profile demo. Requests stay pending in this demo.</p></Empty>
      : (tab === 'posts' ? posts : saved).length > 0 ? <PostGrid posts={tab === 'posts' ? posts : saved} />
        : <Empty title={tab === 'posts' ? 'No posts yet' : 'Nothing saved yet'}><Link className="secondary" to={tab === 'posts' ? '/create' : '/explore'}>{tab === 'posts' ? 'Create a post' : 'Find something to save'}</Link></Empty>}
    {dialog === 'Edit' && <EditProfile user={user} close={() => setDialog(null)} />}
    {(dialog === 'Followers' || dialog === 'Following') && <Modal title={dialog} close={() => setDialog(null)}>
      {list.length ? <ul className="result-list">{list.map(other => <li key={other.id}><Link className="person-row" to={profileLink(other)} onClick={() => setDialog(null)}>
        <Avatar user={other} /><span><strong>{other.name}</strong><small>@{other.handle}</small></span><ChevronRight size={18} />
      </Link></li>)}</ul> : <p className="muted">No accounts to show yet.</p>}
    </Modal>}
  </>
}

type Draft = { id: string; media: Media; file?: File; url?: string }
const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
const maxItems = 6

export function Composer() {
  const app = useApp()
  const navigate = useNavigate()
  const [items, setItems] = useState<Draft[]>([])
  const [caption, setCaption] = useState('')
  const [tags, setTags] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [checking, setChecking] = useState(false)
  const [picker, setPicker] = useState(false)
  const urls = useRef(new Set<string>())
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
    const activeUrls = urls.current
    return () => { mounted.current = false; activeUrls.forEach(url => URL.revokeObjectURL(url)); activeUrls.clear() }
  }, [])
  async function upload(files: File[]) {
    setError('')
    setChecking(true)
    const drafts: Draft[] = []
    const errors: string[] = []
    for (const file of files.slice(0, maxItems - items.length)) {
      if (!imageTypes.includes(file.type) || file.size > 12_000_000) {
        errors.push(file.name + ' could not be added. Use JPEG, PNG, WebP, GIF, or AVIF under 12 MB.')
        continue
      }
      const url = URL.createObjectURL(file)
      const image = new Image()
      image.src = url
      try {
        await image.decode()
        if (!mounted.current) { URL.revokeObjectURL(url); continue }
        urls.current.add(url)
        const id = uid()
        drafts.push({ id, file, url, media: { kind: 'image', src: id, alt: '', blob: true } })
      } catch { URL.revokeObjectURL(url); errors.push(file.name + ' could not be opened as an image.') }
    }
    if (!mounted.current) return
    if (files.length > maxItems - items.length) errors.push('A post can have up to six photos.')
    setItems(current => [...current, ...drafts])
    setError(errors.join(' '))
    setChecking(false)
  }
  function move(index: number, distance: number) {
    setItems(current => {
      const ordered = [...current]
      const destination = index + distance
      if (destination >= 0 && destination < ordered.length) [ordered[index], ordered[destination]] = [ordered[destination], ordered[index]]
      return ordered
    })
  }
  async function publish() {
    if (!items.length || items.some(item => !item.media.alt.trim())) {
      setError('Add at least one photo and write alt text for each image.')
      return
    }
    setBusy(true)
    setError('')
    const images: [string, Blob][] = items.flatMap(item => item.file ? [[item.id, item.file]] : [])
    const id = 'local-' + uid()
    const normalized = [...new Set((tags + ' ' + (caption.match(/#[\p{L}\p{N}_]+/gu) ?? []).join(' ')).toLowerCase().split(/[\s,]+/)
      .map(tag => tag.replace(/^#/, '')).filter(tag => /^[\p{L}\p{N}_]{1,35}$/u.test(tag)))].slice(0, 12)
    try {
      await saveImages(images)
      const post = { id, author: app.me.id, time: Date.now(), caption: caption.trim(), tags: normalized,
        media: items.map(item => ({ ...item.media, alt: item.media.alt.trim() })) }
      if (!app.update(current => ({ ...current, posts: [post, ...current.posts] }))) {
        await removeImages(images.map(([blobId]) => blobId))
        setError('The post could not be saved. Try freeing browser storage and publishing again.')
        return
      }
      app.setToast('Your post is up.')
      navigate('/post/' + id)
    } catch { setError('The images could not be saved. Check browser storage and try again.') }
    finally { setBusy(false) }
  }
  return <>
    <div className="page-heading"><div><h1>Create<span>.</span></h1><p className="muted">Share a little of your day.</p></div></div>
    <form className="compose stack" onSubmit={event => { event.preventDefault(); void publish() }}>
      <div className="upload-area"><ImagePlus size={29} /><strong>{items.length ? items.length + ' of 6 photos' : 'Add photos'}</strong>
        <div className="photo-actions">
          <label className={'secondary file-label' + (busy || checking || items.length >= maxItems ? ' disabled' : '')}>Upload images
            <input type="file" aria-label="Upload images" multiple accept={imageTypes.join(',')} disabled={busy || checking || items.length >= maxItems}
              onChange={event => { const files = Array.from(event.target.files ?? []); event.target.value = ''; void upload(files) }} />
          </label>
          <button className="secondary" type="button" disabled={busy || checking || items.length >= maxItems} onClick={() => setPicker(true)}>Demo media</button>
        </div>
        {checking && <span role="status">Checking images…</span>}
      </div>
      {items.map((item, index) => <div className="draft-item" key={item.id}>
        <div className="draft-image">{item.url ? <img src={item.url} alt={item.media.alt || 'Upload preview'} /> : <MediaView media={item.media} />}</div>
        <div className="draft-fields">
          <label>Alt text for photo {index + 1}<input required value={item.media.alt} maxLength={250} disabled={busy}
            onChange={event => setItems(current => current.map(draft => draft.id === item.id ? { ...draft, media: { ...draft.media, alt: event.target.value } } : draft))} /></label>
          <div className="draft-actions">
            <button type="button" className="icon-button" aria-label={'Move photo ' + (index + 1) + ' earlier'} disabled={busy || checking || index === 0} onClick={() => move(index, -1)}><ArrowUp size={17} /></button>
            <button type="button" className="icon-button" aria-label={'Move photo ' + (index + 1) + ' later'} disabled={busy || checking || index === items.length - 1} onClick={() => move(index, 1)}><ArrowDown size={17} /></button>
            <button type="button" className="icon-button" aria-label={'Remove photo ' + (index + 1)} disabled={busy || checking} onClick={() => {
              if (item.url) { URL.revokeObjectURL(item.url); urls.current.delete(item.url) }
              setItems(current => current.filter(draft => draft.id !== item.id))
            }}><X size={18} /></button>
          </div>
        </div>
      </div>)}
      <label>Caption<textarea placeholder="Tell us what happened…" maxLength={700} value={caption} disabled={busy} onChange={event => setCaption(event.target.value)} /></label>
      <label>Hashtags <span className="muted">(optional)</span><input placeholder="coffee, weekendwalks" maxLength={200} value={tags} disabled={busy} onChange={event => setTags(event.target.value)} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="primary" disabled={busy || checking || !items.length}>{busy ? 'Publishing…' : 'Publish post'}</button>
    </form>
    {picker && <Modal title="Pick a demo photo" close={() => setPicker(false)}><div className="post-grid picker">
      {photos.slice(0, -1).map(photo => <button type="button" key={photo.src} aria-label={'Add ' + photo.alt} onClick={() => {
        setItems(current => [...current, { id: uid(), media: photo }]); setError(''); setPicker(false)
      }}><MediaView media={photo} /></button>)}
    </div></Modal>}
  </>
}


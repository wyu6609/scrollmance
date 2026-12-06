import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { Link } from 'react-router-dom'
import { stories } from './seed'
import { add, asset, useApp } from './state'
import { Avatar, Empty, MediaView, Modal, PostCard, profileLink, timeAgo } from './ui'
import type { Media, Post } from './seed'

const hour = 3_600_000
const duration = 6000
type Story = typeof stories[number] & { time: number }

export function Stories() {
  const app = useApp()
  const [now, setNow] = useState(Date.now)
  const [open, setOpen] = useState<string>()
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])
  const available = stories.map(story => ({ ...story, time: app.data.launched - story.age * hour }))
    .filter(story => now - story.time < 24 * hour && app.canSee(story.author) &&
      (app.follows(app.me.id).includes(story.author) || story.author === app.me.id))
  if (!available.length) return <div className="story-block"><h2>Stories</h2><p className="muted">You’re all caught up on Stories.</p></div>
  return <section className="story-block" aria-label="Stories">
    <h2>Stories</h2>
    <div className="story-strip">
      {available.map(story => {
        const user = app.person(story.author)
        const viewed = (app.data.seen[app.me.id] ?? []).includes(story.id)
        return <button className={'story-button' + (viewed ? ' viewed' : '')} key={story.id} aria-label={'View Story by ' + user.name + (viewed ? ', viewed' : '')}
          onClick={() => setOpen(story.id)}>
          <span className="story-ring"><Avatar user={user} size={49} /></span><span>{user.name.split(' ')[0]}</span>
        </button>
      })}
    </div>
    {open && available.some(story => story.id === open) &&
      <StoryViewer available={available} id={open} select={setOpen} close={() => setOpen(undefined)} />}
  </section>
}

function StoryViewer({ available, id, select, close }: { available: Story[]; id: string; select: (id: string) => void; close: () => void }) {
  const index = available.findIndex(item => item.id === id)
  const story = available[index]
  const app = useApp()
  const user = app.person(story.author)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [timer, setTimer] = useState({ id, elapsed: 0 })
  const elapsed = timer.id === id ? timer.elapsed : 0
  const actions = useRef({ close, select, seen: app.setForAccount })
  actions.current = { close, select, seen: app.setForAccount }
  const next = available[index + 1]?.id
  const prev = available[index - 1]?.id

  useEffect(() => {
    actions.current.seen('seen', ids => add(ids, id))
  }, [id])
  useEffect(() => {
    if (paused) return
    let previous = performance.now()
    const interval = window.setInterval(() => {
      const now = performance.now()
      const delta = document.hidden ? 0 : now - previous
      previous = now
      setTimer(current => ({ id, elapsed: (current.id === id ? current.elapsed : 0) + delta }))
    }, 80)
    return () => window.clearInterval(interval)
  }, [id, paused])
  useEffect(() => {
    if (elapsed < duration) return
    if (next) actions.current.select(next)
    else actions.current.close()
  }, [elapsed, next])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') { event.preventDefault(); if (next) actions.current.select(next); else actions.current.close() }
      if (event.key === 'ArrowLeft' && prev) { event.preventDefault(); actions.current.select(prev) }
      if (event.code === 'Space' && !(event.target instanceof HTMLElement && event.target.closest('button,a'))) {
        event.preventDefault(); setPaused(value => !value)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev])
  return <Modal title="Stories" close={close} className="story-modal">
    <div className="story-progress" aria-label="Story progress">{available.map((item, i) => <span key={item.id}>
      <span style={{ width: (i < index ? 100 : i === index ? Math.min(100, elapsed / duration * 100) : 0) + '%' }} />
    </span>)}</div>
    <div className="story-screen">
      <MediaView key={id} media={story.media} eager />
      <Link className="story-author author" to={profileLink(user)} onClick={close}><Avatar user={user} size={34} /><span><strong>{user.handle}</strong><small>{timeAgo(story.time)}</small></span></Link>
      <p>{story.caption}</p>
    </div>
    <div className="story-controls">
      <button className="icon-button" aria-label="Previous Story" disabled={!prev} onClick={() => prev && select(prev)}><ChevronLeft /></button>
      <button className="icon-button" aria-label={paused ? 'Resume Story' : 'Pause Story'} onClick={() => setPaused(value => !value)}>{paused ? <Play /> : <Pause />}</button>
      <button className="icon-button" aria-label={next ? 'Next Story' : 'Finish Stories'} onClick={() => next ? select(next) : close()}><ChevronRight /></button>
    </div>
  </Modal>
}

function ClipPlayer({ media, muted, active }: { media: Media; muted: boolean; active: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const player = video.current
    if (!player) return
    if (!active) { player.pause(); return }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) void player.play().catch(() => { /* Native Play remains available. */ })
    return () => player.pause()
  }, [active])
  return failed ? <div className="media-status">This clip is unavailable.</div> : <video ref={video} aria-label={media.alt}
    playsInline controls={active} loop muted={muted} src={active ? asset(media.src) : undefined}
    poster={media.poster && asset(media.poster)} onError={() => setFailed(true)} preload={active ? 'metadata' : 'none'} />
}

export function Clips() {
  const app = useApp()
  const clips = app.posts.filter(post => app.canSee(post.author) && post.media.some(media => media.kind === 'video'))
  const [activeId, setActive] = useState(clips[0]?.id)
  const [muted, setMuted] = useState(true)
  const [details, setDetails] = useState<Post>()
  const rows = useRef(new Map<string, HTMLElement>())
  const active = clips.findIndex(post => post.id === activeId)
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.intersectionRatio > 0.5).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible instanceof IntersectionObserverEntry && visible.target instanceof HTMLElement) setActive(visible.target.dataset.clip)
      else setActive(current => entries.some(entry => entry.target instanceof HTMLElement && entry.target.dataset.clip === current && entry.intersectionRatio < 0.5) ? undefined : current)
    }, { threshold: [0, 0.5, 0.75] })
    rows.current.forEach(row => observer.observe(row))
    return () => observer.disconnect()
  }, [])
  function jump(index: number) {
    const id = clips[index]?.id
    if (!id) return
    rows.current.get(id)?.scrollIntoView({ block: 'center', behavior: 'auto' })
    setActive(id)
  }
  return <>
    <div className="page-heading"><div><h1>Clips<span>.</span></h1><p className="muted">A few seconds somewhere else.</p></div></div>
    {!clips.length && <Empty title="No clips to play" />}
    <div className="clip-controls">
      <button className="secondary" disabled={active <= 0} onClick={() => jump(active - 1)}><ArrowUp size={16} /> Previous</button>
      <button className="secondary" disabled={active >= clips.length - 1} onClick={() => jump(active + 1)}><ArrowDown size={16} /> Next</button>
      <button className="secondary" onClick={() => setMuted(value => !value)}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}{muted ? 'Unmute' : 'Mute'}</button>
    </div>
    <div className="clips">{clips.map(post => <article className="clip" key={post.id} data-clip={post.id}
      ref={node => { if (node) rows.current.set(post.id, node); else rows.current.delete(post.id) }}>
      <ClipPlayer media={post.media.find(item => item.kind === 'video')!} muted={muted} active={!details && activeId === post.id} />
      <div className="clip-caption"><Link className="author" to={profileLink(app.person(post.author))}>
        <Avatar user={app.person(post.author)} size={35} /><strong>{app.person(post.author).handle}</strong></Link>
        <p>{post.caption}</p><button className="text-button" onClick={() => setDetails(post)}>Open post</button>
      </div>
    </article>)}</div>
    {details && <Modal title="Clip details" close={() => setDetails(undefined)}><PostCard post={details} detail /></Modal>}
  </>
}


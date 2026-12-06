import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { makeSeed, seedFollows, users, type Comment, type Message, type Notice, type Post, type User } from './seed'

const key = 'scrollmance.v1'
const dbName = 'scrollmance-media'
export const uid = () => crypto.randomUUID()

type Activity = {
  active: string; launched: number; welcome: boolean
  posts: Post[]; edits: Record<string, string>; deleted: string[]
  comments: Record<string, Comment[]>; likes: Record<string, string[]>
  follows: Record<string, string[]>; requests: Record<string, string[]>
  saved: Record<string, string[]>; seen: Record<string, string[]>
  readNotices: Record<string, string[]>; readMessages: Record<string, string[]>
  messages: Message[]; notices: Notice[]
  profiles: Record<string, Pick<User, 'name' | 'bio'>>
}
const fresh = (): Activity => ({
  active: 'june', launched: Date.now(), welcome: false, posts: [], edits: {}, deleted: [],
  comments: {}, likes: {}, follows: {}, requests: {}, saved: {}, seen: {}, readNotices: {},
  readMessages: {}, messages: [], notices: [], profiles: {},
})
const storageError = 'Browser storage is unavailable or full. This change could not be saved.'
function load(): { data: Activity; error: string } {
  try {
    const raw = localStorage.getItem(key)
    const data = raw ? JSON.parse(raw) as Activity : fresh()
    if (!raw) localStorage.setItem(key, JSON.stringify(data))
    return { data, error: '' }
  } catch {
    return { data: fresh(), error: storageError }
  }
}

export const toggle = (items: string[], value: string) => items.includes(value) ? items.filter(item => item !== value) : [...items, value]
export const add = (items: string[], value: string) => items.includes(value) ? items : [...items, value]
export function asset(src: string) {
  return import.meta.env.BASE_URL + src
}

function openMedia(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, 1)
    request.onupgradeneeded = () => request.result.createObjectStore('images')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('Close other Scrollmance tabs and retry.'))
  })
}

async function mediaTransaction<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => T): Promise<T> {
  const db = await openMedia()
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction('images', mode)
      transaction.onabort = () => reject(transaction.error)
      const result = action(transaction.objectStore('images'))
      transaction.oncomplete = () => resolve(result)
    })
  } finally {
    db.close()
  }
}

export async function getImage(id: string): Promise<Blob | undefined> {
  const request = await mediaTransaction('readonly', store => store.get(id))
  return request.result
}

export async function saveImages(images: [string, Blob][]) {
  if (!images.length) return
  await mediaTransaction('readwrite', store => {
    images.forEach(([id, file]) => store.put(file, id))
  })
}

export async function removeImages(ids: string[]) {
  if (!ids.length) return
  await mediaTransaction('readwrite', store => {
    ids.forEach(id => store.delete(id))
  })
}

type Model = ReturnType<typeof useModel>
const State = createContext<Model | null>(null)

function useModel() {
  const [initial] = useState(load)
  const [data, setData] = useState(initial.data)
  const latest = useRef(data)
  const [error, setError] = useState(initial.error)
  const [toast, setToast] = useState('')
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key || !event.newValue) return
      try {
        const next = JSON.parse(event.newValue) as Activity
        latest.current = next
        setData(next)
      } catch { setError(storageError) }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  function update(change: (current: Activity) => Activity) {
    try {
      const raw = localStorage.getItem(key)
      const current = raw ? JSON.parse(raw) as Activity : latest.current
      const next = change(current)
      localStorage.setItem(key, JSON.stringify(next))
      latest.current = next
      setData(next)
      setError('')
      return true
    } catch {
      setError(storageError)
      return false
    }
  }

  const seed = makeSeed(data.launched)
  const people = users.map(person => ({ ...person, ...data.profiles[person.id] }))
  const person = (id: string) => people.find(user => user.id === id)!
  const me = person(data.active)
  const posts = [...data.posts, ...seed.posts].filter(post => !data.deleted.includes(post.id))
    .map(post => ({ ...post, caption: data.edits[post.id] ?? post.caption })).sort((a, b) => b.time - a.time)
  const follows = (id: string) => data.follows[id] ?? seedFollows[id] ?? []
  const canSee = (id: string) => id === me.id || !person(id).private || follows(me.id).includes(id)
  const likes = (id: string) => data.likes[id] ?? seed.likes[id] ?? []
  const comments = (id: string) => [...(seed.comments[id] ?? []), ...(data.comments[id] ?? [])]
  const messages = [...seed.messages, ...data.messages].filter(message => message.to === me.id || message.from === me.id)
  const notices = [...seed.notifications, ...data.notices].filter(notice => notice.to === me.id).sort((a, b) => b.time - a.time)
  const unreadMessages = messages.filter(message => message.to === me.id && !(data.readMessages[me.id] ?? []).includes(message.id))
  const unreadNotices = notices.filter(notice => !(data.readNotices[me.id] ?? []).includes(notice.id))

  function notice(current: Activity, to: string, type: Notice['type'], post?: string) {
    if (to === me.id) return current.notices
    const remaining = type === 'comment' ? current.notices : current.notices.filter(item =>
      !(item.from === me.id && item.to === to && item.type === type && item.post === post))
    return [...remaining, { id: uid(), from: me.id, to, type, time: Date.now(), post }]
  }

  function like(post: Post) {
    update(current => {
      const reactions = toggle(current.likes[post.id] ?? seed.likes[post.id] ?? [], me.id)
      return { ...current, likes: { ...current.likes, [post.id]: reactions },
        notices: reactions.includes(me.id) ? notice(current, post.author, 'like', post.id) : current.notices }
    })
  }
  function comment(post: Post, text: string) {
    return update(current => ({ ...current, comments: { ...current.comments,
      [post.id]: [...(current.comments[post.id] ?? []), { id: uid(), author: me.id, text }] },
      notices: notice(current, post.author, 'comment', post.id) }))
  }
  function follow(user: User) {
    update(current => {
      const field = user.private ? 'requests' : 'follows'
      const list = current[field][me.id] ?? (user.private ? [] : seedFollows[me.id] ?? [])
      const next = toggle(list, user.id)
      return { ...current, [field]: { ...current[field], [me.id]: next },
        notices: next.includes(user.id) ? notice(current, user.id, user.private ? 'request' : 'follow') : current.notices }
    })
  }
  function setForAccount(field: 'saved' | 'seen' | 'readNotices' | 'readMessages', change: (ids: string[]) => string[]) {
    return update(current => ({ ...current, [field]: { ...current[field], [me.id]: change(current[field][me.id] ?? []) } }))
  }
  async function reset() {
    const next = fresh()
    if (!update(() => next)) return false
    try {
      await mediaTransaction('readwrite', store => store.clear())
      return true
    } catch {
      setError('Demo activity was reset, but this browser could not clear uploaded images.')
      return true
    }
  }
  return { data, me, people, person, posts, follows, canSee, likes, comments, messages, notices, unreadMessages, unreadNotices,
    update, like, comment, follow, setForAccount, reset, toast, setToast, error, setError }
}

export function StateProvider({ children }: { children: ReactNode }) {
  const model = useModel()
  return <State.Provider value={model}>{children}</State.Provider>
}
export function useApp() {
  const state = useContext(State)
  if (!state) throw new Error('Scrollmance state is missing')
  return state
}


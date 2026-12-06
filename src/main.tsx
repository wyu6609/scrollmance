import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Bell, ChevronUp, Clapperboard, Compass, House, Mail, Plus, UserRound, X } from 'lucide-react'
import { HashRouter, Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { demoIds } from './seed'
import { StateProvider, useApp } from './state'
import { Avatar, Brand, Discovery, Empty, Modal, profileLink } from './ui'
import { Composer, Explore, Home, PostDetail, Profile } from './pages'
import { Inbox, Notifications } from './social'
import { Clips } from './stories'
import './styles.css'

function AccountMenu({ close }: { close: () => void }) {
  const app = useApp()
  const navigate = useNavigate()
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  return <Modal title={confirm ? 'Reset demo data?' : 'Your account'} close={() => { if (!busy) close() }}>
    {confirm ? <>
      <p>This clears your local posts, uploads, messages, and other activity. The original sample data will return.</p>
      <div className="dialog-actions">
        <button className="secondary" disabled={busy} onClick={() => setConfirm(false)}>Cancel</button>
        <button className="primary" disabled={busy} onClick={async () => {
          setBusy(true)
          if (await app.reset()) { close(); navigate('/'); app.setToast('Demo data reset.') }
          else setBusy(false)
        }}>{busy ? 'Resetting…' : 'Reset demo data'}</button>
      </div>
    </> : <>
      <div className="demo-copy"><span className="chip">Demo mode</span><p>Activity is saved in this browser. Accounts, messages, and private profiles are simulated.</p></div>
      <ul className="result-list account-list">{demoIds.map(id => {
        const person = app.person(id)
        return <li key={id}><button className="person-row" disabled={id === app.me.id} onClick={() => {
          if (app.update(current => ({ ...current, active: id }))) { close(); navigate('/'); app.setToast('Switched to ' + person.name + '.') }
        }}>
          <Avatar user={person} /><span><strong>{person.name}</strong><small>@{person.handle}</small></span>
          <span className="account-switch">{id === app.me.id ? 'Active' : 'Switch'}</span>
        </button></li>
      })}</ul>
      <button className="text-button danger" onClick={() => setConfirm(true)}>Reset demo data</button>
    </>}
  </Modal>
}

function Shell() {
  const app = useApp()
  const location = useLocation()
  const main = useRef<HTMLElement>(null)
  const [account, setAccount] = useState(false)
  useEffect(() => {
    window.scrollTo(0, 0)
    if (main.current && document.activeElement !== document.body && !main.current.contains(document.activeElement)) main.current.focus()
  }, [location.pathname, app.me.id])
  const links = [
    { path: '/', label: 'Home', Icon: House }, { path: '/explore', label: 'Explore', Icon: Compass },
    { path: '/clips', label: 'Clips', Icon: Clapperboard, extra: true },
    { path: '/inbox', label: 'Inbox', Icon: Mail, count: app.unreadMessages.length },
    { path: '/notifications', label: 'Notifications', Icon: Bell, count: app.unreadNotices.length, extra: true },
    { path: profileLink(app.me), label: 'Profile', Icon: UserRound },
    { path: '/create', label: 'Create', Icon: Plus },
  ]
  const navigation = (mobile: boolean) => (mobile ? [0,1,6,3,5].map(index => links[index]) : links).map(({ path, label, Icon, count }) =>
    <NavLink end={path === '/'} className={'nav-link nav-' + label.toLowerCase()} key={path} to={path}>
      <span className="nav-icon"><Icon size={21} />{!!count && <span className="badge" aria-label={count + ' unread'}>{count > 99 ? '99+' : count}</span>}</span><span>{label}</span>
    </NavLink>)
  return <>
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); main.current?.focus() }}>Skip to content</a>
    <div className="layout">
      <aside className="rail">
        <Brand />
        <nav aria-label="Main navigation">{navigation(false)}</nav>
        <button className="account-trigger" aria-label="Open account menu" onClick={() => setAccount(true)}>
          <Avatar user={app.me} size={35} /><span><strong>{app.me.name}</strong><small>@{app.me.handle}</small></span><ChevronUp size={15} />
        </button>
      </aside>
      <header className="mobile-header"><Brand /><div>
        <Link className="icon-button" to="/clips" aria-label="Clips"><Clapperboard size={20} /></Link>
        <Link className="icon-button nav-icon" to="/notifications" aria-label="Notifications"><Bell size={20} />
          {!!app.unreadNotices.length && <span className="badge">{app.unreadNotices.length}</span>}</Link>
        <button className="icon-button" aria-label="Open account menu" onClick={() => setAccount(true)}><Avatar user={app.me} size={29} /></button>
      </div></header>
      <main ref={main} tabIndex={-1} id="main-content" className="main">
        {app.error && <div className="error-banner" role="alert"><span>{app.error}</span><button className="icon-button" aria-label="Dismiss storage message" onClick={() => app.setError('')}><X size={17} /></button></div>}
        <Routes>
          <Route path="/" element={<Home key={app.me.id} />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/post/:id" element={<PostDetail />} />
          <Route path="/u/:handle" element={<Profile />} />
          <Route path="/create" element={<Composer key={app.me.id} />} />
          <Route path="/clips" element={<Clips key={app.me.id} />} />
          <Route path="/inbox" element={<Inbox />} />
          <Route path="/inbox/:id" element={<Inbox />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="*" element={<Empty title="This page wandered off"><Link className="secondary" to="/">Back to feed</Link></Empty>} />
        </Routes>
      </main>
      <Discovery />
    </div>
    <nav className="mobile-nav" aria-label="Mobile navigation">{navigation(true)}</nav>
    {account && <AccountMenu close={() => setAccount(false)} />}
    <div className="toast-region" role="status">{app.toast && <span>{app.toast}</span>}</div>
  </>
}

createRoot(document.getElementById('root')!).render(<StrictMode><HashRouter><StateProvider><Shell /></StateProvider></HashRouter></StrictMode>)


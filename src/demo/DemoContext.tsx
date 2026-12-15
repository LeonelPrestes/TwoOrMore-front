import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { CheckCircle2, Info, X, CircleAlert } from 'lucide-react'
import { currentProfile, notifications, posts, type DemoArt, type DemoPost } from './data'

type ToastTone = 'success' | 'info' | 'error'
interface DemoState {
  radius: string; setRadius: (value: string) => void
  invisible: boolean; setInvisible: (value: boolean) => void
  checkIn: { id: string; friendsOnly: boolean } | null
  setCheckIn: (value: DemoState['checkIn']) => void
  demoPosts: DemoPost[]; addPost: (input: { text: string; art: DemoArt }) => void; updatePost: (id: string, text: string) => void; deletePost: (id: string) => void
  likes: Set<string>; bookmarks: Set<string>; following: Set<string>; friends: Set<string>; joinedEvents: Set<string>; readNotifications: Set<string>
  toggleLike: (id: string) => void; toggleBookmark: (id: string) => void; toggleFollow: (id: string) => void; toggleFriend: (id: string) => void; toggleEvent: (id: string) => void
  markNotificationRead: (id: string) => void; markNotificationsRead: () => void; toast: (message: string, tone?: ToastTone) => void
}
const DemoContext = createContext<DemoState | null>(null)
function toggled(values: Set<string>, id: string) { const next = new Set(values); if (next.has(id)) next.delete(id); else next.add(id); return next }

export function DemoProvider({ children }: { children: ReactNode }) {
  const [radius, setRadius] = useState('50')
  const [invisible, setInvisible] = useState(false)
  const [checkIn, setCheckIn] = useState<DemoState['checkIn']>(null)
  const [demoPosts, setDemoPosts] = useState(posts)
  const [likes, setLikes] = useState(new Set<string>())
  const [bookmarks, setBookmarks] = useState(new Set<string>())
  const [following, setFollowing] = useState(new Set(['marina', 'dani', 'lu-caio']))
  const [friends, setFriends] = useState(new Set(['lu-caio']))
  const [joinedEvents, setJoinedEvents] = useState(new Set<string>())
  const [readNotifications, setReadNotifications] = useState(new Set(notifications.filter(item => item.read).map(item => item.id)))
  const [notice, setNotice] = useState<{ message: string; tone: ToastTone } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  function toast(message: string, tone: ToastTone = 'success') {
    if (timer.current) clearTimeout(timer.current)
    setNotice({ message, tone }); timer.current = setTimeout(() => setNotice(null), 4500)
  }
  return <DemoContext value={{ radius, setRadius, invisible, setInvisible, checkIn, setCheckIn, demoPosts, addPost: input => setDemoPosts(current => [{ id: crypto.randomUUID(), authorId: currentProfile.id, text: input.text, art: input.art, likes: 0, comments: 0, time: 'agora' }, ...current]),
    updatePost: (id, text) => setDemoPosts(current => current.map(post => post.id === id ? { ...post, text } : post)), deletePost: id => setDemoPosts(current => current.filter(post => post.id !== id)),
    likes, bookmarks, following, friends, joinedEvents, readNotifications,
    toggleLike: id => setLikes(current => toggled(current, id)), toggleBookmark: id => setBookmarks(current => toggled(current, id)),
    toggleFollow: id => setFollowing(current => toggled(current, id)), toggleFriend: id => setFriends(current => toggled(current, id)),
    toggleEvent: id => setJoinedEvents(current => toggled(current, id)), markNotificationRead: id => setReadNotifications(current => new Set([...current, id])),
    markNotificationsRead: () => setReadNotifications(new Set(notifications.map(item => item.id))), toast }}>
    {children}
    {notice && <div className={`demo-toast demo-toast--${notice.tone}`} role={notice.tone === 'error' ? 'alert' : 'status'}>
      {notice.tone === 'error' ? <CircleAlert aria-hidden="true" /> : notice.tone === 'info' ? <Info aria-hidden="true" /> : <CheckCircle2 aria-hidden="true" />}
      <span>{notice.message}</span><button type="button" aria-label="Fechar aviso" onClick={() => setNotice(null)}><X /></button>
    </div>}
  </DemoContext>
}
export function RadiusControl() {
  const { radius, setRadius } = useDemo()
  return <label className="social-label">Raio do radar
    <select value={radius} onChange={event => setRadius(event.target.value)}>
      {[2, 5, 10, 50].map(km => <option key={km} value={km}>Até {km} km</option>)}
    </select>
  </label>
}

export function useDemo() { const value = useContext(DemoContext); if (!value) throw new Error('DemoProvider ausente'); return value }

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, CheckCheck, Compass, MapPin, ShieldCheck, Sparkles, X } from 'lucide-react'
import { Button } from '../components/ui'
import { profileTypeLabels, type DemoArt, type DemoProfile } from './data'
import { useDemo } from './DemoContext'

export function PageHeading({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: ReactNode }) {
  return <header className="demo-page-heading"><div>{eyebrow && <p className="section-kicker">{eyebrow}</p>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{actions && <div className="demo-heading-actions">{actions}</div>}</header>
}
export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) { return <section className={`demo-card ${className}`}>{children}</section> }
export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'brand' }) { return <span className={`demo-badge demo-badge--${tone}`}>{children}</span> }
export function Avatar({ profile, size = 'md', showStatus = false }: { profile: DemoProfile; size?: 'sm' | 'md' | 'lg' | 'xl'; showStatus?: boolean }) {
  const initials = profile.name.split(/[\s&]+/).filter(Boolean).map(part => part[0]).slice(0, 2).join('')
  return <span className={`demo-avatar demo-avatar--${size}`} data-profile={profile.type} role="img" aria-label={`${profile.name}, ${profileTypeLabels[profile.type]}${showStatus && profile.online ? ', online' : ''}`}>
    <span>{initials}</span>{showStatus && profile.online && <i className="demo-avatar-online" aria-hidden="true" />}
  </span>
}
export function ProfileCard({ profile }: { profile: DemoProfile }) {
  const { following, toggleFollow } = useDemo()
  return <article className="demo-card demo-profile-card" data-profile={profile.type}>
    <div className="demo-profile-cover"><span /><span /><Avatar profile={profile} size="lg" showStatus /></div>
    <div className="demo-profile-content"><div className="demo-row"><Link to={`/app/perfis/${profile.id}`} className="demo-profile-name">{profile.name}</Link>{profile.verified && <ShieldCheck className="demo-verified" aria-label="Perfil fictício verificado" />}</div>
      <p className="demo-muted">{profileTypeLabels[profile.type]} · {profile.ages}</p><p className="demo-profile-location"><MapPin aria-hidden="true" />{profile.city}</p><p className="demo-profile-bio">{profile.bio}</p>
      <div className="demo-row demo-between"><span className="demo-muted">{profile.distance}</span><Button size="sm" variant={following.has(profile.id) ? 'secondary' : 'primary'} onClick={() => toggleFollow(profile.id)}>{following.has(profile.id) ? <><Check aria-hidden="true" />Seguindo</> : 'Seguir'}</Button></div>
    </div></article>
}
export function Tabs({ items, value, onChange, ariaLabel = 'Selecionar visualização' }: { items: { id: string; label: string; count?: number }[]; value: string; onChange: (value: string) => void; ariaLabel?: string }) {
  return <div className="demo-tabs" role="group" aria-label={ariaLabel}>{items.map(item => <button type="button" key={item.id} aria-pressed={value === item.id} onClick={() => onChange(item.id)}>{item.label}{item.count !== undefined && <span>{item.count}</span>}</button>)}</div>
}
export function Modal({ title, children, onClose, footer, variant = 'dialog' }: { title: string; children: ReactNode; onClose: () => void; footer?: ReactNode; variant?: 'dialog' | 'drawer' }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => { const dialog = ref.current; if (dialog && !dialog.open) dialog.showModal(); return () => { dialog?.close() } }, [])
  return <dialog className={`demo-dialog demo-dialog--${variant}`} ref={ref} aria-labelledby={id} onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <header><h2 id={id}>{title}</h2><button type="button" className="demo-icon-button" aria-label="Fechar janela" onClick={onClose}><X /></button></header>
    <div className="demo-dialog-content">{children}</div>{footer && <footer>{footer}</footer>}
  </dialog>
}
export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) { return <div className="demo-empty"><span><Compass aria-hidden="true" /></span><h2>{title}</h2><p>{description}</p>{action}</div> }
export function Toggle({ label, description, checked, onChange }: { label: string; description?: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId()
  return <label className="demo-toggle-row" htmlFor={id}><span><strong>{label}</strong>{description && <small>{description}</small>}</span><input id={id} type="checkbox" role="switch" checked={checked} onChange={event => onChange(event.target.checked)} /><span className="demo-switch" aria-hidden="true"><span>{checked && <CheckCheck />}</span></span></label>
}
export function MediaArt({ art = 'violet', label = 'Imagem ilustrativa' }: { art?: DemoArt; label?: string }) {
  return <div className={`demo-media demo-media--${art}`} role="img" aria-label={label}><span className="demo-media-orb" /><span className="demo-media-arch" /><span className="demo-media-line" /><span className="demo-media-star"><Sparkles /></span><span className="demo-media-caption">{label}</span></div>
}

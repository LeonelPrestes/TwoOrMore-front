import { useState } from 'react'
import { LogOut, Mail, ShieldCheck } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { Button } from '../components/ui'
import { useI18n } from '../i18n'

export function AccountPage() {
  const { user, status, logout, reload } = useAuth()
  const { t, locale } = useI18n()
  const navigate = useNavigate()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  if (status === 'loading') return <main id="main-content" className="layout-container loading-page" role="status">{t('loading')}</main>
  if (status === 'unavailable') return <main id="main-content" className="layout-container loading-page"><p>{t('accountUnavailable')}</p><Button onClick={() => { void reload() }}>{t('retry')}</Button></main>
  if (!user) return <Navigate to="/entrar" replace />

  async function signOut() {
    setPending(true); setError('')
    try { await logout(); navigate('/', { replace: true }) }
    catch { setError(t('networkError')) }
    finally { setPending(false) }
  }
  return <main id="main-content" className="layout-container account-page">
    <div className="account-topline"><p className="section-kicker">{t('accountEyebrow')}</p>
      <Button variant="ghost" size="sm" onClick={signOut} disabled={pending}><LogOut aria-hidden="true" />{t(pending ? 'signingOut' : 'signOut')}</Button></div>
    <section className="account-welcome"><span className="account-avatar" aria-hidden="true">{user.username.slice(0, 2).toUpperCase()}</span><div><p>{t('hello')} <strong>{user.username}</strong>.</p><h1>{t('accountTitle')}</h1><p>{t('accountDescription')}</p></div></section>
    {error && <p className="notice notice-error" role="alert">{error}</p>}
    <div className="account-grid"><section className="account-card"><h2>{t('accountDetails')}</h2><dl>
      <div><dt>{t('username')}</dt><dd>@{user.username}</dd></div><div><dt>{t('email')}</dt><dd>{user.email}</dd></div>
      <div><dt>{t('plan')}</dt><dd>{t(user.plan === 'PREMIUM' ? 'premium' : 'free')}</dd></div>
      <div><dt>{t('memberSince')}</dt><dd>{new Intl.DateTimeFormat(locale === 'pt' ? 'pt-BR' : 'en', { dateStyle: 'long' }).format(new Date(user.createdAt))}</dd></div>
    </dl></section><section className="account-card verification-card"><span className="value-icon"><ShieldCheck aria-hidden="true" /></span>
      <h2>{t('verificationTitle')}</h2><p>{t('verificationDescription')}</p><ul>
        <li><Mail aria-hidden="true" /><span>{t('emailVerification')}</span><span className="verification-badge">{t(user.isEmailVerified ? 'verified' : 'pending')}</span></li>
        <li><ShieldCheck aria-hidden="true" /><span>{t('ageVerification')}</span><span className="verification-badge">{t(user.isAgeVerified ? 'verified' : 'pending')}</span></li>
      </ul></section></div>
  </main>
}

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Eye, EyeOff, Heart, ShieldCheck, Sparkles } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { BrandMark } from '../components/AppShell'
import { Button, TextField } from '../components/ui'
import { useI18n } from '../i18n'
import { ApiError } from '../lib/auth-client'

function AuthFrame({ kind, children }: { kind: 'login' | 'register'; children: ReactNode }) {
  const { t } = useI18n()
  return <main id="main-content" className="layout-container auth-page">
    <aside className="auth-story">
      <div className="story-symbol"><BrandMark /><span /><span /></div>
      <p className="eyebrow"><Sparkles />{t('heroEyebrow')}</p>
      <h2>{t(kind === 'login' ? 'loginStory' : 'registerStory')}</h2>
      <p>{t(kind === 'login' ? 'loginStoryText' : 'registerStoryText')}</p>
      <div className="story-note"><Heart aria-hidden="true" /><span>{t('valueRespectText')}</span></div>
    </aside>
    <section className="auth-card">
      <Link className="back-link" to="/">{t('home')}</Link>
      <div className="auth-heading"><p className="section-kicker">{t(kind === 'login' ? 'loginEyebrow' : 'registerEyebrow')}</p>
        <h1>{t(kind === 'login' ? 'loginTitle' : 'registerTitle')}</h1><p>{t(kind === 'login' ? 'loginDescription' : 'registerDescription')}</p>
      </div>
      {children}
    </section>
  </main>
}

function PasswordField({ id, label, value, onChange, hint, error, autoComplete, placeholder }: {
  id: string; label: string; value: string; onChange: (value: string) => void
  hint?: string; error?: string; autoComplete: 'current-password' | 'new-password'; placeholder?: string
}) {
  const [visible, setVisible] = useState(false)
  const { t } = useI18n()
  return <TextField id={id} label={label} type={visible ? 'text' : 'password'} value={value}
    onChange={(event) => onChange(event.target.value)} autoComplete={autoComplete} required maxLength={128}
    placeholder={placeholder} hint={hint} error={error} trailing={<button className="password-toggle" type="button"
      aria-label={t(visible ? 'hidePassword' : 'showPassword')} aria-pressed={visible} onClick={() => setVisible(!visible)}>
      {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
    </button>} />
}

function useErrorMessage() {
  const { t } = useI18n()
  return (error: unknown) => {
    if (!(error instanceof ApiError)) return t('networkError')
    if (error.status === 0 || error.status >= 500) return t('networkError')
    if (error.status === 401) return t('loginInvalid')
    if (error.status === 403) return t('twoFactorUnavailable')
    if (error.status === 409) return t('registerConflict')
    if (error.status === 429) return t('tooManyAttempts')
    if (error.status === 400) return t('invalidData')
    return t('genericError')
  }
}

function useActivePage() {
  const active = useRef(true)
  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  }, [])
  return active
}

export function LoginPage() {
  const { t } = useI18n()
  const { user, status, login } = useAuth()
  const active = useActivePage()
  const navigate = useNavigate()
  const location = useLocation()
  const notice = location.state as { email?: string; created?: boolean } | null
  const [email, setEmail] = useState(notice?.email ?? '')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const errorMessage = useErrorMessage()

  if (user) return <Navigate to="/conta" replace />
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (pending || status === 'loading') return
    const nextErrors = {
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? undefined : t('emailInvalid'),
      password: password ? undefined : t('passwordRequired'),
    }
    setErrors(nextErrors); setError('')
    if (nextErrors.email || nextErrors.password) {
      requestAnimationFrame(() => form.current?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus())
      return
    }
    setPending(true)
    try {
      await login({ email: email.trim(), password })
      if (active.current) navigate('/conta', { replace: true })
    } catch (failure) { if (active.current) setError(errorMessage(failure)) }
    finally { if (active.current) setPending(false) }
  }
  return <AuthFrame kind="login">
    {notice?.created && <p className="notice notice-success" role="status">{t('accountCreated')}</p>}
    <form className="auth-form" ref={form} onSubmit={submit} noValidate aria-busy={pending}>
      <TextField id="login-email" label={t('email')} type="email" autoComplete="email" required maxLength={255}
        value={email} onChange={(event) => setEmail(event.target.value)} placeholder={t('emailPlaceholder')} error={errors.email} />
      <PasswordField id="login-password" label={t('password')} value={password} onChange={setPassword}
        autoComplete="current-password" placeholder={t('passwordPlaceholder')} error={errors.password} />
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <Button type="submit" disabled={pending || status === 'loading'}>{t(pending ? 'signingIn' : status === 'loading' ? 'loading' : 'signIn')}</Button>
    </form>
    <p className="auth-alternative">{t('noAccount')} <Link to="/criar-conta">{t('createAccount')}</Link></p>
    <div className="form-adult-note"><ShieldCheck aria-hidden="true" /><span>{t('adultOnly')}</span></div>
  </AuthFrame>
}

export function RegisterPage() {
  const { t } = useI18n()
  const { user, status, register } = useAuth()
  const active = useActivePage()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const errorMessage = useErrorMessage()

  if (user) return <Navigate to="/conta" replace />
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (pending || status === 'loading') return
    const nextErrors = {
      username: /^[a-z0-9_]{3,30}$/i.test(username.trim()) ? undefined : t('usernameInvalid'),
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? undefined : t('emailInvalid'),
      password: password.length >= 12 && password.length <= 128 ? undefined : t('passwordInvalid'),
      confirmation: password === confirmation ? undefined : t('passwordMismatch'),
    }
    setErrors(nextErrors); setError('')
    if (Object.values(nextErrors).some(Boolean)) {
      requestAnimationFrame(() => form.current?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus())
      return
    }
    setPending(true)
    try {
      await register({ username: username.trim(), email: email.trim(), password })
      if (active.current) navigate('/entrar', { replace: true, state: { email: email.trim(), created: true } })
    } catch (failure) { if (active.current) setError(errorMessage(failure)) }
    finally { if (active.current) setPending(false) }
  }
  return <AuthFrame kind="register"><form className="auth-form" ref={form} onSubmit={submit} noValidate aria-busy={pending}>
    <TextField id="register-username" label={t('username')} autoComplete="username" required maxLength={30}
      value={username} onChange={(event) => setUsername(event.target.value)} placeholder={t('usernamePlaceholder')}
      hint={t('usernameHint')} error={errors.username} />
    <TextField id="register-email" label={t('email')} type="email" autoComplete="email" required maxLength={255}
      value={email} onChange={(event) => setEmail(event.target.value)} placeholder={t('emailPlaceholder')} error={errors.email} />
    <PasswordField id="register-password" label={t('password')} value={password} onChange={setPassword} autoComplete="new-password"
      placeholder={t('newPasswordPlaceholder')} hint={t('passwordHint')} error={errors.password} />
    <PasswordField id="register-confirmation" label={t('confirmPassword')} value={confirmation} onChange={setConfirmation}
      autoComplete="new-password" error={errors.confirmation} />
    {error && <p className="notice notice-error" role="alert">{error}</p>}
    <Button type="submit" disabled={pending || status === 'loading'}>{t(pending ? 'creatingAccount' : status === 'loading' ? 'loading' : 'createAccount')}</Button>
  </form><p className="auth-alternative">{t('hasAccount')} <Link to="/entrar">{t('signIn')}</Link></p>
    <p className="register-age-note">{t('ageNote')}</p>
  </AuthFrame>
}

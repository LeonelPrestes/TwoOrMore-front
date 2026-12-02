import { Link, Outlet } from 'react-router-dom'
import { useI18n } from '../i18n'

export function BrandMark({ className = '' }: { className?: string }) {
  return <span aria-hidden="true" className={`brand-mark ${className}`}><span /><span /></span>
}

export function AppShell() {
  const { locale, setLocale, t } = useI18n()
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">{locale === 'pt' ? 'Pular para o conteúdo' : 'Skip to content'}</a>
    <header className="site-header layout-container">
      <Link to="/" className="brand" aria-label={`TwoOrMore · ${t('home')}`}>
        <BrandMark /><span>Two<span className="brand-join">Or</span>More<span className="brand-period">.</span></span>
      </Link>
      <div className="header-actions">
        <span className="age-badge" aria-label={t('adultOnly')}>18<span>+</span></span>
        <div className="locale-switch" role="group" aria-label={t('language')}>
          <button type="button" aria-pressed={locale === 'pt'} onClick={() => setLocale('pt')} lang="pt-BR">PT</button>
          <span aria-hidden="true" />
          <button type="button" aria-pressed={locale === 'en'} onClick={() => setLocale('en')} lang="en">EN</button>
        </div>
      </div>
    </header>
    <div className="page-content"><Outlet /></div>
    <footer className="site-footer layout-container"><span>© {new Date().getFullYear()} TwoOrMore</span><span>{t('footer')}</span><span>{t('adultOnly')}</span></footer>
  </div>
}

import { Heart, MessagesSquare, ShieldCheck, Sparkles, Users, WandSparkles } from 'lucide-react'
import { useAuth } from '../auth'
import { BrandMark } from '../components/AppShell'
import { ButtonLink } from '../components/ui'
import { useI18n } from '../i18n'

function ConnectionArt() {
  const { t } = useI18n()
  return <div className="connection-art" aria-hidden="true">
    <div className="art-grid" /><div className="art-orbit art-orbit-outer" /><div className="art-orbit art-orbit-inner" />
    <div className="art-center"><BrandMark /></div>
    <div className="art-pill art-pill-heart"><span><Heart /></span>{t('affinity')}</div>
    <div className="art-pill art-pill-people"><span><Users /></span>{t('diversity')}</div>
    <div className="art-pill art-pill-chat"><span><MessagesSquare /></span>{t('conversations')}</div>
    <span className="art-spark art-spark-one"><Sparkles /></span><span className="art-spark art-spark-two"><Sparkles /></span>
    <div className="art-caption"><span className="art-caption-line" /><h2>{t('connectionTitle')}</h2><p>{t('connectionDescription')}</p></div>
  </div>
}

export function WelcomePage() {
  const { t } = useI18n()
  const { user } = useAuth()
  const values = [
    { icon: ShieldCheck, title: 'valueRespect', text: 'valueRespectText' },
    { icon: Users, title: 'valueDiversity', text: 'valueDiversityText' },
    { icon: WandSparkles, title: 'valuePace', text: 'valuePaceText' },
  ] as const
  return <main id="main-content" className="layout-container welcome-page">
    <div className="welcome-grid">
      <section className="welcome-copy">
        <p className="eyebrow"><Sparkles />{t('heroEyebrow')}</p>
        <h1>{t('heroFirst')}<span className="gradient-text">{t('heroSecond')}</span></h1>
        <p className="welcome-description">{t('heroDescription')}</p>
        <div className="welcome-actions">
          <ButtonLink to={user ? '/conta' : '/criar-conta'}>{user ? t('accountEyebrow') : t('createAccount')}</ButtonLink>
          {!user && <ButtonLink to="/entrar" variant="secondary">{t('signIn')}</ButtonLink>}
        </div>
        <p className="welcome-footnote">{t('heroFootnote')}</p>
        <p className="welcome-footnote"><ButtonLink to="/telas" variant="ghost" size="sm">Explorar todas as telas</ButtonLink><ButtonLink to="/design-system" variant="ghost" size="sm">Design system</ButtonLink></p>
      </section>
      <ConnectionArt />
    </div>
    <section className="values-grid" aria-label={t('heroEyebrow')}>
      {values.map(({ icon: Icon, title, text }) => <article className="value-item" key={title}>
        <span className="value-icon"><Icon aria-hidden="true" /></span><div><h2>{t(title)}</h2><p>{t(text)}</p></div>
      </article>)}
    </section>
  </main>
}

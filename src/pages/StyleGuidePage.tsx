import { useState } from 'react'
import { Check, LockKeyhole, Palette, Sparkles } from 'lucide-react'
import { Button, ButtonLink, ProfileChip, TextField, type ProfileType } from '../components/ui'
import '../styles/style-guide.css'
import { AdvancedComponents, ProfilePalettes } from '../demo/DesignSystemExtras'

const palette = [
  { label: 'Fundo', token: '--color-background' },
  { label: 'Superfície', token: '--color-surface' },
  { label: 'Superfície elevada', token: '--color-surface-raised' },
  { label: 'Violeta', token: '--color-brand-violet' },
  { label: 'Rosa', token: '--color-brand-pink' },
  { label: 'Lavanda', token: '--color-brand-soft' },
]

const profileTypes: { type: ProfileType; label: string }[] = [
  { type: 'couple', label: 'Casal' },
  { type: 'woman', label: 'Mulher' },
  { type: 'man', label: 'Homem' },
  { type: 'trans', label: 'Trans' },
  { type: 'lgbt', label: 'LGBT+' },
]

const spaces = ['--space-1', '--space-2', '--space-3', '--space-4', '--space-5', '--space-6', '--space-8', '--space-10', '--space-12', '--space-16', '--space-20', '--space-24']
const radii = ['--radius-sm', '--radius-md', '--radius-lg', '--radius-xl', '--radius-2xl', '--radius-pill']

export function StyleGuidePage() {
  const [selectedProfile, setSelectedProfile] = useState<ProfileType>('couple')
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState<string>()
  const [actionMessage, setActionMessage] = useState('Experimente os controles abaixo.')
  const [highlighted, setHighlighted] = useState(false)

  function validateEmail() {
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    setEmailError(valid ? undefined : 'Digite um e-mail válido para ver o estado de sucesso.')
    setActionMessage(valid ? 'Campo validado. O exemplo não envia nem salva seu e-mail.' : 'Confira a mensagem de erro associada ao campo.')
  }

  return (
    <main className="style-guide">
      <header className="style-guide__header">
        <span className="style-guide__identity"><Palette aria-hidden="true" /> TwoOrMore <span>· guia visual</span></span>
        <div className="demo-row demo-wrap"><ButtonLink to="/telas" variant="secondary" size="sm">Todas as telas</ButtonLink><ButtonLink to="/" variant="ghost" size="sm">Voltar ao início</ButtonLink></div>
      </header>

      <div className="style-guide__intro">
        <p className="style-guide__eyebrow">A identidade em cada detalhe</p>
        <h1>Uma base para todas as conexões.</h1>
        <p>Cores, tipografia e componentes compartilham as mesmas variáveis CSS. Este espaço reúne as escolhas visuais para que cada nova tela mantenha a mesma identidade.</p>
        <div className="style-guide__source"><Sparkles aria-hidden="true" /><span>Paleta inspirada nas telas do planejamento. Tipografia Inter e escala de tamanhos definidas para esta implementação.</span></div>
      </div>

      <nav className="ds-section-nav" aria-label="Seções do design system"><a href="#palette-heading">Marca</a><a href="#full-palettes-heading">Paletas de perfil</a><a href="#ds-complete-type">Tipografia</a><a href="#controls-heading">Componentes</a><a href="#ds-inputs">Formulários</a><a href="#ds-overlays">Estados e overlays</a><a href="#ds-icons">Ícones</a></nav>

      <section className="style-guide__section" aria-labelledby="palette-heading">
        <div className="style-guide__section-heading">
          <div><p className="style-guide__eyebrow">Paleta</p><h2 id="palette-heading">Escuro, com espaço para a cor.</h2></div>
          <p>Fundos discretos, contraste para a leitura e um gradiente que conecta violeta e rosa.</p>
        </div>
        <div className="style-guide__palette">
          {palette.map(({ label, token }) => (
            <article className="style-guide__swatch" key={token}>
              <div className="style-guide__swatch-color" style={{ background: `var(${token})` }} aria-hidden="true" />
              <div className="style-guide__swatch-label"><strong>{label}</strong><code>{token}</code></div>
            </article>
          ))}
        </div>
        <div className="style-guide__gradient-sample"><span>Gradiente da marca</span><code>var(--gradient-brand)</code></div>
      </section>

      <section className="style-guide__section" aria-labelledby="profiles-heading">
        <div className="style-guide__section-heading">
          <div><p className="style-guide__eyebrow">Identidade dos perfis</p><h2 id="profiles-heading">Cada pessoa, sua expressão.</h2></div>
          <p>As cores acompanham avatares, filtros e descoberta. O nome sempre complementa a identificação visual.</p>
        </div>
        <div className="style-guide__panel">
          <div className="style-guide__profile-options" role="group" aria-label="Exemplo de seleção de tipo de perfil">
            {profileTypes.map(({ type, label }) => <ProfileChip key={type} type={type} label={label} selected={selectedProfile === type} onClick={() => setSelectedProfile(type)} />)}
          </div>
          <p className="style-guide__selection" aria-live="polite"><Check aria-hidden="true" /> Selecionado: {profileTypes.find(({ type }) => type === selectedProfile)?.label}</p>
          <p className="style-guide__caption">Exemplo interativo de componente. Essa seleção não altera os dados da sua conta.</p>
        </div>
      </section>

      <ProfilePalettes />

      <section className="style-guide__section" aria-labelledby="type-heading">
        <div className="style-guide__section-heading">
          <div><p className="style-guide__eyebrow">Tipografia</p><h2 id="type-heading">Clareza em primeiro lugar.</h2></div>
          <p>Uma família, quatro pesos e uma hierarquia que se adapta à tela. Fontes em rem respeitam as preferências do navegador.</p>
        </div>
        <div className="style-guide__type-grid">
          <div className="style-guide__panel style-guide__type-family"><span>Aa</span><div><strong>Inter</strong><p>Regular · Medium · Semibold · Bold</p><code>--font-family-body</code></div></div>
          <div className="style-guide__panel style-guide__type-scale">
            <div><p className="style-guide__type-title">Conexões reais.</p><code>--font-size-3xl</code></div>
            <div><p className="style-guide__type-subtitle">No seu tempo, do seu jeito.</p><code>--font-size-xl</code></div>
            <div><p className="style-guide__type-body">Um texto confortável de ler, com espaço para respirar.</p><code>--font-size-md · --line-height-normal</code></div>
            <div><p className="style-guide__type-caption">Detalhes que complementam a experiência.</p><code>--font-size-sm</code></div>
          </div>
        </div>
      </section>

      <section className="style-guide__section" aria-labelledby="controls-heading">
        <div className="style-guide__section-heading">
          <div><p className="style-guide__eyebrow">Componentes</p><h2 id="controls-heading">Os mesmos cuidados, em toda tela.</h2></div>
          <p>Estados de interação, mensagens claras e foco visível para quem navega com o teclado.</p>
        </div>
        <div className="style-guide__controls-grid">
          <div className="style-guide__panel style-guide__control-panel">
            <h3>Ações e estados</h3>
            <div className="style-guide__button-row"><Button onClick={() => setActionMessage('Ação principal acionada. Este é um exemplo de interação.')}>Ação principal</Button><Button variant="secondary" onClick={() => setActionMessage('Ação secundária acionada. Este é um exemplo de interação.')}>Secundária</Button></div>
            <div className="style-guide__button-row"><Button variant="ghost" size="sm" onClick={() => setActionMessage('Ação discreta acionada. Este é um exemplo de interação.')}>Ação discreta</Button><Button disabled size="sm">Indisponível</Button></div>
            <p className="style-guide__interaction-message" role="status">{actionMessage}</p>
            <code>primary · secondary · ghost</code>
          </div>
          <div className="style-guide__panel style-guide__control-panel">
            <h3>Campos e retorno</h3>
            <TextField id="guide-email" label="Seu e-mail" type="email" value={email} onChange={(event) => { setEmail(event.target.value); setEmailError(undefined) }} placeholder="voce@exemplo.com" hint="Exemplo visual: nenhum dado é enviado." error={emailError} autoComplete="off" />
            <Button variant="secondary" size="sm" onClick={validateEmail}>Validar exemplo</Button>
            <TextField id="guide-disabled" label="Campo indisponível" placeholder="Disponível em outra etapa" disabled />
          </div>
        </div>
      </section>

      <section className="style-guide__section" aria-labelledby="space-heading">
        <div className="style-guide__section-heading">
          <div><p className="style-guide__eyebrow">Ritmo e forma</p><h2 id="space-heading">Consistência até nos intervalos.</h2></div>
          <p>Espaçamento baseado em quatro pixels e cantos arredondados para organizar o conteúdo com leveza.</p>
        </div>
        <div className="style-guide__measure-grid">
          <div className="style-guide__panel style-guide__spaces"><h3>Espaçamento</h3>{spaces.map((token) => <div className="style-guide__space-row" key={token}><code>{token}</code><span style={{ inlineSize: `var(${token})` }} aria-hidden="true" /></div>)}</div>
          <div className="style-guide__panel"><h3>Cantos</h3><div className="style-guide__radii">{radii.map((token) => <div key={token}><span style={{ borderRadius: `var(${token})` }} aria-hidden="true" /><code>{token}</code></div>)}</div></div>
        </div>
      </section>

      <section className="style-guide__section" aria-labelledby="composition-heading">
        <div className="style-guide__section-heading">
          <div><p className="style-guide__eyebrow">Tudo junto</p><h2 id="composition-heading">Uma linguagem que se repete.</h2></div>
          <p>Uma amostra de composição usando apenas as cores, espaços e componentes desta base.</p>
        </div>
        <div className="style-guide__composition">
          <article className={`style-guide__example-card${highlighted ? ' style-guide__example-card--highlighted' : ''}`}>
            <div className="style-guide__example-heading"><span className="style-guide__example-icon"><LockKeyhole aria-hidden="true" /></span><span className="style-guide__eyebrow">{highlighted ? 'Card em destaque' : 'Card de exemplo'}</span></div>
            <h3>Espaço para uma boa conversa.</h3>
            <p>Superfícies acolhedoras, leitura confortável e detalhes que mantêm o foco no que importa.</p>
            <Button variant="secondary" size="sm" aria-pressed={highlighted} onClick={() => setHighlighted(!highlighted)}>{highlighted ? 'Remover destaque' : 'Destacar card'}</Button>
          </article>
          <div className="style-guide__code-example"><p>Uma mudança no token. Consistência em todo o sistema.</p><pre><code>{`.card {\n  background: var(--color-surface);\n  color: var(--color-text-primary);\n  padding: var(--space-6);\n  border-radius: var(--radius-xl);\n}`}</code></pre><span>As decisões da paleta estão documentadas em DESIGN_TOKENS.md.</span></div>
        </div>
      </section>
      <AdvancedComponents />
    </main>
  )
}

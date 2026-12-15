import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Bell, Check, CheckCheck, CircleCheck, CircleHelp, Download, Eye, EyeOff, FileCheck2, Fingerprint, Globe2, Heart, KeyRound, Laptop, LockKeyhole, Mail, MessageCircle, ScanFace, ShieldCheck, Smartphone, Trash2, UserRound } from 'lucide-react'
import { Button, ButtonLink, ProfileChip, TextField, type ProfileType } from '../../components/ui'
import { RadiusControl, useDemo } from '../DemoContext'
import { Badge, EmptyState, Modal, PageHeading, Panel, Tabs, Toggle } from '../ui'
import '../styles/access.css'

const profileOptions: { id: ProfileType; label: string }[] = [
  { id: 'couple', label: 'Casal' }, { id: 'woman', label: 'Mulher' }, { id: 'man', label: 'Homem' },
  { id: 'trans', label: 'Trans' }, { id: 'lgbt', label: 'LGBT+' },
]

function PrototypeNote({ children }: { children?: ReactNode }) {
  return <p className="access-prototype-note"><ShieldCheck aria-hidden="true" />{children ?? 'Demonstração de interface. Use dados fictícios; nada é enviado ao servidor.'}</p>
}

function AccessFrame({ title, description, children, icon = <Heart /> }: { title: string; description: string; children: ReactNode; icon?: ReactNode }) {
  return <div className="access-page"><div className="access-intro"><div className="access-symbol" aria-hidden="true">{icon}</div><Badge tone="brand">TwoOrMore · Prévia navegável</Badge><PageHeading title={title} description={description} /></div><Panel className="access-form-panel">{children}</Panel><ButtonLink to="/telas" variant="ghost" size="sm">Ver todas as telas</ButtonLink></div>
}

function SecretField({ id, label, value, onChange, autoComplete = 'new-password', hint }: { id: string; label: string; value: string; onChange: (value: string) => void; autoComplete?: 'new-password' | 'current-password'; hint?: string }) {
  const [visible, setVisible] = useState(false)
  return <TextField id={id} label={label} value={value} onChange={(event) => onChange(event.target.value)} type={visible ? 'text' : 'password'} autoComplete={autoComplete} maxLength={128} required hint={hint}
    trailing={<button type="button" className="ui-field-trailing" aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}</button>} />
}

export function DemoLoginPage() {
  const navigate = useNavigate()
  const { toast } = useDemo()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  const [remember, setRemember] = useState(true)
  function submit(event: FormEvent) {
    event.preventDefault()
    if (password === 'erro') { setError(true); return }
    setPassword('')
    toast('Entrada demonstrativa concluída. Você está vendo dados de exemplo.')
    navigate('/app/feed')
  }
  return <AccessFrame title="Que bom ter você aqui." description="Entre no seu espaço e continue suas conexões." icon={<KeyRound />}>
    <form className="demo-form" onSubmit={submit}>
      <TextField id="demo-login-email" label="E-mail" placeholder="seu@email.com" type="email" autoComplete="off" value={email} onChange={(event) => setEmail(event.target.value)} required />
      <SecretField id="demo-login-password" label="Senha" value={password} onChange={setPassword} autoComplete="current-password" />
      <div className="access-form-between"><label className="access-checkbox"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />Lembrar de mim</label><Link to="/demo/recuperar-senha">Esqueci minha senha</Link></div>
      {error && <p className="demo-alert access-error" role="alert">E-mail ou senha inválidos. Este é o exemplo do estado de erro.</p>}
      <Button type="submit">Entrar</Button><Button variant="secondary" onClick={() => { setEmail('ana.leo@example.com'); setPassword('Demonstracao123!'); setError(false) }}>Preencher exemplo</Button>
    </form>
    <p className="access-alternative">Ainda não tem conta? <Link to="/demo/cadastro">Criar uma conta</Link></p>
    <div className="access-inline-links"><Link to="/demo/2fa">Ver autenticação em duas etapas</Link><button type="button" onClick={() => setError(!error)}>Alternar estado de erro</button></div>
    <PrototypeNote />
  </AccessFrame>
}

export function DemoRegisterPage() {
  const navigate = useNavigate()
  const [method, setMethod] = useState('email')
  const [contact, setContact] = useState('')
  const [password, setPassword] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [terms, setTerms] = useState(false)
  const [error, setError] = useState('')
  function submit(event: FormEvent) {
    event.preventDefault()
    if (password.length < 12) { setError('Use pelo menos 12 caracteres neste exemplo.'); return }
    if (!accepted) { setError('Confirme a leitura do exemplo de termos para continuar.'); return }
    setPassword('')
    navigate('/demo/verificar-email')
  }
  return <AccessFrame title="Seu espaço começa aqui." description="Uma conta, muitas possibilidades. Crie sua história do seu jeito.">
    <Tabs items={[{ id: 'email', label: 'Com e-mail' }, { id: 'phone', label: 'Com telefone' }]} value={method} onChange={(value) => { setMethod(value); setContact('') }} ariaLabel="Método de cadastro" />
    <form className="demo-form" onSubmit={submit}>
      <TextField id="demo-register-contact" label={method === 'email' ? 'E-mail' : 'Telefone'} type={method === 'email' ? 'email' : 'tel'} placeholder={method === 'email' ? 'voce@exemplo.com' : '(32) 99999-0000'} value={contact} onChange={(event) => setContact(event.target.value)} required autoComplete="off" />
      <SecretField id="demo-register-password" label="Crie uma senha" value={password} onChange={setPassword} hint="Pelo menos 12 caracteres. A senha não será salva." />
      <label className="access-checkbox access-checkbox-top"><input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} /><span>Li o exemplo de <button type="button" className="access-text-button" onClick={() => setTerms(true)}>Termos e Privacidade</button> desta demonstração e entendo que o espaço é destinado a maiores de 18 anos.</span></label>
      {error && <p className="demo-alert access-error" role="alert">{error}</p>}
      <Button type="submit">Criar conta e continuar</Button><Button variant="secondary" onClick={() => { setContact(method === 'email' ? 'ana.leo@example.com' : '(32) 99999-0000'); setPassword('Demonstracao123!'); setAccepted(true); setError('') }}>Preencher exemplo</Button>
    </form><p className="access-alternative">Já tem uma conta? <Link to="/demo/entrar">Entrar</Link></p><PrototypeNote />
    {terms && <Modal title="Termos e Privacidade — estrutura visual" onClose={() => setTerms(false)} footer={<Button onClick={() => setTerms(false)}>Entendi</Button>}><div className="demo-stack"><p>Esta janela demonstra a apresentação dos documentos e dos consentimentos. Não constitui um contrato nem um aceite real.</p><h3>Seu espaço, suas escolhas</h3><p>O produto prevê controles de privacidade, gestão de consentimentos, exportação e exclusão de dados.</p><h3>Antes de publicar</h3><p>Os textos finais de Termos de Uso e Política de Privacidade devem ser inseridos após a revisão da equipe responsável.</p></div></Modal>}
  </AccessFrame>
}

export function RecoveryPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  return <AccessFrame title={sent ? 'Confira seu e-mail.' : 'Vamos recuperar seu acesso.'} description={sent ? 'Um exemplo de confirmação para o fluxo de recuperação.' : 'Informe o e-mail da conta para receber as instruções.'} icon={<Mail />}>
    {sent ? <div className="demo-stack"><div className="access-success-icon"><Mail aria-hidden="true" /></div><p>Se existir uma conta para <strong>{email}</strong>, as instruções serão enviadas na versão integrada.</p><p className="demo-muted">Nenhum e-mail foi enviado nesta demonstração.</p><ButtonLink to="/demo/redefinir-senha">Abrir exemplo de redefinição</ButtonLink><Button variant="secondary" onClick={() => setSent(false)}>Usar outro e-mail</Button></div> : <form className="demo-form" onSubmit={(event) => { event.preventDefault(); setSent(true) }}><TextField id="recovery-email" label="E-mail da conta" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="voce@exemplo.com" required autoComplete="off" /><Button type="submit">Enviar instruções de exemplo</Button></form>}
    <p className="access-alternative"><Link to="/demo/entrar">Voltar para o login</Link></p><PrototypeNote />
  </AccessFrame>
}

export function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  function submit(event: FormEvent) {
    event.preventDefault()
    if (password.length < 12) { setError('Use pelo menos 12 caracteres.'); return }
    if (password !== confirmation) { setError('As senhas precisam ser iguais.'); return }
    setPassword(''); setConfirmation(''); setDone(true)
  }
  return <AccessFrame title={done ? 'Tudo pronto para recomeçar.' : 'Crie uma nova senha.'} description={done ? 'Exemplo de conclusão da recuperação de acesso.' : 'Escolha uma senha longa que você ainda não tenha usado.'} icon={<LockKeyhole />}>
    {done ? <EmptyState title="Senha alterada no exemplo" description="Nenhuma credencial real foi modificada." action={<ButtonLink to="/demo/entrar">Voltar para o login</ButtonLink>} /> : <form className="demo-form" onSubmit={submit}>
      <SecretField id="reset-password" label="Nova senha" value={password} onChange={setPassword} hint="Pelo menos 12 caracteres." /><SecretField id="reset-confirmation" label="Confirme a nova senha" value={confirmation} onChange={setConfirmation} />
      {error && <p className="demo-alert access-error" role="alert">{error}</p>}<Button type="submit">Salvar senha de exemplo</Button>
    </form>}<PrototypeNote />
  </AccessFrame>
}

export function TwoFactorPage() {
  const { toast } = useDemo()
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  function submit(event: FormEvent) {
    event.preventDefault()
    if (code !== '123456') { setError('Código incorreto ou expirado. Use 123456 para ver o sucesso.'); return }
    setCode(''); toast('Segundo fator confirmado na demonstração.'); navigate('/app/feed')
  }
  return <AccessFrame title="Mais uma camada de cuidado." description="Digite o código de seis dígitos enviado ao seu e-mail." icon={<Fingerprint />}>
    <Badge tone="neutral">a•••@exemplo.com</Badge><form className="demo-form" onSubmit={submit}><TextField id="two-factor-code" label="Código de verificação" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" maxLength={6} required className="access-code-input" hint="No protótipo, use 123456. Nenhum código real é enviado." error={error} /><Button type="submit">Confirmar código</Button><Button variant="secondary" onClick={() => { setError(''); toast('Novo código de exemplo disponível: 123456.') }}>Reenviar código</Button></form><p className="access-alternative"><Link to="/demo/entrar">Voltar para o login</Link></p><PrototypeNote />
  </AccessFrame>
}

export function EmailVerificationPage() {
  const { toast } = useDemo()
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  return <AccessFrame title="Confirme seu e-mail." description="Um passo simples para manter seu acesso seguro." icon={<Mail />}><Badge tone="neutral">ana.leo@example.com · endereço fictício</Badge><form className="demo-form" onSubmit={(event) => { event.preventDefault(); if (code !== '123456') { setError('Código incorreto ou expirado. Use 123456 no exemplo.'); return } setCode(''); navigate('/onboarding/perfil') }}><TextField id="verify-email-code" label="Código de confirmação" inputMode="numeric" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} required maxLength={6} className="access-code-input" hint="Use 123456 para continuar a demonstração." error={error} /><Button type="submit">Confirmar e continuar</Button><Button variant="secondary" onClick={() => { setError(''); toast('Reenvio simulado. O código de exemplo continua 123456.') }}>Reenviar código de exemplo</Button></form><p className="access-alternative"><Link to="/demo/cadastro">Alterar e-mail no cadastro</Link></p><PrototypeNote>Nenhum e-mail é enviado e nenhuma conta é realmente marcada como verificada.</PrototypeNote></AccessFrame>
}

function OnboardingProgress({ current }: { current: number }) {
  return <ol className="access-progress" aria-label="Etapas do cadastro">{['Seu perfil', 'Verificação', 'Tudo pronto'].map((label, index) => <li key={label} className={index <= current ? 'is-current' : ''} aria-current={current === index ? 'step' : undefined}><span>{index < current ? <Check aria-hidden="true" /> : index + 1}</span>{label}</li>)}</ol>
}

export function OnboardingProfilePage() {
  const navigate = useNavigate()
  const [type, setType] = useState<ProfileType>('couple')
  const [name, setName] = useState('Ana & Léo')
  const [city, setCity] = useState('Juiz de Fora, MG')
  return <div className="access-onboarding demo-stack"><OnboardingProgress current={0} /><PageHeading eyebrow="Um espaço com a sua identidade" title="Quem está chegando?" description="Escolha como seu perfil aparece. Cada tipo tem sua própria cor no TwoOrMore." /><Panel><form className="demo-form" onSubmit={(event) => { event.preventDefault(); navigate('/onboarding/consentimentos', { state: { profileType: type } }) }}>
    <fieldset className="access-fieldset"><legend>Tipo de perfil</legend><div className="access-profile-types">{profileOptions.map((profile) => <ProfileChip key={profile.id} type={profile.id} label={profile.label} selected={type === profile.id} onClick={() => setType(profile.id)} />)}</div></fieldset>
    <TextField id="onboarding-name" label="Nome do perfil" value={name} onChange={(event) => setName(event.target.value)} required maxLength={60} hint="Você escolhe como quer ser apresentado à comunidade." />
    <TextField id="onboarding-city" label="Cidade" value={city} onChange={(event) => setCity(event.target.value)} required hint="Exibimos apenas a cidade e distâncias aproximadas." />
    <div className="access-profile-preview"><span className={`access-profile-initials access-profile-initials--${type}`}>{name.slice(0, 2).toUpperCase() || 'VC'}</span><div><strong>{name || 'Seu nome'}</strong><p className="demo-muted">{city || 'Sua cidade'} · <span>{profileOptions.find((option) => option.id === type)?.label}</span></p></div><Badge tone="brand">#A7K29</Badge></div>
    <Button type="submit">Continuar</Button><PrototypeNote>Nome, cidade e tipo são exemplos locais e não alteram nenhuma conta.</PrototypeNote>
  </form></Panel></div>
}

export function ConsentPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [terms, setTerms] = useState(false)
  const [privacy, setPrivacy] = useState(false)
  const [news, setNews] = useState(false)
  return <div className="access-onboarding demo-stack"><OnboardingProgress current={0} /><PageHeading eyebrow="Clareza e respeito" title="Seu espaço. Suas escolhas." description="Prévia de como os documentos e os consentimentos serão apresentados." /><Panel><div className="demo-stack"><div className="access-settings-heading"><Globe2 aria-hidden="true" /><div><h2>Antes de continuar</h2><p className="demo-muted">Os textos jurídicos finais serão publicados após a revisão da equipe responsável.</p></div></div><label className="access-checkbox access-checkbox-top"><input type="checkbox" checked={terms} onChange={(event) => setTerms(event.target.checked)} /><span>Li a estrutura demonstrativa dos <Link to="/termos">Termos de Uso</Link>. Não estou aceitando um contrato real.</span></label><label className="access-checkbox access-checkbox-top"><input type="checkbox" checked={privacy} onChange={(event) => setPrivacy(event.target.checked)} /><span>Li a estrutura demonstrativa da <Link to="/privacidade">Política de Privacidade</Link> e entendo que nenhum consentimento é registrado por esta tela.</span></label><Toggle label="Receber novidades" description="Preferência opcional de exemplo, sem inscrição ou envio de mensagens." checked={news} onChange={setNews} /><div className="demo-alert"><ShieldCheck aria-hidden="true" /><p>Use dados fictícios nas próximas etapas. A verificação a seguir não acessa câmera nem coleta informações pessoais.</p></div><Button disabled={!terms || !privacy} onClick={() => navigate('/onboarding/verificacao', { state: location.state })}>Continuar na demonstração</Button><ButtonLink to="/onboarding/perfil" variant="ghost">Voltar ao perfil</ButtonLink></div></Panel></div>
}

export function VerificationPage() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const [person, setPerson] = useState(1)
  const [step, setStep] = useState(0)
  const profileType = (location.state as { profileType?: ProfileType } | null)?.profileType ?? 'couple'
  const couple = profileType === 'couple'
  const state = params.get('estado')
  function retry() { setParams({}); setStep(0); setPerson(1) }
  function advance() {
    if (step < 2) { setStep(step + 1); return }
    if (couple && person === 1) { setPerson(2); setStep(0); return }
    setParams({ estado: 'aprovado' })
  }
  return <div className="access-onboarding demo-stack"><OnboardingProgress current={1} /><PageHeading eyebrow="Confiança começa aqui" title="Verificação de idade" description="Veja como será a experiência de confirmar que cada pessoa tem 18 anos ou mais." /><Panel>
    {state === 'aprovado' ? <EmptyState title="Exemplo de verificação concluída" description={couple ? 'As duas pessoas concluíram as etapas simuladas. Nenhuma idade foi realmente verificada.' : 'As etapas simuladas foram concluídas. Nenhuma idade foi realmente verificada.'} action={<ButtonLink to="/onboarding/concluido">Continuar</ButtonLink>} /> : state === 'falha' ? <div className="demo-stack"><div className="access-face-frame access-face-frame--error"><ScanFace aria-hidden="true" /></div><Badge tone="danger">Exemplo de tentativa não concluída</Badge><h2>Vamos tentar mais uma vez?</h2><p className="demo-muted">O rosto não ficou visível o suficiente. Na experiência final, você poderá ajustar a iluminação ou seguir por outro método.</p><Button onClick={retry}>Tentar novamente</Button><ButtonLink to="/onboarding/documento" variant="secondary">Ver alternativa com documento</ButtonLink></div> : <div className="demo-stack">
      {couple && <div className="access-person-steps"><Badge tone={person === 1 ? 'brand' : 'success'}>Pessoa 1 {person === 2 && <Check aria-hidden="true" />}</Badge><Badge tone={person === 2 ? 'brand' : 'neutral'}>Pessoa 2</Badge></div>}
      <div className={`access-face-frame ${step === 2 ? 'access-face-frame--success' : ''}`}><ScanFace aria-hidden="true" /><span>{step === 0 ? 'Posicione seu rosto' : step === 1 ? 'Mova levemente a cabeça' : 'Etapa simulada concluída'}</span></div>
      <div className="access-face-instructions"><h2>{step === 0 ? 'Centralize seu rosto' : step === 1 ? 'Um movimento simples' : 'Ótimo, seguimos juntos.'}</h2><p className="demo-muted">{step === 0 ? 'Fique em um lugar bem iluminado, sem óculos escuros ou acessórios que cubram o rosto.' : step === 1 ? 'Na experiência real, você seguirá as instruções de movimento exibidas na tela.' : couple && person === 1 ? 'Agora é a vez da segunda pessoa do casal.' : 'Confira o exemplo de conclusão na próxima etapa.'}</p></div>
      <div className="access-checks"><span><CheckCheck aria-hidden="true" />Boa iluminação</span><span><CheckCheck aria-hidden="true" />Rosto visível</span></div>
      <Button onClick={advance}>{step === 0 ? 'Iniciar simulação' : step === 1 ? 'Simular captura' : couple && person === 1 ? 'Continuar com a pessoa 2' : 'Concluir simulação'}</Button>
      <ButtonLink to="/onboarding/documento" variant="ghost">Preciso de outra forma de verificação</ButtonLink>
    </div>}
    <PrototypeNote>A câmera não é acessada. Nenhuma imagem, biometria ou documento é coletado nesta demonstração.</PrototypeNote>
  </Panel><div className="access-state-links"><span>Ver outros estados:</span><button type="button" onClick={retry}>Inicial</button><button type="button" onClick={() => setParams({ estado: 'falha' })}>Falha</button><Link to="/onboarding/analise">Em análise</Link><button type="button" onClick={() => setParams({ estado: 'aprovado' })}>Aprovado</button></div></div>
}

export function DocumentVerificationPage() {
  const navigate = useNavigate()
  const [document, setDocument] = useState('RG')
  const [front, setFront] = useState(false)
  const [back, setBack] = useState(false)
  return <div className="access-onboarding demo-stack"><OnboardingProgress current={1} /><PageHeading eyebrow="Outra maneira de continuar" title="Verificação com documento" description="Estrutura alternativa para casos em que a verificação facial precisa de revisão." /><Panel><div className="demo-stack">
    <Tabs items={[{ id: 'RG', label: 'Identidade' }, { id: 'CNH', label: 'CNH' }]} value={document} onChange={setDocument} ariaLabel="Tipo de documento de exemplo" />
    <div className="access-document-grid">{[{ title: 'Frente do documento', selected: front, change: setFront }, { title: 'Verso do documento', selected: back, change: setBack }].map(({ title, selected, change }) => <button key={title} type="button" className={`access-upload ${selected ? 'is-selected' : ''}`} onClick={() => change(!selected)}><FileCheck2 aria-hidden="true" /><strong>{title}</strong><span>{selected ? 'Arquivo fictício selecionado' : 'Selecionar arquivo de exemplo'}</span>{selected && <Badge tone="success">Pronto para a simulação</Badge>}</button>)}</div>
    <p className="demo-muted">Deixe todos os dados legíveis e evite reflexos. Os formatos e as regras finais serão definidos com o fornecedor de verificação.</p><Button disabled={!front || !back} onClick={() => navigate('/onboarding/analise')}>Enviar para análise simulada</Button><ButtonLink to="/onboarding/verificacao" variant="ghost">Voltar à verificação facial</ButtonLink><PrototypeNote>Os botões usam arquivos fictícios. Não há seletor de arquivos nem envio de documentos reais.</PrototypeNote>
  </div></Panel></div>
}

export function VerificationReviewPage() {
  const [params, setParams] = useSearchParams()
  const approved = params.get('estado') === 'aprovado'
  return <div className="access-onboarding demo-stack"><OnboardingProgress current={1} /><Panel><div className="access-review-state"><div className="access-success-icon">{approved ? <CircleCheck aria-hidden="true" /> : <FileCheck2 aria-hidden="true" />}</div><Badge tone={approved ? 'success' : 'warning'}>{approved ? 'Exemplo aprovado' : 'Em análise · exemplo'}</Badge><PageHeading title={approved ? 'Tudo certo para continuar.' : 'Estamos cuidando dos detalhes.'} description={approved ? 'Você está vendo a conclusão visual da análise manual.' : 'Na versão integrada, a equipe revisará as informações e avisará quando houver uma atualização.'} /><div className="access-review-timeline"><p><Check aria-hidden="true" />Documentos recebidos no exemplo</p><p><Check aria-hidden="true" />Solicitação encaminhada para análise</p><p><FileCheck2 aria-hidden="true" />{approved ? 'Análise visual concluída' : 'Aguardando revisão da equipe'}</p></div>{approved ? <ButtonLink to="/onboarding/concluido">Continuar para o perfil</ButtonLink> : <Button onClick={() => setParams({ estado: 'aprovado' })}>Ver estado de aprovação</Button>}<ButtonLink to="/app/ajuda" variant="ghost">Preciso de ajuda</ButtonLink><PrototypeNote>Não há revisão real, prazo de serviço ou confirmação de identidade nesta prévia.</PrototypeNote></div></Panel></div>
}

export function OnboardingCompletePage() {
  return <div className="access-onboarding demo-stack"><OnboardingProgress current={2} /><Panel><div className="access-completion"><div className="access-completion-orbit"><CircleCheck aria-hidden="true" /><span /><span /></div><Badge tone="success">Prévia de cadastro concluído</Badge><PageHeading title="Seu próximo capítulo começa agora." description="Ana & Léo, este é o seu espaço para conhecer, conversar e criar novas conexões." /><div className="access-completion-code"><span className="demo-muted">Código de perfil de exemplo</span><strong>#A7K29</strong></div><ButtonLink to="/app/feed">Explorar a demonstração</ButtonLink><ButtonLink to="/app/perfil/editar" variant="secondary">Completar meu perfil</ButtonLink><PrototypeNote>As telas seguintes usam perfis e conteúdo fictícios. Nenhuma verificação ou cadastro real foi concluído.</PrototypeNote></div></Panel></div>
}

const settingsLinks = [
  { to: '/app/configuracoes', label: 'Minha conta', icon: UserRound },
  { to: '/app/configuracoes/privacidade', label: 'Privacidade', icon: Eye },
  { to: '/app/configuracoes/seguranca', label: 'Segurança', icon: LockKeyhole },
  { to: '/app/configuracoes/notificacoes', label: 'Notificações', icon: Bell },
  { to: '/app/configuracoes/dados', label: 'Meus dados', icon: Download },
]

function SettingsFrame({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return <div className="demo-stack"><PageHeading eyebrow="Do seu jeito" title={title} description={description} /><div className="access-settings-layout"><nav className="access-settings-nav" aria-label="Configurações da conta">{settingsLinks.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === '/app/configuracoes'} className={({ isActive }) => isActive ? 'is-active' : ''}><Icon aria-hidden="true" />{label}</NavLink>)}<NavLink to="/app/ajuda"><CircleHelp aria-hidden="true" />Ajuda e suporte</NavLink></nav><div className="access-settings-content demo-stack">{children}</div></div></div>
}

export function SettingsAccountPage() {
  const { toast } = useDemo()
  const [name, setName] = useState('Ana & Léo')
  const [email, setEmail] = useState('ana.leo@example.com')
  const [language, setLanguage] = useState('pt')
  const [paused, setPaused] = useState(false)
  return <SettingsFrame title="Configurações" description="Ajuste sua conta, sua privacidade e a forma como você se conecta.">
    <Panel><div className="access-settings-heading"><UserRound aria-hidden="true" /><div><h2>Informações da conta</h2><p className="demo-muted">Dados fictícios usados na demonstração.</p></div></div><form className="demo-form" onSubmit={(event) => { event.preventDefault(); toast('Alterações aplicadas somente a esta tela de demonstração.') }}><TextField id="settings-name" label="Nome do perfil" value={name} onChange={(event) => setName(event.target.value)} required maxLength={60} /><TextField id="settings-email" label="E-mail" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="off" /><div className="access-label-control"><label htmlFor="settings-language">Idioma preferido</label><select id="settings-language" value={language} onChange={(event) => setLanguage(event.target.value)}><option value="pt">Português (Brasil)</option><option value="en">English</option></select><p className="demo-muted">Preferência visual do exemplo. Esta área do protótipo está em português.</p></div><Button type="submit">Salvar preferências de exemplo</Button></form></Panel>
    <Panel><h2>Descoberta</h2>
      <RadiusControl />
      <p className="demo-muted">A distância muda na hora e vale até recarregar a prévia.</p>
      <ButtonLink to="/app/radar" variant="secondary">Abrir radar</ButtonLink>
    </Panel>
    <Panel><h2>Seu momento, suas escolhas</h2><Toggle label="Pausar meu perfil" description="Exemplo de como ocultar o perfil enquanto você faz uma pausa." checked={paused} onChange={setPaused} /><div className="demo-row"><ButtonLink to="/app/perfil/editar" variant="secondary" size="sm">Editar atributos do perfil</ButtonLink><ButtonLink to="/app/planos" variant="ghost" size="sm">Gerenciar meu plano</ButtonLink></div></Panel><PrototypeNote />
  </SettingsFrame>
}

export function PrivacySettingsPage() {
  const { toast, invisible, setInvisible } = useDemo()
  const [online, setOnline] = useState(true)
  const [visits, setVisits] = useState(true)
  const [messages, setMessages] = useState('matches')
  const [blocks, setBlocks] = useState(['Perfil de exemplo #B7C12', 'Perfil de exemplo #Z9T44'])
  return <SettingsFrame title="Privacidade" description="Escolha o que compartilhar e preserve o seu espaço."><Panel><h2>Visibilidade do perfil</h2><Toggle label="Modo invisível no radar" description="Esconde sua bolha no exemplo do radar de proximidade." checked={invisible} onChange={setInvisible} /><Toggle label="Mostrar quando estou online" description="Controla a indicação de atividade no exemplo do perfil e do chat." checked={online} onChange={setOnline} /><Toggle label="Permitir que vejam minhas visitas" description="Exemplo de controle para a lista de visitas ao perfil." checked={visits} onChange={setVisits} /><div className="demo-alert"><ShieldCheck aria-hidden="true" /><span>O produto prevê apenas distâncias aproximadas. Sua localização exata não aparece nas telas.</span></div><div className="access-label-control"><label htmlFor="message-permission">Quem pode iniciar uma conversa?</label><select id="message-permission" value={messages} onChange={(event) => setMessages(event.target.value)}><option value="matches">Apenas meus matches</option><option value="friends">Matches e amigos reais</option><option value="all">Todos os perfis verificados</option></select></div><Button onClick={() => toast('Privacidade ajustada no exemplo local.')}>Salvar preferências</Button></Panel><Panel><h2>Perfis bloqueados</h2>{blocks.length ? <ul className="access-settings-list">{blocks.map((profile) => <li key={profile}><span>{profile}</span><Button variant="ghost" size="sm" onClick={() => { setBlocks(blocks.filter((value) => value !== profile)); toast('Bloqueio removido apenas neste exemplo.') }}>Desbloquear</Button></li>)}</ul> : <EmptyState title="Nenhum perfil bloqueado" description="O estado vazio aparece quando a lista é limpa na demonstração." />}</Panel><PrototypeNote>Esses controles não alteram a privacidade de contas reais.</PrototypeNote></SettingsFrame>
}

export function SecuritySettingsPage() {
  const { toast } = useDemo()
  const [twoFactor, setTwoFactor] = useState(false)
  const [modal, setModal] = useState<'password' | 'two-factor' | null>(null)
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [sessions, setSessions] = useState([{ id: 'current', name: 'Chrome · computador', location: 'Juiz de Fora, MG', current: true }, { id: 'phone', name: 'Safari · iPhone', location: 'Juiz de Fora, MG · há 2 horas', current: false }])
  return <SettingsFrame title="Segurança" description="Camadas de cuidado para proteger suas conexões."><Panel><div className="access-settings-heading"><LockKeyhole aria-hidden="true" /><div><h2>Senha e autenticação</h2><p className="demo-muted">Controles visuais de segurança da conta.</p></div></div><div className="access-setting-action"><div><strong>Senha de acesso</strong><p className="demo-muted">Uma senha longa ajuda a proteger o seu espaço.</p></div><Button size="sm" variant="secondary" onClick={() => { setPassword(''); setError(''); setModal('password') }}>Alterar senha</Button></div><Toggle label="Autenticação em duas etapas" description="Exemplo de confirmação por código além da senha." checked={twoFactor} onChange={(checked) => { if (!checked) { setTwoFactor(false); toast('Segundo fator desativado somente no exemplo.'); return } setCode(''); setError(''); setModal('two-factor') }} /></Panel>
    <Panel><h2>Dispositivos e sessões</h2><p className="demo-muted">Sessões fictícias para demonstrar a gestão de acesso.</p><ul className="access-settings-list">{sessions.map((session) => <li key={session.id}><span className="access-device-icon">{session.current ? <Laptop aria-hidden="true" /> : <Smartphone aria-hidden="true" />}</span><div><strong>{session.name}</strong><p className="demo-muted">{session.location}</p></div>{session.current ? <Badge tone="success">Sessão atual</Badge> : <Button variant="ghost" size="sm" onClick={() => { setSessions(sessions.filter((item) => item.id !== session.id)); toast('Sessão removida apenas do exemplo.') }}>Encerrar</Button>}</li>)}</ul><Button variant="secondary" size="sm" onClick={() => { setSessions(sessions.filter((session) => session.current)); toast('Outras sessões de exemplo foram encerradas.') }}>Encerrar outras sessões</Button></Panel><PrototypeNote>Nenhuma credencial, sessão ou configuração real de 2FA é alterada.</PrototypeNote>
    {modal === 'password' && <Modal title="Alterar senha — exemplo" onClose={() => { setPassword(''); setModal(null) }}><form className="demo-form" onSubmit={(event) => { event.preventDefault(); if (password.length < 12) { setError('Use pelo menos 12 caracteres.'); return } setPassword(''); setModal(null); toast('Estado de sucesso demonstrado. Nenhuma senha foi modificada.') }}><SecretField id="settings-new-password" label="Nova senha de exemplo" value={password} onChange={setPassword} hint="Use um valor fictício; ele será descartado." />{error && <p className="demo-alert access-error" role="alert">{error}</p>}<Button type="submit">Confirmar exemplo</Button></form></Modal>}
    {modal === 'two-factor' && <Modal title="Configurar duas etapas — exemplo" onClose={() => { setCode(''); setModal(null) }}><form className="demo-form" onSubmit={(event) => { event.preventDefault(); if (code !== '123456') { setError('Use o código fictício 123456.'); return } setTwoFactor(true); setCode(''); setModal(null); toast('Segundo fator ativado apenas no exemplo visual.') }}><p className="demo-muted">Digite 123456 para visualizar a conclusão da configuração. Nenhum e-mail será enviado.</p><TextField id="settings-two-factor-code" label="Código de exemplo" inputMode="numeric" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} maxLength={6} required />{error && <p className="demo-alert access-error" role="alert">{error}</p>}<Button type="submit">Confirmar exemplo</Button></form></Modal>}
  </SettingsFrame>
}

export function NotificationSettingsPage() {
  const { toast } = useDemo()
  const [preferences, setPreferences] = useState({ matches: true, messages: true, likes: false, events: true, email: true, push: false })
  const choices: { id: keyof typeof preferences; title: string; description: string }[] = [{ id: 'matches', title: 'Novos matches e cutucadas', description: 'Quando uma afinidade virar uma nova possibilidade.' }, { id: 'messages', title: 'Mensagens', description: 'Avisos de novas conversas e respostas.' }, { id: 'likes', title: 'Curtidas e visitas ao perfil', description: 'Saiba quando seu perfil chamar a atenção.' }, { id: 'events', title: 'Eventos e lembretes', description: 'Atualizações dos eventos que você acompanha.' }, { id: 'email', title: 'Receber por e-mail', description: 'Preferência demonstrativa de mensagens por e-mail.' }, { id: 'push', title: 'Notificações no navegador', description: 'Este exemplo não abre pedidos de permissão do navegador.' }]
  return <SettingsFrame title="Notificações" description="Você escolhe o que merece a sua atenção."><Panel><h2>O que você quer acompanhar?</h2>{choices.map((choice) => <Toggle key={choice.id} label={choice.title} description={choice.description} checked={preferences[choice.id]} onChange={(checked) => setPreferences({ ...preferences, [choice.id]: checked })} />)}<Button onClick={() => toast('Preferências aplicadas apenas na demonstração.')}>Salvar preferências</Button></Panel><PrototypeNote>Não há solicitação de permissão, inscrição em push ou envio de e-mails reais.</PrototypeNote></SettingsFrame>
}

export function DataSettingsPage() {
  const { toast } = useDemo()
  const [modal, setModal] = useState<'export' | 'delete' | null>(null)
  const [requested, setRequested] = useState(false)
  const [deletion, setDeletion] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  return <SettingsFrame title="Meus dados" description="Transparência e controle sobre as informações da sua conta."><Panel><div className="access-settings-heading"><Download aria-hidden="true" /><div><h2>Uma cópia das suas informações</h2><p className="demo-muted">Visualize como será a solicitação de exportação de dados.</p></div></div><div className="access-data-summary"><span>Perfil e preferências</span><span>Conteúdo publicado</span><span>Conexões e atividade</span></div>{requested && <div className="demo-alert" role="status"><Badge tone="success">Exemplo de solicitação recebida</Badge><p>Na versão integrada, você poderá acompanhar o preparo da sua cópia.</p></div>}<Button variant="secondary" onClick={() => setModal('export')}>Solicitar cópia de exemplo</Button></Panel>
    <Panel><h2>Consentimentos</h2><p className="demo-muted">O produto terá um histórico dos termos e consentimentos aplicáveis à sua conta.</p><ul className="access-settings-list"><li><span>Termos de Uso</span><Badge tone="neutral">Estrutura demonstrativa</Badge></li><li><span>Política de Privacidade</span><Badge tone="neutral">Estrutura demonstrativa</Badge></li></ul><ButtonLink to="/app/ajuda?tema=privacidade" variant="ghost" size="sm">Conversar com o suporte</ButtonLink></Panel>
    <Panel className="access-danger-panel"><div className="access-settings-heading"><Trash2 aria-hidden="true" /><div><h2>Excluir conta</h2><p className="demo-muted">Um fluxo claro, com confirmação e espaço para rever a decisão.</p></div></div>{deletion ? <div className="demo-stack"><Badge tone="warning">Exemplo de exclusão solicitada</Badge><p>Nenhum dado foi apagado. Você está vendo o estado de uma solicitação de exclusão.</p><Button variant="secondary" onClick={() => { setDeletion(false); toast('Solicitação fictícia cancelada.') }}>Cancelar solicitação de exemplo</Button></div> : <Button variant="secondary" onClick={() => { setConfirmation(''); setModal('delete') }}>Ver confirmação de exclusão</Button>}</Panel><PrototypeNote>Esta área não exporta, baixa ou apaga dados de contas reais.</PrototypeNote>
    {modal === 'export' && <Modal title="Solicitar meus dados — exemplo" onClose={() => setModal(null)} footer={<><Button variant="ghost" onClick={() => setModal(null)}>Cancelar</Button><Button onClick={() => { setRequested(true); setModal(null); toast('Exemplo de solicitação de dados concluído.') }}>Simular solicitação</Button></>}><p>Na versão final, a solicitação reunirá suas informações em um arquivo seguro. Nesta prévia não será criado nem enviado nenhum arquivo.</p></Modal>}
    {modal === 'delete' && <Modal title="Confirmar exclusão — exemplo" onClose={() => setModal(null)}><div className="demo-stack"><p>O fluxo real informará o prazo e os efeitos da exclusão antes de pedir sua confirmação.</p><p className="demo-muted">Para ver o próximo estado visual, digite EXCLUIR. Nenhuma conta será apagada.</p><TextField id="delete-example-confirmation" label="Confirmação do exemplo" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="off" /><Button disabled={confirmation !== 'EXCLUIR'} onClick={() => { setDeletion(true); setConfirmation(''); setModal(null) }}>Confirmar apenas a simulação</Button></div></Modal>}
  </SettingsFrame>
}

export function InstallPage() {
  const [platform, setPlatform] = useState('android')
  const [done, setDone] = useState(false)
  const instructions: Record<string, string[]> = { android: ['Abra o TwoOrMore no Chrome.', 'Toque no menu do navegador.', 'Procure “Adicionar à tela inicial” ou “Instalar aplicativo”.'], iphone: ['Abra o TwoOrMore no Safari.', 'Toque em Compartilhar.', 'Escolha “Adicionar à Tela de Início”.'], desktop: ['Abra o site no navegador compatível.', 'Procure o ícone de instalação na barra de endereço.', 'Confirme a instalação quando ela estiver disponível.'] }
  return <div className="access-support-page demo-stack"><PageHeading eyebrow="Seu espaço, sempre por perto" title="TwoOrMore na sua tela inicial" description="Prévia das orientações para usar o aplicativo pelo navegador." /><Panel><div className="access-install-hero"><div className="access-phone-mock" aria-hidden="true"><div className="access-phone-screen"><Heart /><span>TwoOrMore</span></div></div><div className="demo-stack"><Badge tone="brand">App Web · PWA</Badge><h2>Mais perto das suas conexões.</h2><p className="demo-muted">Escolha seu dispositivo para visualizar as instruções de instalação.</p><Tabs items={[{ id: 'android', label: 'Android' }, { id: 'iphone', label: 'iPhone' }, { id: 'desktop', label: 'Computador' }]} value={platform} onChange={(value) => { setPlatform(value); setDone(false) }} ariaLabel="Dispositivo" /><ol className="access-instruction-list">{instructions[platform]?.map((instruction) => <li key={instruction}>{instruction}</li>)}</ol><Button onClick={() => setDone(true)}>{done ? 'Instruções conferidas' : 'Entendi as instruções'}</Button>{done && <p className="demo-alert" role="status">Esta tela é informativa. Nenhuma instalação foi realizada.</p>}</div></div></Panel><PrototypeNote>A instalação real depende da configuração PWA e do suporte do navegador. Este protótipo não dispara prompts nem promete instalação disponível.</PrototypeNote></div>
}

const faqGroups = [
  { id: 'conta', label: 'Minha conta', items: [{ question: 'Como edito o meu perfil?', answer: 'Na demonstração, abra Editar perfil para experimentar nome, apresentação e atributos. As alterações ficam apenas na interface.' }, { question: 'O que significam os selos?', answer: 'Os exemplos mostram selos de verificação, tempo no aplicativo e amigo real. Eles não representam uma certificação real de pessoas neste protótipo.' }] },
  { id: 'privacidade', label: 'Privacidade', items: [{ question: 'Minha localização exata aparece?', answer: 'O planejamento prevê cidade e distância aproximada, nunca o ponto exato. O radar desta demonstração usa locais fictícios, sem acessar o GPS.' }, { question: 'Como funciona o álbum privado?', answer: 'As telas demonstram um pedido de acesso e a decisão do dono do álbum. Fotos e permissões são exemplos visuais.' }] },
  { id: 'planos', label: 'Planos e acesso', items: [{ question: 'Como funciona o tempo gratuito?', answer: 'O planejamento prevê cinco minutos a cada 24 horas. A interface demonstra o contador e o paywall, sem aplicar cobrança ou limites reais.' }, { question: 'O histórico fica apagado no plano gratuito?', answer: 'O plano prevê histórico oculto após o fim da assinatura, que volta a ficar disponível ao renovar. As telas mostram esses estados com dados fictícios.' }] },
]

export function HelpPage() {
  const { toast } = useDemo()
  const [params] = useSearchParams()
  const [topic, setTopic] = useState(params.get('tema') === 'privacidade' ? 'privacidade' : 'conta')
  const [question, setQuestion] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  return <div className="access-support-page demo-stack"><PageHeading eyebrow="Conte com a gente" title="Como podemos ajudar?" description="Encontre uma orientação ou veja o exemplo de contato com o suporte." /><div className="access-help-grid"><Panel><div className="access-settings-heading"><CircleHelp aria-hidden="true" /><div><h2>Perguntas frequentes</h2><p className="demo-muted">Informações do protótipo e da experiência planejada.</p></div></div><Tabs items={faqGroups.map(({ id, label }) => ({ id, label }))} value={topic} onChange={(value) => { setTopic(value); setQuestion(null) }} ariaLabel="Assunto das perguntas" /><div className="access-faq">{faqGroups.find((group) => group.id === topic)?.items.map((item) => <div className="access-faq-item" key={item.question}><button type="button" aria-expanded={question === item.question} onClick={() => setQuestion(question === item.question ? null : item.question)}>{item.question}<span aria-hidden="true">{question === item.question ? '−' : '+'}</span></button>{question === item.question && <p>{item.answer}</p>}</div>)}</div></Panel><Panel className="access-contact-card"><MessageCircle aria-hidden="true" /><h2>Uma conversa resolve.</h2><p className="demo-muted">Veja o fluxo de envio de uma solicitação de suporte.</p><Button onClick={() => { setSent(false); setContactOpen(true) }}>Abrir exemplo de contato</Button><ButtonLink to="/app/configuracoes/dados" variant="ghost" size="sm">Privacidade e meus dados</ButtonLink><ButtonLink to="/app/instalar" variant="ghost" size="sm">Adicionar à tela inicial</ButtonLink></Panel></div>
    {contactOpen && <Modal title={sent ? 'Exemplo de solicitação recebida' : 'Fale com o suporte — exemplo'} onClose={() => { setMessage(''); setContactOpen(false) }}>
      {sent ? <EmptyState title="Estamos por aqui." description="A confirmação foi exibida apenas no protótipo. Nenhuma mensagem foi enviada ao suporte." action={<Button onClick={() => setContactOpen(false)}>Entendi</Button>} /> : <form className="demo-form" onSubmit={(event) => { event.preventDefault(); setMessage(''); setSent(true); toast('Estado de sucesso do contato demonstrado.') }}><div className="access-label-control"><label htmlFor="help-message">Como podemos ajudar?</label><textarea id="help-message" rows={5} value={message} onChange={(event) => setMessage(event.target.value)} required maxLength={2000} placeholder="Escreva uma mensagem fictícia para experimentar a tela." /></div><PrototypeNote>Não inclua dados pessoais. O texto é descartado e não é transmitido.</PrototypeNote><Button type="submit">Simular envio</Button></form>}
    </Modal>}
  </div>
}

export const demoAccessRoutes: { path: string; element: ReactNode }[] = [
  { path: '/demo/entrar', element: <DemoLoginPage /> },
  { path: '/demo/cadastro', element: <DemoRegisterPage /> },
  { path: '/demo/recuperar-senha', element: <RecoveryPage /> },
  { path: '/demo/redefinir-senha', element: <ResetPasswordPage /> },
  { path: '/demo/2fa', element: <TwoFactorPage /> },
  { path: '/demo/verificar-email', element: <EmailVerificationPage /> },
  { path: '/onboarding/perfil', element: <OnboardingProfilePage /> },
  { path: '/onboarding/consentimentos', element: <ConsentPage /> },
  { path: '/onboarding/verificacao', element: <VerificationPage /> },
  { path: '/onboarding/documento', element: <DocumentVerificationPage /> },
  { path: '/onboarding/analise', element: <VerificationReviewPage /> },
  { path: '/onboarding/concluido', element: <OnboardingCompletePage /> },
  { path: '/app/configuracoes', element: <SettingsAccountPage /> },
  { path: '/app/configuracoes/privacidade', element: <PrivacySettingsPage /> },
  { path: '/app/configuracoes/seguranca', element: <SecuritySettingsPage /> },
  { path: '/app/configuracoes/notificacoes', element: <NotificationSettingsPage /> },
  { path: '/app/configuracoes/dados', element: <DataSettingsPage /> },
  { path: '/app/instalar', element: <InstallPage /> },
  { path: '/app/ajuda', element: <HelpPage /> },
]

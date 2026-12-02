import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

const pt = {
  home: 'Voltar ao início', language: 'Idioma', adultOnly: 'Exclusivo para maiores de 18 anos',
  signIn: 'Entrar', createAccount: 'Criar conta', signingIn: 'Entrando…', creatingAccount: 'Criando sua conta…',
  signOut: 'Sair da conta', signingOut: 'Saindo…', showPassword: 'Mostrar senha', hidePassword: 'Ocultar senha',
  email: 'E-mail', password: 'Senha', username: 'Nome de usuário', confirmPassword: 'Confirme sua senha',
  emailPlaceholder: 'voce@exemplo.com', usernamePlaceholder: 'como_voce_quer_ser_chamado',
  passwordPlaceholder: 'Sua senha', newPasswordPlaceholder: 'Crie uma senha de pelo menos 12 caracteres',
  heroEyebrow: 'Seu espaço para novas conexões', heroFirst: 'Conexões reais.', heroSecond: 'Do seu jeito.',
  heroDescription: 'Um espaço para casais e pessoas que querem conhecer, conversar e criar suas próprias conexões. Com liberdade para ser você.',
  heroFootnote: 'Comece com uma conta. Encontre seu próprio ritmo.',
  connectionTitle: 'Tudo começa com\numa boa conversa.', connectionDescription: 'Novas afinidades. Outras possibilidades.',
  affinity: 'Afinidade', diversity: 'Pluralidade', conversations: 'Boas conversas',
  valueRespect: 'Respeito em primeiro lugar', valueRespectText: 'Seu espaço, seus limites, suas escolhas.',
  valueDiversity: 'Diferentes jeitos de se conectar', valueDiversityText: 'Uma comunidade pensada para a pluralidade.',
  valuePace: 'No seu ritmo', valuePaceText: 'Sem pressa. Cada conexão tem seu tempo.',
  footer: 'Conexões com liberdade. Sempre com respeito.',
  loginEyebrow: 'Bem-vindo de volta', loginTitle: 'Que bom ter você aqui.', loginDescription: 'Entre na sua conta para continuar.',
  loginStory: 'O próximo encontro começa com um olá.', loginStoryText: 'Reencontre seu espaço e descubra novas possibilidades de conexão.',
  noAccount: 'Ainda não tem uma conta?', hasAccount: 'Já tem uma conta?',
  registerEyebrow: 'Um novo começo', registerTitle: 'Seu espaço começa aqui.', registerDescription: 'Crie sua conta e dê o primeiro passo.',
  registerStory: 'Seja você.\nO resto é conexão.', registerStoryText: 'Casais, solteiros e simpatizantes. Diferentes histórias, um espaço para se encontrar.',
  usernameHint: 'De 3 a 30 letras, números ou sublinhado (_).', passwordHint: 'De 12 a 128 caracteres. Espaços e maiúsculas são preservados.',
  ageNote: 'Este espaço é exclusivo para maiores de 18 anos. Criar uma conta não substitui a verificação de idade.',
  emailInvalid: 'Informe um e-mail válido.', passwordRequired: 'Informe sua senha.', usernameInvalid: 'Use de 3 a 30 letras, números ou sublinhado.',
  passwordInvalid: 'A senha deve ter entre 12 e 128 caracteres.', passwordMismatch: 'As senhas precisam ser iguais.',
  networkError: 'Não foi possível conectar ao servidor. Tente novamente em instantes.',
  loginInvalid: 'E-mail ou senha inválidos.', registerConflict: 'Esse e-mail ou nome de usuário já está em uso.',
  tooManyAttempts: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
  twoFactorUnavailable: 'Esta conta precisa de autenticação em duas etapas. Esse acesso ainda não está disponível.',
  genericError: 'Não foi possível concluir. Tente novamente.', invalidData: 'Confira os dados e tente novamente.',
  accountCreated: 'Conta criada! Entre com seu e-mail e senha.',
  loading: 'Carregando sua conta…', retry: 'Tentar novamente', accountUnavailable: 'Não foi possível carregar sua conta.',
  accountEyebrow: 'Seu espaço', hello: 'Olá,', accountTitle: 'O primeiro passo está dado.',
  accountDescription: 'Sua conta está criada. Este é o seu ponto de partida para as próximas conexões.',
  accountDetails: 'Dados da conta', plan: 'Plano', free: 'Gratuito', premium: 'Premium', memberSince: 'Conta criada em',
  verificationTitle: 'Cada passo, mais confiança.', verificationDescription: 'Acompanhe o estado da sua conta abaixo. As etapas de verificação de e-mail e idade ainda não estão disponíveis por aqui.',
  emailVerification: 'Verificação de e-mail', ageVerification: 'Verificação de idade', pending: 'Pendente', verified: 'Verificado',
} as const

const en: Record<keyof typeof pt, string> = {
  home: 'Back to home', language: 'Language', adultOnly: 'Exclusively for adults aged 18 and over',
  signIn: 'Sign in', createAccount: 'Create account', signingIn: 'Signing in…', creatingAccount: 'Creating your account…',
  signOut: 'Sign out', signingOut: 'Signing out…', showPassword: 'Show password', hidePassword: 'Hide password',
  email: 'Email', password: 'Password', username: 'Username', confirmPassword: 'Confirm your password',
  emailPlaceholder: 'you@example.com', usernamePlaceholder: 'your_username', passwordPlaceholder: 'Your password',
  newPasswordPlaceholder: 'Create a password with at least 12 characters',
  heroEyebrow: 'Your space for new connections', heroFirst: 'Real connections.', heroSecond: 'Your own way.',
  heroDescription: 'A space for couples and people who want to meet, talk and make their own connections. With the freedom to be yourself.',
  heroFootnote: 'Start with an account. Find your own pace.',
  connectionTitle: 'It all starts with\na good conversation.', connectionDescription: 'New affinities. Different possibilities.',
  affinity: 'Affinity', diversity: 'Diversity', conversations: 'Good conversations',
  valueRespect: 'Respect comes first', valueRespectText: 'Your space, your boundaries, your choices.',
  valueDiversity: 'Different ways to connect', valueDiversityText: 'A community designed for diversity.',
  valuePace: 'At your own pace', valuePaceText: 'No rush. Every connection takes its own time.',
  footer: 'Freedom to connect. Always with respect.',
  loginEyebrow: 'Welcome back', loginTitle: 'Good to see you here.', loginDescription: 'Sign in to your account to continue.',
  loginStory: 'Your next connection starts with hello.', loginStoryText: 'Find your space again and discover new possibilities for connection.',
  noAccount: 'New around here?', hasAccount: 'Already have an account?',
  registerEyebrow: 'A new beginning', registerTitle: 'Your space starts here.', registerDescription: 'Create your account and take the first step.',
  registerStory: 'Be yourself.\nLet connections follow.', registerStoryText: 'Couples, singles and like-minded people. Different stories, one space to meet.',
  usernameHint: '3–30 letters, numbers or underscores (_).', passwordHint: '12–128 characters. Spaces and letter case are preserved.',
  ageNote: 'This space is exclusively for adults aged 18 and over. Creating an account does not replace age verification.',
  emailInvalid: 'Enter a valid email address.', passwordRequired: 'Enter your password.', usernameInvalid: 'Use 3–30 letters, numbers or underscores.',
  passwordInvalid: 'Your password must contain 12–128 characters.', passwordMismatch: 'Your passwords need to match.',
  networkError: 'Could not connect to the server. Please try again shortly.',
  loginInvalid: 'Invalid email or password.', registerConflict: 'This email or username is already in use.',
  tooManyAttempts: 'Too many attempts. Wait a few minutes and try again.',
  twoFactorUnavailable: 'This account requires two-step authentication. That sign-in method is not available yet.',
  genericError: 'Could not complete your request. Please try again.', invalidData: 'Check your details and try again.',
  accountCreated: 'Account created! Sign in with your email and password.',
  loading: 'Loading your account…', retry: 'Try again', accountUnavailable: 'Could not load your account.',
  accountEyebrow: 'Your space', hello: 'Hello,', accountTitle: 'Your first step is complete.',
  accountDescription: 'Your account is ready. This is your starting point for new connections.',
  accountDetails: 'Account details', plan: 'Plan', free: 'Free', premium: 'Premium', memberSince: 'Account created on',
  verificationTitle: 'More trust, one step at a time.', verificationDescription: 'Check your account status below. Email and age verification steps are not available here yet.',
  emailVerification: 'Email verification', ageVerification: 'Age verification', pending: 'Pending', verified: 'Verified',
}

type Locale = 'pt' | 'en'
type MessageKey = keyof typeof pt
interface I18nValue { locale: Locale; setLocale: (locale: Locale) => void; t: (key: MessageKey) => string }
const I18nContext = createContext<I18nValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(() => {
    try { return localStorage.getItem('twoormore.locale') === 'en' ? 'en' : 'pt' } catch { return 'pt' }
  })
  useEffect(() => {
    document.documentElement.lang = locale === 'pt' ? 'pt-BR' : 'en'
    try { localStorage.setItem('twoormore.locale', locale) } catch { /* A preferência também funciona sem armazenamento. */ }
  }, [locale])
  const messages = locale === 'pt' ? pt : en
  return <I18nContext value={{ locale, setLocale, t: (key) => messages[key] }}>{children}</I18nContext>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) throw new Error('I18nProvider ausente')
  return context
}

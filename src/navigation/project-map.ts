import { screenCatalog, type ScreenEntry } from '../demo/catalog'
import { validationTasks } from '../validation/prototype-validation'

export type ImplementationStatus = 'backend' | 'frontend' | 'demo' | 'pending'

export const statusLabels: Record<ImplementationStatus, string> = {
  backend: 'Integrado à API',
  frontend: 'Frontend funcional',
  demo: 'Demonstração',
  pending: 'Integração pendente',
}

export interface MapScreen extends ScreenEntry {
  id: string
  status: ImplementationStatus
  access: string
}

const realAuthScreens: ScreenEntry[] = [
  { path: '/entrar', title: 'Login com autenticação real', group: 'Acesso', description: 'Senha, JWT e sessão conectados à API de autenticação.' },
  { path: '/criar-conta', title: 'Cadastro com autenticação real', group: 'Acesso', description: 'Criação de usuário pela API; após concluir, segue para o login.' },
  { path: '/conta', title: 'Minha conta autenticada', group: 'Acesso', description: 'Dados públicos da sessão real e encerramento de acesso.' },
]

function screenStatus(path: string): ImplementationStatus {
  if (realAuthScreens.some(screen => screen.path === path)) return 'backend'
  return path === '/' || path === '/design-system' || path === '/validacao-do-prototipo' ? 'frontend' : 'demo'
}

function screenAccess(path: string): string {
  if (path === '/conta') return 'Exige sessão real. Carregamento aguarda; indisponibilidade oferece nova tentativa. Ausência de sessão confirmada leva ao login.'
  if (path === '/entrar' || path === '/criar-conta') return 'Público. Uma sessão já autenticada redireciona para Minha conta. A API precisa estar configurada e disponível.'
  if (path.startsWith('/admin/')) return 'Prévia pública da administração; ainda não há proteção real de papel administrativo nestas telas.'
  if (path.startsWith('/app/') || path.startsWith('/onboarding/')) return 'Prévia pública com dados fictícios; não exige login real.'
  return 'Acesso público.'
}

// O catálogo continua sendo a fonte das telas; aqui ficam apenas metadados de navegação.
export const mapScreens: MapScreen[] = [
  ...screenCatalog.filter(screen => screen.path !== '/mapa-do-projeto'),
  ...realAuthScreens.filter(screen => !screenCatalog.some(entry => entry.path === screen.path)),
].map(screen => ({ ...screen, id: screen.path, status: screenStatus(screen.path), access: screenAccess(screen.path) }))

export function getScreen(path: string): MapScreen | undefined {
  return mapScreens.find(screen => screen.path === path)
}

export function normalizeSearch(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim()
}

export interface NavigationConnection {
  from: string
  to: string
  label: string
  kind: 'existing' | 'planned'
  condition?: string
}

const existing = (from: string, to: string, label: string, condition?: string): NavigationConnection => ({ from, to, label, kind: 'existing', ...(condition ? { condition } : {}) })

// Conexões verificadas nos links, menus e handlers das telas. Não é um log de cada clique.
export const navigationConnections: NavigationConnection[] = [
  existing('/', '/entrar', 'Entrar'),
  existing('/', '/design-system', 'Ver design system'),
  existing('/entrar', '/criar-conta', 'Criar uma conta'),
  existing('/criar-conta', '/entrar', 'Cadastro concluído', 'Somente após a API confirmar a criação do usuário.'),
  existing('/entrar', '/conta', 'Login concluído', 'Credenciais aceitas pela API; quem já tem sessão também é redirecionado.'),
  existing('/conta', '/entrar', 'Sessão ausente', 'Redireciona após confirmar ausência de usuário; carregamento e indisponibilidade mantêm a tela da conta.'),
  existing('/conta', '/', 'Sair da conta', 'Após encerrar a sessão na API.'),
  { from: '/conta', to: '/app/feed', label: 'Conectar conta real à rede social', kind: 'planned', condition: 'O protótipo social ainda usa DemoProvider; esta continuidade não está implementada.' },
  existing('/demo/entrar', '/app/feed', 'Entrar na demonstração', 'Senha de exemplo válida; não consulta a API.'),
  existing('/demo/entrar', '/demo/cadastro', 'Criar uma conta de exemplo'),
  existing('/demo/entrar', '/demo/recuperar-senha', 'Esqueci minha senha'),
  existing('/demo/entrar', '/demo/2fa', 'Ver autenticação em duas etapas'),
  existing('/demo/cadastro', '/demo/verificar-email', 'Criar conta e continuar', 'Senha com ao menos 12 caracteres e aceite visual dos termos.'),
  existing('/demo/verificar-email', '/onboarding/perfil', 'Confirmar código de exemplo'),
  existing('/demo/2fa', '/app/feed', 'Validar código de exemplo'),
  existing('/demo/recuperar-senha', '/demo/redefinir-senha', 'Abrir exemplo de redefinição', 'Depois da confirmação visual; nenhum e-mail é enviado.'),
  existing('/demo/recuperar-senha', '/demo/entrar', 'Voltar para o login'),
  existing('/demo/redefinir-senha', '/demo/entrar', 'Salvar nova senha de exemplo', 'As senhas precisam atender à validação visual e coincidir; não altera uma conta real.'),
  existing('/onboarding/perfil', '/onboarding/consentimentos', 'Continuar com os dados do perfil'),
  existing('/onboarding/consentimentos', '/onboarding/perfil', 'Voltar aos dados do perfil'),
  existing('/onboarding/consentimentos', '/onboarding/verificacao', 'Continuar para verificação', 'Confirmações obrigatórias da demonstração selecionadas.'),
  existing('/onboarding/consentimentos', '/termos', 'Ler o modelo de termos'),
  existing('/onboarding/consentimentos', '/privacidade', 'Ler o modelo de privacidade'),
  existing('/onboarding/verificacao', '/onboarding/verificacao?estado=falha', 'Visualizar falha da verificação'),
  existing('/onboarding/verificacao?estado=falha', '/onboarding/verificacao', 'Tentar novamente'),
  existing('/onboarding/verificacao?estado=falha', '/onboarding/documento', 'Ver alternativa com documento'),
  existing('/onboarding/verificacao', '/onboarding/concluido', 'Continuar após aprovação visual', 'É preciso concluir as etapas simuladas; casal mostra as duas pessoas.'),
  existing('/onboarding/verificacao', '/onboarding/analise', 'Ver estado em análise'),
  existing('/onboarding/documento', '/onboarding/analise', 'Enviar para análise simulada', 'Frente e verso fictícios selecionados; nenhum arquivo é enviado.'),
  existing('/onboarding/documento', '/onboarding/verificacao', 'Voltar à verificação facial'),
  existing('/onboarding/analise', '/onboarding/concluido', 'Continuar após aprovação de exemplo', 'Disponível no estado aprovado da própria tela.'),
  existing('/onboarding/analise', '/app/ajuda', 'Pedir ajuda'),
  existing('/onboarding/concluido', '/app/feed', 'Explorar aplicativo'),
  existing('/onboarding/concluido', '/app/perfil/editar', 'Completar perfil'),
  existing('/app/feed', '/app/publicar', 'Criar publicação'),
  existing('/app/publicar', '/app/feed', 'Publicar exemplo', 'Publicação guardada somente no estado em memória da demonstração.'),
  existing('/app/feed', '/app/perfis/marina', 'Abrir perfil da publicação', 'Exemplo de destino dinâmico; cada publicação aponta ao seu autor.'),
  ...[
    ['/app/radar', 'Radar'], ['/app/busca', 'Descobrir'], ['/app/cutucadas', 'Cutucadas'], ['/app/mensagens', 'Mensagens'],
    ['/app/eventos', 'Eventos'], ['/app/ranking', 'Top 24 horas'], ['/app/perfil', 'Meu perfil'],
    ['/app/assinatura', 'Minha assinatura'], ['/app/configuracoes', 'Configurações'],
  ].map(([path, label]) => existing('/app/feed', path!, `Menu: ${label}`)),
  existing('/app/feed', '/app/notificacoes', 'Abrir notificações no cabeçalho'),
  existing('/app/feed', '/validacao-do-prototipo', 'Menu de revisão: validar protótipo', 'Formulário local do observador; não exige sessão da API.'),
  ...validationTasks.map(task => existing('/validacao-do-prototipo', task.startPath, `${task.id}: ${task.title}`, 'A tarefa abre em outra guia para preservar os registros do observador.')),
  existing('/app/perfil', '/app/perfil/editar', 'Editar perfil'),
  existing('/app/perfil/editar', '/app/perfil', 'Salvar dados de exemplo'),
  existing('/app/perfil', '/app/perfil/midia', 'Gerenciar fotos e vídeos'),
  existing('/app/perfil/midia', '/app/perfil/album-privado', 'Gerenciar álbum privado'),
  existing('/app/perfil/album-privado', '/app/perfil/midia', 'Voltar para mídia'),
  existing('/app/perfis/marina', '/app/mensagens/marina', 'Enviar mensagem'),
  existing('/app/perfis/marina', '/app/relacoes', 'Ver relações'),
  existing('/app/mensagens', '/app/mensagens/marina', 'Abrir conversa', 'Exemplo de uma das conversas fictícias da lista.'),
  existing('/app/mensagens/marina', '/app/perfis/marina', 'Ver perfil da conversa'),
  existing('/app/mensagens/marina', '/app/mensagens/marina?estado=bloqueado', 'Visualizar histórico bloqueado', 'O controle local alterna o estado sem mudar a URL; o endereço com query reproduz esse estado ao abrir a tela.'),
  existing('/app/mensagens/marina?estado=bloqueado', '/app/mensagens/marina', 'Visualizar histórico liberado', 'O controle alterna somente o estado local; não renova assinatura real nem atualiza a URL.'),
  existing('/app/mensagens/marina?estado=bloqueado', '/app/planos', 'Conhecer Premium', 'CTA exibido no estado de histórico bloqueado.'),
  existing('/app/mensagens?estado=bloqueado', '/app/mensagens/marina', 'Abrir conversa pelo item da lista', 'O link atual não preserva ?estado=bloqueado. O estado pode permanecer em memória, mas a URL de destino não o representa e recarregar libera a prévia.'),
  { from: '/app/mensagens?estado=bloqueado', to: '/app/mensagens/marina?estado=bloqueado', label: 'Preservar histórico bloqueado no endereço da conversa', kind: 'planned', condition: 'Os itens da lista ainda removem a query; esta continuidade precisa ser ajustada no produto.' },
  existing('/app/radar', '/app/check-in', 'Explorar local e check-in'),
  existing('/app/check-in', '/app/radar', 'Voltar ao radar'),
  existing('/app/radar', '/app/perfis/marina', 'Abrir perfil próximo', 'Perfil de exemplo disponível conforme filtros; a localização é fictícia.'),
  existing('/app/busca', '/app/perfis/marina', 'Abrir resultado da busca', 'Perfil de exemplo disponível conforme os filtros.'),
  existing('/app/cutucadas', '/app/mensagens/marina', 'Conversar após reciprocidade', 'Quando há interesse mútuo entre os perfis fictícios.'),
  existing('/app/visitas', '/app/planos', 'Conhecer Premium'),
  existing('/app/ranking', '/app/perfis/marina', 'Ver perfil do ranking', 'Exemplo de destino por perfil.'),
  existing('/app/planos', '/app/checkout', 'Escolher Premium', 'A duração escolhida é passada por ?periodo=30 ou ?periodo=90.'),
  existing('/app/planos', '/app/acesso-limitado', 'Ver limite diário'),
  existing('/app/planos', '/app/conta-expirada', 'Ver assinatura expirada'),
  existing('/app/checkout', '/app/pagamentos/DEMO-1201', 'Abrir recibo de exemplo', 'Disponível após simular pagamento aprovado.'),
  existing('/app/checkout', '/app/feed', 'Explorar após aprovação simulada'),
  existing('/app/assinatura', '/app/pagamentos', 'Consultar histórico de pagamentos'),
  existing('/app/assinatura', '/app/checkout', 'Renovar assinatura de exemplo'),
  existing('/app/assinatura', '/app/conta-expirada', 'Ver estado expirado'),
  existing('/app/pagamentos', '/app/pagamentos/DEMO-1201', 'Abrir recibo'),
  existing('/app/pagamentos/DEMO-1201', '/app/pagamentos', 'Voltar ao histórico'),
  existing('/app/acesso-limitado', '/app/planos', 'Conhecer planos'),
  existing('/app/conta-expirada', '/app/planos', 'Renovar o acesso'),
  existing('/app/conta-expirada', '/app/mensagens?estado=bloqueado', 'Visualizar histórico bloqueado', 'A query abre o estado demonstrativo bloqueado; não aplica uma restrição real.'),
  existing('/app/eventos', '/app/eventos/conexoes', 'Abrir evento da agenda'),
  existing('/app/eventos/conexoes', '/app/profissional', 'Conhecer organizador'),
  existing('/app/eventos/conexoes', '/app/mensagens', 'Abrir conversas'),
  existing('/app/eventos', '/app/profissional', 'Ver perfil profissional'),
  existing('/app/profissional', '/app/eventos/novo', 'Criar evento'),
  existing('/app/profissional', '/app/eventos/conexoes/editar', 'Editar evento de exemplo'),
  existing('/app/eventos/novo', '/app/profissional', 'Salvar evento de exemplo'),
  existing('/app/eventos/conexoes/editar', '/app/profissional', 'Salvar alterações do evento'),
  ...[
    ['/app/configuracoes/privacidade', 'Privacidade'], ['/app/configuracoes/seguranca', 'Segurança'],
    ['/app/configuracoes/notificacoes', 'Notificações'], ['/app/configuracoes/dados', 'Meus dados'], ['/app/ajuda', 'Ajuda'],
  ].map(([path, label]) => existing('/app/configuracoes', path!, `Configurações: ${label}`)),
  existing('/app/notificacoes', '/app/configuracoes/notificacoes', 'Preferências de notificações'),
  existing('/app/configuracoes/dados', '/app/ajuda?tema=privacidade', 'Ajuda com privacidade'),
  existing('/app/ajuda', '/app/instalar', 'Adicionar à tela inicial'),
  ...[
    ['/admin/usuarios', 'Usuários'], ['/admin/verificacoes', 'Verificações'], ['/admin/denuncias', 'Denúncias'],
    ['/admin/eventos', 'Eventos'], ['/admin/assinaturas', 'Assinaturas'], ['/admin/metricas', 'Métricas'], ['/admin/configuracoes', 'Configurações'],
  ].map(([path, label]) => existing('/admin/dashboard', path!, `Menu administrativo: ${label}`, 'Navegação de prévia pública; não representa autorização real.')),
  existing('/admin/usuarios', '/admin/usuarios/marina', 'Abrir detalhes do usuário'),
  existing('/admin/usuarios/marina', '/admin/usuarios', 'Voltar aos usuários'),
  existing('/admin/usuarios/marina', '/app/perfis/marina', 'Ver perfil demonstrativo'),
  { from: '/onboarding/analise', to: '/admin/verificacoes', label: 'Encaminhar solicitação real à equipe', kind: 'planned', condition: 'As filas atuais usam dados independentes; envio e revisão compartilhados ainda precisam de backend.' },
]

export interface FlowStep {
  id: string
  title: string
  description: string
  screen?: string
  status: ImplementationStatus
  next?: string
  branches?: { label: string; to: string; kind: 'existing' | 'planned' }[]
}

export interface UserFlow {
  id: string
  title: string
  area: string
  description: string
  entryCondition: string
  steps: FlowStep[]
}

export const userFlows: UserFlow[] = [
  {
    id: 'autenticacao-real', title: 'Criar conta, entrar e encerrar sessão', area: 'Acesso',
    description: 'Jornada conectada à API de senha + JWT. Ela termina na conta real; a rede social continua demonstrativa.',
    entryCondition: 'API e proxy de autenticação configurados. Cadastro e login são públicos; /conta exige sessão.',
    steps: [
      { id: 'cadastro', title: 'Preencher cadastro real', description: 'Informar nome de usuário, e-mail e senha. Campos inválidos mantêm o formulário aberto.', screen: '/criar-conta', status: 'backend', next: 'login', branches: [{ label: 'Conta duplicada, dados inválidos ou falha de conexão', to: 'erro', kind: 'existing' }] },
      { id: 'erro', title: 'Corrigir dados ou tentar novamente', description: 'O erro aparece na própria tela. O usuário pode corrigir os campos e reenviar; não há criação confirmada antes da resposta da API.', screen: '/criar-conta', status: 'backend', next: 'cadastro' },
      { id: 'login', title: 'Entrar com senha', description: 'Depois do cadastro, o login recebe o e-mail preenchido. Credenciais recusadas mantêm o usuário nesta etapa.', screen: '/entrar', status: 'backend', next: 'conta', branches: [{ label: 'Credenciais recusadas ou API indisponível', to: 'login-erro', kind: 'existing' }] },
      { id: 'login-erro', title: 'Revisar acesso', description: 'Mensagem de erro no formulário permite nova tentativa. O fluxo real ainda não possui recuperação de senha por e-mail.', screen: '/entrar', status: 'backend', next: 'login' },
      { id: 'conta', title: 'Consultar conta autenticada', description: 'A tela aguarda a verificação da sessão. Com usuário autenticado, mostra os dados; após confirmar ausência de sessão, segue ao login.', screen: '/conta', status: 'backend', next: 'sair', branches: [{ label: 'Sessão confirmada como ausente ou encerrada', to: 'login', kind: 'existing' }, { label: 'API indisponível durante a verificação', to: 'conta-indisponivel', kind: 'existing' }, { label: 'Evolução: entrar na rede social com esta conta', to: 'social-real', kind: 'planned' }] },
      { id: 'conta-indisponivel', title: 'Repetir verificação da conta', description: 'A indisponibilidade apresenta aviso e botão de tentar novamente na própria conta; não redireciona ao login. Repetir consulta novamente a sessão.', screen: '/conta', status: 'backend', next: 'conta' },
      { id: 'sair', title: 'Sair da conta', description: 'O logout revoga a sessão e retorna à apresentação pública.', screen: '/', status: 'frontend' },
      { id: 'social-real', title: 'Conectar o produto à conta real', description: 'Feed, perfil e demais recursos precisam receber identidade e dados reais. Esta ligação ainda está pendente.', status: 'pending' },
    ],
  },
  {
    id: 'onboarding', title: 'Cadastro e preparação do perfil', area: 'Onboarding',
    description: 'Percurso visual completo de cadastro, consentimentos e idade, incluindo falha e análise manual.',
    entryCondition: 'Demonstração pública. Os dados preenchidos não criam conta, comprovam idade ou enviam documentos.',
    steps: [
      { id: 'cadastro', title: 'Criar cadastro de exemplo', description: 'A senha precisa ter ao menos 12 caracteres e o aceite visual deve estar marcado. Erros mantêm a tela atual.', screen: '/demo/cadastro', status: 'demo', next: 'email' },
      { id: 'email', title: 'Confirmar código de exemplo', description: 'Experimentar validação e reenvio visuais. Não há mensagem enviada nem endereço verificado.', screen: '/demo/verificar-email', status: 'demo', next: 'perfil', branches: [{ label: 'Integração futura do código e envio', to: 'integracao', kind: 'planned' }] },
      { id: 'perfil', title: 'Escolher tipo e dados do perfil', description: 'Casal, Mulher, Homem, Trans ou LGBT+; nome e cidade são dados locais da prévia.', screen: '/onboarding/perfil', status: 'demo', next: 'consentimentos' },
      { id: 'consentimentos', title: 'Ler documentos e confirmar escolhas', description: 'Os consentimentos obrigatórios liberam a continuidade. Voltar retorna à seleção inicial do perfil.', screen: '/onboarding/consentimentos', status: 'demo', next: 'idade', branches: [{ label: 'Voltar aos dados do perfil', to: 'perfil', kind: 'existing' }] },
      { id: 'idade', title: 'Simular verificação de idade', description: 'Percorrer as instruções faciais. O perfil casal apresenta as duas pessoas; aprovação é apenas um estado visual.', screen: '/onboarding/verificacao', status: 'demo', next: 'pronto', branches: [{ label: 'Visualizar tentativa não concluída', to: 'falha', kind: 'existing' }, { label: 'Visualizar análise pendente', to: 'analise', kind: 'existing' }] },
      { id: 'falha', title: 'Tentar novamente ou escolher documento', description: 'A falha oferece nova tentativa e alternativa documental.', screen: '/onboarding/verificacao?estado=falha', status: 'demo', next: 'documento', branches: [{ label: 'Tentar verificação facial novamente', to: 'idade', kind: 'existing' }] },
      { id: 'documento', title: 'Selecionar documentos fictícios', description: 'Frente e verso de exemplo liberam o envio simulado; não há captura ou upload real.', screen: '/onboarding/documento', status: 'demo', next: 'analise', branches: [{ label: 'Voltar à verificação facial', to: 'idade', kind: 'existing' }] },
      { id: 'analise', title: 'Acompanhar análise visual', description: 'Alternar a prévia para aprovado libera a conclusão. O resultado não vem da fila administrativa.', screen: '/onboarding/analise', status: 'demo', next: 'pronto', branches: [{ label: 'Implementar revisão compartilhada', to: 'integracao', kind: 'planned' }] },
      { id: 'pronto', title: 'Explorar o perfil pronto', description: 'Abrir o feed ou completar o perfil no aplicativo demonstrativo.', screen: '/onboarding/concluido', status: 'demo', next: 'feed' },
      { id: 'feed', title: 'Entrar no aplicativo demonstrativo', description: 'A comunidade exibida usa perfis fictícios e funciona sem autenticação real.', screen: '/app/feed', status: 'demo' },
      { id: 'integracao', title: 'Integrar identidade e verificação', description: 'E-mail, idade, consentimentos persistidos e revisão por equipe ainda precisam de serviços e regras reais.', status: 'pending' },
    ],
  },
  {
    id: 'recuperacao', title: 'Recuperar senha e validar um segundo fator', area: 'Acesso',
    description: 'Telas de recuperação e 2FA prontas para revisão do comportamento visual.',
    entryCondition: 'Fluxos demonstrativos independentes da senha e da sessão reais.',
    steps: [
      { id: 'login', title: 'Abrir login demonstrativo', description: 'As ações Esqueci minha senha e Ver autenticação em duas etapas permitem revisar os dois caminhos.', screen: '/demo/entrar', status: 'demo', next: 'solicitar', branches: [{ label: 'Revisar segundo fator', to: '2fa', kind: 'existing' }] },
      { id: 'solicitar', title: 'Solicitar instruções de exemplo', description: 'Informar e-mail exibe uma confirmação neutra. Reenviar é uma interação local; nenhuma mensagem é enviada.', screen: '/demo/recuperar-senha', status: 'demo', next: 'nova-senha', branches: [{ label: 'Voltar ao login', to: 'login', kind: 'existing' }, { label: 'Implementar envio e token de uso único', to: 'integrar', kind: 'planned' }] },
      { id: 'nova-senha', title: 'Definir nova senha de exemplo', description: 'Senha e confirmação precisam coincidir e atender à validação. O sucesso volta ao login sem alterar uma conta real.', screen: '/demo/redefinir-senha', status: 'demo', next: 'login' },
      { id: '2fa', title: 'Validar código demonstrativo', description: 'Erros e reenvio são visuais. A confirmação abre o feed demonstrativo, sem validar um segundo fator real.', screen: '/demo/2fa', status: 'demo', next: 'feed', branches: [{ label: 'Implementar emissão, expiração e validação', to: 'integrar', kind: 'planned' }] },
      { id: 'feed', title: 'Abrir feed de exemplo', description: 'Continuidade da navegação demonstrativa após o código.', screen: '/app/feed', status: 'demo' },
      { id: 'integrar', title: 'Integrar recuperação e 2FA', description: 'Criar envio de e-mail, tokens temporários, limites e atualização segura de senha; integrar o segundo fator ao login real.', status: 'pending' },
    ],
  },
  {
    id: 'publicacao', title: 'Publicar e interagir no feed', area: 'Social',
    description: 'Compor publicação, voltar ao feed e explorar seus autores.',
    entryCondition: 'Demonstração pública; publicações e interações permanecem somente na memória da sessão da página.',
    steps: [
      { id: 'feed', title: 'Explorar publicações', description: 'Curtir, salvar e comentar são interações locais. A ação de compor abre a tela de publicação.', screen: '/app/feed', status: 'demo', next: 'compor', branches: [{ label: 'Conhecer o autor de exemplo', to: 'perfil', kind: 'existing' }] },
      { id: 'compor', title: 'Preparar conteúdo de exemplo', description: 'Escrever texto e revisar a mídia ilustrativa. Os controles validam o conteúdo antes de publicar.', screen: '/app/publicar', status: 'demo', next: 'resultado' },
      { id: 'resultado', title: 'Ver publicação no feed', description: 'O envio retorna ao feed com o novo conteúdo em memória; recarregar a aplicação restaura os exemplos iniciais.', screen: '/app/feed', status: 'demo', branches: [{ label: 'Persistir conteúdo e mídia reais', to: 'persistencia', kind: 'planned' }, { label: 'Abrir perfil de um autor', to: 'perfil', kind: 'existing' }] },
      { id: 'perfil', title: 'Explorar perfil público', description: 'Abrir informações do autor e suas relações demonstrativas.', screen: '/app/perfis/marina', status: 'demo' },
      { id: 'persistencia', title: 'Integrar publicações e interações', description: 'Persistência, upload, paginação e moderação de conteúdo real ainda estão pendentes.', status: 'pending' },
    ],
  },
  {
    id: 'conexoes', title: 'Descobrir perfis e iniciar conversa', area: 'Conexões',
    description: 'Radar, busca, perfil e chat com filtros e estados de acesso.',
    entryCondition: 'Todos os perfis, distâncias, mensagens e reciprocidades são fictícios. Nenhum login ou geolocalização real é exigido.',
    steps: [
      { id: 'radar', title: 'Explorar o radar', description: 'Ajustar raio e tipo de perfil; filtros sem resultados oferecem uma ação para limpar a seleção.', screen: '/app/radar', status: 'demo', next: 'perfil', branches: [{ label: 'Abrir local e check-in de exemplo', to: 'check-in', kind: 'existing' }, { label: 'Explorar busca pelo menu', to: 'busca', kind: 'existing' }] },
      { id: 'check-in', title: 'Confirmar ou cancelar check-in', description: 'O modal permite confirmar, cancelar e depois encerrar um check-in local. Nenhuma coordenada é capturada.', screen: '/app/check-in', status: 'demo', next: 'radar' },
      { id: 'busca', title: 'Buscar afinidades', description: 'Nome, cidade e atributos filtram exemplos; filtros salvos ficam somente na prévia.', screen: '/app/busca', status: 'demo', next: 'perfil' },
      { id: 'perfil', title: 'Conhecer um perfil', description: 'A ação Enviar mensagem abre a conversa do mesmo perfil fictício.', screen: '/app/perfis/marina', status: 'demo', next: 'chat' },
      { id: 'chat', title: 'Trocar mensagens de exemplo', description: 'Texto e anexos são locais; não são enviados a outras pessoas. Um controle permite visualizar o histórico bloqueado na mesma tela.', screen: '/app/mensagens/marina', status: 'demo', branches: [{ label: 'Controle local: visualizar histórico bloqueado', to: 'bloqueado', kind: 'existing' }, { label: 'Implementar comunicação real', to: 'integrar', kind: 'planned' }] },
      { id: 'bloqueado', title: 'Revisar histórico bloqueado', description: 'A query reproduz o estado bloqueado. O controle da conversa alterna esse estado apenas em memória, sem atualizar o endereço; Conhecer Premium abre os planos.', screen: '/app/mensagens/marina?estado=bloqueado', status: 'demo', next: 'planos', branches: [{ label: 'Controle local: visualizar histórico liberado', to: 'chat', kind: 'existing' }] },
      { id: 'planos', title: 'Conhecer opções de acesso', description: 'A navegação exibe a comparação dos planos; a restrição ainda é demonstrativa.', screen: '/app/planos', status: 'demo' },
      { id: 'integrar', title: 'Integrar descoberta e mensagens', description: 'Localização aproximada, permissões, entrega e persistência de mensagens precisam de backend.', status: 'pending' },
    ],
  },
  {
    id: 'assinatura', title: 'Escolher plano e revisar pagamento', area: 'Assinatura',
    description: 'Comparação, checkout, falha, confirmação, recibo e cancelamento em demonstração.',
    entryCondition: 'Valores, cartões e Pix são ilustrativos. Não há cobrança nem contratação real.',
    steps: [
      { id: 'planos', title: 'Comparar planos', description: 'Escolher Premium e período de 30 ou 90 dias. A duração segue para o checkout.', screen: '/app/planos', status: 'demo', next: 'checkout' },
      { id: 'checkout', title: 'Revisar pagamento de exemplo', description: 'Selecionar Pix ou cartão de teste e aplicar cupom visual. O pagamento é aprovado por ação de simulação.', screen: '/app/checkout', status: 'demo', next: 'aprovado', branches: [{ label: 'Visualizar falha de pagamento', to: 'falha', kind: 'existing' }, { label: 'Integrar provedor e confirmação confiável', to: 'integrar', kind: 'planned' }] },
      { id: 'falha', title: 'Revisar falha e tentar novamente', description: 'A mensagem aparece no próprio checkout. É possível trocar método ou simular aprovação em nova tentativa.', screen: '/app/checkout', status: 'demo', next: 'checkout' },
      { id: 'aprovado', title: 'Ver confirmação simulada', description: 'O sucesso substitui o conteúdo do checkout e oferece abrir recibo ou explorar o feed.', screen: '/app/checkout', status: 'demo', next: 'recibo' },
      { id: 'recibo', title: 'Consultar recibo fictício', description: 'Exibir e baixar o resumo de exemplo; o histórico lista as transações demonstrativas.', screen: '/app/pagamentos/DEMO-1201', status: 'demo', next: 'historico' },
      { id: 'historico', title: 'Consultar pagamentos', description: 'O histórico oferece acesso à gestão da assinatura.', screen: '/app/pagamentos', status: 'demo', next: 'assinatura' },
      { id: 'assinatura', title: 'Gerenciar assinatura e cancelamento', description: 'Renovação, cancelamento e reembolso têm confirmações locais. Cancelar uma confirmação fecha o modal sem aplicar o exemplo.', screen: '/app/assinatura', status: 'demo', branches: [{ label: 'Renovar pela tela de checkout', to: 'checkout', kind: 'existing' }, { label: 'Visualizar assinatura expirada', to: 'expirada', kind: 'existing' }] },
      { id: 'expirada', title: 'Revisar acesso expirado', description: 'A tela permite conhecer planos e visualizar o histórico bloqueado. Nenhum acesso real é revogado.', screen: '/app/conta-expirada', status: 'demo', next: 'planos' },
      { id: 'integrar', title: 'Integrar assinatura e cobrança', description: 'Criar cobrança, verificar notificações do provedor, persistir vigência e aplicar regras reais de acesso ainda são pendências.', status: 'pending' },
    ],
  },
  {
    id: 'eventos', title: 'Descobrir, participar e organizar eventos', area: 'Comunidade',
    description: 'Agenda pública da demonstração e gerenciamento visual pelo perfil profissional.',
    entryCondition: 'Agenda e presenças usam exemplos. Os controles de organizador não validam papel ou autorização reais.',
    steps: [
      { id: 'agenda', title: 'Explorar agenda', description: 'Filtrar a lista e abrir um evento. Ausência de resultados oferece ajuste dos filtros.', screen: '/app/eventos', status: 'demo', next: 'evento' },
      { id: 'evento', title: 'Consultar evento e presença', description: 'Confirmar ou desfazer presença muda o estado local. A página leva ao perfil profissional do organizador.', screen: '/app/eventos/conexoes', status: 'demo', next: 'organizador' },
      { id: 'organizador', title: 'Revisar perfil profissional', description: 'A prévia apresenta agenda e ações de criação ou edição de evento.', screen: '/app/profissional', status: 'demo', next: 'novo', branches: [{ label: 'Editar evento existente de exemplo', to: 'editar', kind: 'existing' }] },
      { id: 'novo', title: 'Criar evento demonstrativo', description: 'Preencher os campos obrigatórios e salvar retorna ao perfil profissional. Dados inválidos mantêm o formulário.', screen: '/app/eventos/novo', status: 'demo', next: 'organizador', branches: [{ label: 'Persistir e submeter evento real', to: 'integrar', kind: 'planned' }] },
      { id: 'editar', title: 'Editar evento demonstrativo', description: 'Salvar alterações atualiza apenas a experiência local e retorna à gestão profissional.', screen: '/app/eventos/conexoes/editar', status: 'demo', next: 'organizador' },
      { id: 'integrar', title: 'Integrar eventos e permissões', description: 'Persistência, presenças reais, autorização do organizador e fila de aprovação ainda precisam ser conectadas.', status: 'pending' },
    ],
  },
  {
    id: 'privacidade', title: 'Configurar privacidade, segurança e dados', area: 'Configurações',
    description: 'Revisão das preferências e das confirmações de exportação ou exclusão.',
    entryCondition: 'Controles demonstrativos independentes da conta real. Nenhuma senha, sessão ou dado real é modificado.',
    steps: [
      { id: 'configuracoes', title: 'Abrir configurações', description: 'Escolher a área de privacidade, segurança, notificações ou dados na navegação lateral.', screen: '/app/configuracoes', status: 'demo', next: 'privacidade', branches: [{ label: 'Revisar senha, segundo fator e dispositivos', to: 'seguranca', kind: 'existing' }, { label: 'Revisar exportação e exclusão', to: 'dados', kind: 'existing' }] },
      { id: 'privacidade', title: 'Ajustar visibilidade e bloqueios', description: 'Alternar preferências e gerenciar exemplos de bloqueio. As escolhas não alteram autorização no servidor.', screen: '/app/configuracoes/privacidade', status: 'demo', branches: [{ label: 'Acessar Meus dados pelo menu', to: 'dados', kind: 'existing' }, { label: 'Persistir preferências da conta', to: 'integrar', kind: 'planned' }] },
      { id: 'seguranca', title: 'Revisar controles de segurança', description: 'Senha, 2FA e dispositivos têm estados visuais. Ações locais não revogam as sessões reais.', screen: '/app/configuracoes/seguranca', status: 'demo', branches: [{ label: 'Integrar à conta autenticada', to: 'integrar', kind: 'planned' }] },
      { id: 'dados', title: 'Revisar exportação e exclusão', description: 'Exportação gera dados fictícios; exclusão exige confirmação visual e pode ser cancelada no modal.', screen: '/app/configuracoes/dados', status: 'demo', branches: [{ label: 'Ajuda sobre privacidade', to: 'ajuda', kind: 'existing' }, { label: 'Implementar operação real confirmada', to: 'integrar', kind: 'planned' }] },
      { id: 'ajuda', title: 'Consultar ajuda sobre privacidade', description: 'Abrir o suporte com tema de privacidade e testar a apresentação do contato simulado.', screen: '/app/ajuda?tema=privacidade', status: 'demo' },
      { id: 'integrar', title: 'Integrar preferências e direitos da conta', description: 'Persistir escolhas, validar ações sensíveis e processar exportação ou exclusão reais ainda são pendências.', status: 'pending' },
    ],
  },
  {
    id: 'moderacao', title: 'Revisar usuários e filas administrativas', area: 'Administração',
    description: 'Navegação e decisões de demonstração com justificativas e confirmações.',
    entryCondition: 'As telas administrativas são prévias públicas. Autenticação de administrador e autorização por papel ainda não foram aplicadas.',
    steps: [
      { id: 'dashboard', title: 'Consultar filas e indicadores', description: 'O painel oferece entradas para usuários, verificações, denúncias e eventos.', screen: '/admin/dashboard', status: 'demo', next: 'usuarios', branches: [{ label: 'Analisar denúncia', to: 'denuncias', kind: 'existing' }, { label: 'Analisar verificação', to: 'verificacoes', kind: 'existing' }, { label: 'Aplicar proteção administrativa real', to: 'integrar', kind: 'planned' }] },
      { id: 'usuarios', title: 'Filtrar usuários de exemplo', description: 'Abrir detalhes ou simular suspensão com justificativa; filtros vazios podem ser limpos.', screen: '/admin/usuarios', status: 'demo', next: 'detalhe' },
      { id: 'detalhe', title: 'Revisar usuário e registrar decisão', description: 'Suspender ou reativar exige justificativa no modal. Fechar cancela a ação; confirmar altera apenas esta tela.', screen: '/admin/usuarios/marina', status: 'demo', branches: [{ label: 'Voltar à lista de usuários', to: 'usuarios', kind: 'existing' }, { label: 'Persistir decisão e auditoria reais', to: 'integrar', kind: 'planned' }] },
      { id: 'denuncias', title: 'Analisar contexto de uma denúncia', description: 'Selecionar decisão e escrever justificativa permite concluir o exemplo ou manter o item em análise.', screen: '/admin/denuncias', status: 'demo', branches: [{ label: 'Conectar decisão ao conteúdo real', to: 'integrar', kind: 'planned' }] },
      { id: 'verificacoes', title: 'Aprovar ou rejeitar verificação de exemplo', description: 'Decisões mudam somente a fila local e não aprovam o onboarding de um usuário real.', screen: '/admin/verificacoes', status: 'demo', branches: [{ label: 'Conectar envio e resposta da verificação', to: 'integrar', kind: 'planned' }] },
      { id: 'integrar', title: 'Integrar acesso administrativo e auditoria', description: 'Exigir papel administrativo na API, persistir decisões e ligar as filas ao produto são requisitos pendentes.', status: 'pending' },
    ],
  },
]

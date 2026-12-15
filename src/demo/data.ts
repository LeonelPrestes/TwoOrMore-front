import type { ProfileType } from '../components/ui'

export interface DemoProfile {
  id: string
  name: string
  username: string
  type: ProfileType
  city: string
  ages: string
  online: boolean
  verified: boolean
  bio: string
  distance: string
}
export type DemoArt = 'violet' | 'sunset' | 'ocean'
export interface DemoPost { id: string; authorId: string; text: string; likes: number; comments: number; time: string; art: DemoArt }
export interface DemoEvent { id: string; title: string; venue: string; city: string; date: string; time: string; category: string; description: string; attendees: number; art: DemoArt }
export interface DemoConversation { id: string; profileId: string; lastMessage: string; time: string; unread: number }
export interface DemoNotification { id: string; type: 'social' | 'events' | 'security' | 'billing'; title: string; description: string; time: string; read: boolean }

// Identidades, métricas e conteúdos inteiramente fictícios para revisão das telas.
export const profileTypeLabels: Record<ProfileType, string> = { couple: 'Casal', woman: 'Mulher', man: 'Homem', trans: 'Trans', lgbt: 'LGBT+' }
export const profiles: DemoProfile[] = [
  { id: 'ana-leo', name: 'Ana & Léo', username: 'ana_e_leo', type: 'couple', city: 'Juiz de Fora, MG', ages: '34 e 36 anos', online: true, verified: true, bio: 'Boas conversas, música e novos lugares. Valorizamos leveza e conexões com respeito.', distance: 'a 2 km' },
  { id: 'marina', name: 'Marina', username: 'marina_sol', type: 'woman', city: 'Juiz de Fora, MG', ages: '29 anos', online: true, verified: true, bio: 'Apaixonada por arte, café e histórias que começam sem pressa.', distance: 'a 3 km' },
  { id: 'rafael', name: 'Rafael', username: 'rafael_luz', type: 'man', city: 'Juiz de Fora, MG', ages: '32 anos', online: false, verified: true, bio: 'Um bom filme, uma trilha de fim de semana e espaço para conhecer pessoas.', distance: 'a 5 km' },
  { id: 'alex', name: 'Alex', username: 'alex_arte', type: 'trans', city: 'Juiz de Fora, MG', ages: '28 anos', online: true, verified: true, bio: 'Arte, autenticidade e liberdade para ser. Vamos conversar?', distance: 'a 4 km' },
  { id: 'lu-caio', name: 'Lu & Caio', username: 'lu_e_caio', type: 'couple', city: 'Petrópolis, RJ', ages: '31 e 35 anos', online: false, verified: true, bio: 'Colecionando viagens e boas histórias. A afinidade vem primeiro.', distance: 'a 12 km' },
  { id: 'dani', name: 'Dani', username: 'dani_plural', type: 'lgbt', city: 'Juiz de Fora, MG', ages: '30 anos', online: true, verified: true, bio: 'Pluralidade, respeito e uma playlist para cada ocasião.', distance: 'a 6 km' },
  { id: 'clara', name: 'Clara', username: 'clara_mar', type: 'woman', city: 'Belo Horizonte, MG', ages: '33 anos', online: false, verified: false, bio: 'Conexões leves, livros e um lugar novo para descobrir.', distance: 'a 18 km' },
  { id: 'andre', name: 'André', username: 'andre_cafe', type: 'man', city: 'Juiz de Fora, MG', ages: '38 anos', online: false, verified: true, bio: 'Café, gastronomia e conversas que passam da hora.', distance: 'a 8 km' },
  { id: 'nina', name: 'Nina', username: 'nina_livre', type: 'trans', city: 'Belo Horizonte, MG', ages: '27 anos', online: false, verified: true, bio: 'Dança, fotografia e o prazer de descobrir novas afinidades.', distance: 'a 22 km' },
  { id: 'jo', name: 'Jô', username: 'jo_conecta', type: 'lgbt', city: 'Juiz de Fora, MG', ages: '35 anos', online: true, verified: true, bio: 'Uma conversa honesta vale o primeiro encontro.', distance: 'a 7 km' },
]
export const currentProfile = { ...profiles[0]!, viewerCode: 'K8P21' }
export const posts: DemoPost[] = [
  { id: 'post-1', authorId: 'marina', text: 'Um fim de tarde bonito e uma boa conversa. Às vezes, o melhor plano é deixar espaço para o inesperado. Qual é o seu programa favorito por aqui?', likes: 86, comments: 9, time: 'há 12 min', art: 'sunset' },
  { id: 'post-2', authorId: 'lu-caio', text: 'Já estamos combinando o próximo encontro da comunidade. Música boa, respeito e gente interessante: a receita que sempre funciona.', likes: 42, comments: 6, time: 'há 38 min', art: 'violet' },
  { id: 'post-3', authorId: 'dani', text: 'Ser você é um ótimo ponto de partida. Feliz por encontrar um espaço com tanta pluralidade.', likes: 67, comments: 12, time: 'há 1 h', art: 'ocean' },
]
export const events: DemoEvent[] = [
  { id: 'conexoes', title: 'Noite de conexões', venue: 'Lounge Aurora', city: 'Juiz de Fora, MG', date: '2026-12-12', time: '21:00', category: 'Encontro', description: 'Uma noite de música e boas conversas em um ambiente acolhedor. Respeito e consentimento são essenciais. Evento fictício para apresentação da interface.', attendees: 48, art: 'violet' },
  { id: 'sunset', title: 'Sunset entre amigos', venue: 'Terraço Horizonte', city: 'Juiz de Fora, MG', date: '2026-12-19', time: '17:00', category: 'Happy hour', description: 'Um encontro ao pôr do sol para conhecer pessoas e compartilhar histórias. Programação ilustrativa, sem reservas reais.', attendees: 32, art: 'sunset' },
  { id: 'plural', title: 'Plural — edição de verão', venue: 'Espaço Plural', city: 'Belo Horizonte, MG', date: '2027-01-09', time: '20:00', category: 'Festa', description: 'Celebre diferentes formas de ser e se conectar. Capa, data, local e presenças são exemplos de demonstração.', attendees: 76, art: 'ocean' },
]
export const conversations: DemoConversation[] = [
  { id: 'marina', profileId: 'marina', lastMessage: 'Também adoro esse lugar! Vamos combinar?', time: '14:32', unread: 2 },
  { id: 'dani', profileId: 'dani', lastMessage: 'Que bom encontrar vocês por aqui 😊', time: '12:10', unread: 1 },
  { id: 'lu-caio', profileId: 'lu-caio', lastMessage: 'Nos vemos no próximo encontro!', time: 'Ontem', unread: 0 },
  { id: 'alex', profileId: 'alex', lastMessage: 'Uma ótima semana para vocês.', time: 'Ontem', unread: 0 },
]
export const notifications: DemoNotification[] = [
  { id: 'n1', type: 'social', title: 'Marina cutucou você', description: 'Uma nova conexão pode começar com um olá.', time: 'há 5 min', read: false },
  { id: 'n2', type: 'social', title: 'Dani curtiu sua publicação', description: 'Seu último momento ganhou uma nova curtida.', time: 'há 18 min', read: false },
  { id: 'n3', type: 'events', title: 'Noite de conexões está chegando', description: 'Confira o evento e veja quem você segue e vai.', time: 'há 1 h', read: false },
  { id: 'n4', type: 'security', title: 'Seu perfil foi verificado', description: 'Estado de exemplo da jornada de verificação.', time: 'Ontem', read: true },
  { id: 'n5', type: 'billing', title: 'Resumo da sua assinatura', description: 'Veja as informações do plano demonstrativo.', time: 'Ontem', read: true },
]

export const formatEventDate = (date: string) => new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(`${date}T12:00:00`))

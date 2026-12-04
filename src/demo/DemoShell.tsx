import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, CalendarDays, ChartNoAxesCombined, CircleHelp, ClipboardCheck, Compass, CreditCard, FileCheck2, Flag, FlaskConical, Grid2X2, HeartHandshake, House, LayoutDashboard, Menu, MessageCircle, Network, Palette, Search, Settings2, Shield, Sparkles, Trophy, Users } from 'lucide-react'
import { BrandMark } from '../components/AppShell'
import { currentProfile } from './data'
import { Avatar, Modal } from './ui'
import { screenCatalog } from './catalog'

const appNavigation = [
  { path: '/app/feed', label: 'Meu feed', icon: House }, { path: '/app/radar', label: 'Radar', icon: Compass },
  { path: '/app/busca', label: 'Descobrir', icon: Search }, { path: '/app/cutucadas', label: 'Cutucadas', icon: HeartHandshake },
  { path: '/app/mensagens', label: 'Mensagens', icon: MessageCircle }, { path: '/app/eventos', label: 'Eventos', icon: CalendarDays },
  { path: '/app/ranking', label: 'Top 24 horas', icon: Trophy }, { path: '/app/perfil', label: 'Meu perfil', icon: Users },
  { path: '/app/assinatura', label: 'Minha assinatura', icon: CreditCard }, { path: '/app/configuracoes', label: 'Configurações', icon: Settings2 },
]
const adminNavigation = [
  { path: '/admin/dashboard', label: 'Visão geral', icon: LayoutDashboard }, { path: '/admin/usuarios', label: 'Usuários', icon: Users },
  { path: '/admin/verificacoes', label: 'Verificações', icon: FileCheck2 }, { path: '/admin/denuncias', label: 'Denúncias', icon: Flag },
  { path: '/admin/eventos', label: 'Eventos', icon: CalendarDays }, { path: '/admin/assinaturas', label: 'Assinaturas', icon: CreditCard },
  { path: '/admin/metricas', label: 'Métricas', icon: ChartNoAxesCombined }, { path: '/admin/configuracoes', label: 'Configurações', icon: Settings2 },
]

export function DemoShell() {
  const location = useLocation()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const [query, setQuery] = useState('')
  const isAdmin = location.pathname.startsWith('/admin')
  const isValidation = location.pathname === '/validacao-do-prototipo'
  const navigation = isAdmin ? adminNavigation : appNavigation
  const title = screenCatalog.find(item => item.path.split('?')[0] === location.pathname)?.title ?? (isAdmin ? 'Administração' : 'TwoOrMore')
  function navContent() { return <>
    <nav className="demo-nav" aria-label={isAdmin ? 'Administração' : 'Aplicativo'}>{navigation.map(({ path, label, icon: Icon }) => <NavLink key={path} to={path} aria-label={label} onClick={() => setMenu(false)}><Icon aria-hidden="true" /><span className="demo-nav-label">{label}</span></NavLink>)}</nav>
    <nav className="demo-nav demo-nav--secondary" aria-label="Revisão do projeto">
      <NavLink to="/telas" aria-label="Todas as telas" onClick={() => setMenu(false)}><Grid2X2 /><span className="demo-nav-label">Todas as telas</span></NavLink>
      <NavLink to="/mapa-do-projeto" aria-label="Mapa e fluxos" onClick={() => setMenu(false)}><Network /><span className="demo-nav-label">Mapa e fluxos</span></NavLink>
      <NavLink to="/validacao-do-prototipo" aria-label="Validar protótipo" onClick={() => setMenu(false)}><ClipboardCheck /><span className="demo-nav-label">Validar protótipo</span></NavLink>
      <NavLink to="/design-system" aria-label="Design system" onClick={() => setMenu(false)}><Palette /><span className="demo-nav-label">Design system</span></NavLink>
      <NavLink to={isAdmin ? '/app/feed' : '/admin/dashboard'} aria-label={isAdmin ? 'Voltar ao aplicativo' : 'Administração'} onClick={() => setMenu(false)}>{isAdmin ? <House /> : <Shield />}<span className="demo-nav-label">{isAdmin ? 'Voltar ao aplicativo' : 'Administração'}</span></NavLink>
      <NavLink to="/app/ajuda" aria-label="Ajuda" onClick={() => setMenu(false)}><CircleHelp /><span className="demo-nav-label">Ajuda</span></NavLink>
    </nav>
  </> }
  return <div className="demo-shell" lang="pt-BR">
    <a className="skip-link" href="#demo-content">Pular para o conteúdo</a>
    <div className="demo-preview-bar"><FlaskConical aria-hidden="true" /><span>{isValidation ? 'Registro local de observações · Dados fictícios nas tarefas' : 'Demonstração visual · Dados fictícios · Nenhuma operação real'}</span><Link to="/telas">Ver todas as telas</Link></div>
    <div className="demo-layout"><aside className="demo-sidebar"><Link to="/telas" className="brand" aria-label="TwoOrMore — catálogo"><BrandMark /><span>TwoOrMore<span className="brand-period">.</span></span></Link>{navContent()}<div className="demo-sidebar-user"><Avatar profile={currentProfile} size="sm" /><div><strong>{isAdmin ? 'Equipe TwoOrMore' : currentProfile.name}</strong><small>{isAdmin ? 'Painel de demonstração' : 'Perfil de exemplo'}</small></div></div></aside>
      <div className="demo-main"><header className="demo-topbar"><div className="demo-topbar-title"><button className="demo-icon-button demo-menu-button" type="button" aria-label="Abrir navegação" onClick={() => setMenu(true)}><Menu /></button><span>{title}</span></div><div className="demo-topbar-actions"><form className="demo-topbar-search" onSubmit={event => { event.preventDefault(); navigate(`/app/busca?q=${encodeURIComponent(query)}`) }}><label className="demo-sr-only" htmlFor="global-search">Buscar perfis</label><input id="global-search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Encontre uma conexão" /><button type="submit" aria-label="Buscar"><Search /></button></form><Link className="demo-icon-button" to="/app/notificacoes" aria-label="Notificações"><Bell /></Link><Link className="demo-topbar-avatar" to="/app/perfil" aria-label="Meu perfil"><Avatar profile={currentProfile} size="sm" /></Link></div></header>
        <main id="demo-content" className="demo-content"><Outlet /></main>
      </div>
    </div>
    <nav className="demo-bottom-nav" aria-label="Navegação principal móvel">{(isAdmin ? [adminNavigation[0]!, adminNavigation[1]!, adminNavigation[3]!, { path: '/telas', label: 'Telas', icon: Grid2X2 }] : [appNavigation[0]!, appNavigation[1]!, appNavigation[4]!, appNavigation[7]!, { path: '/telas', label: 'Telas', icon: Grid2X2 }]).map(({ path, label, icon: Icon }) => <NavLink to={path} key={path}><Icon /><span>{label}</span></NavLink>)}</nav>
    {menu && <Modal title={isAdmin ? 'Administração' : 'Navegar'} onClose={() => setMenu(false)}>{navContent()}</Modal>}
  </div>
}

export function DemoCatalogPage() {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('Todas')
  const groups = ['Todas', ...new Set(screenCatalog.map(item => item.group))]
  const visible = screenCatalog.filter(item => (group === 'Todas' || item.group === group) && `${item.title} ${item.description} ${item.group}`.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR')))
  return <><header className="demo-catalog-hero"><div><p className="section-kicker"><Sparkles /> Projeto navegável</p><h1>Uma experiência.<br /><span className="gradient-text">Todas as conexões.</span></h1><p>Explore as jornadas do TwoOrMore, da primeira visita à administração. Cada tela já usa o mesmo design system e pode ser revisada sem entrar em uma conta.</p><div className="demo-row demo-wrap"><Link className="ui-button ui-button--primary" to="/app/feed">Explorar aplicativo</Link><Link className="ui-button ui-button--secondary" to="/design-system">Ver design system</Link><Link className="ui-button ui-button--secondary" to="/mapa-do-projeto">Ver mapa e fluxos</Link></div></div><div className="demo-catalog-summary"><strong>{screenCatalog.length}</strong><span>telas e estados para explorar</span><div className="demo-row">{['couple', 'woman', 'man', 'trans', 'lgbt'].map(type => <span key={type} data-profile={type} />)}</div><p>Casal · Mulher · Homem · Trans · LGBT+</p></div></header>
    <div className="demo-toolbar"><input className="demo-input" aria-label="Buscar telas" placeholder="Buscar uma tela, fluxo ou componente…" value={query} onChange={event => setQuery(event.target.value)} /><select className="demo-select" aria-label="Filtrar por área" value={group} onChange={event => setGroup(event.target.value)}>{groups.map(item => <option key={item}>{item}</option>)}</select><span className="demo-muted">{visible.length} resultados</span></div>
    {[...new Set(visible.map(item => item.group))].map(category => <section className="demo-section" key={category}><h2>{category}</h2><div className="demo-catalog-grid">{visible.filter(item => item.group === category).map(item => <Link className="demo-card demo-screen-card" to={item.path} key={item.path}><span>{item.group}</span><h3>{item.title}</h3><p>{item.description}</p><code>{item.path}</code></Link>)}</div></section>)}
    {!visible.length && <div className="demo-empty"><Search /><h2>Nenhuma tela encontrada</h2><p>Tente outro termo ou escolha outra área.</p><button className="ui-button ui-button--secondary" type="button" onClick={() => { setQuery(''); setGroup('Todas') }}>Limpar filtros</button></div>}
  </>
}

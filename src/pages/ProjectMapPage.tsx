import { Link, useSearchParams } from 'react-router-dom'
import { CalendarDays, CheckCircle2, CircleDashed, Compass, CreditCard, ExternalLink, FlaskConical, GitBranch, Layers, LogIn, MessageCircle, Monitor, Network, Palette, Search, Settings2, ShieldCheck, Sparkles, Users, Workflow, type LucideIcon } from 'lucide-react'
import { getScreen, mapScreens, navigationConnections, normalizeSearch, statusLabels, userFlows, type ImplementationStatus, type MapScreen } from '../navigation/project-map'
import '../styles/project-map.css'

const statusIcons: Record<ImplementationStatus, LucideIcon> = { backend: ShieldCheck, frontend: Monitor, demo: FlaskConical, pending: CircleDashed }
const areaIcons: Record<string, LucideIcon> = { Acesso: LogIn, Onboarding: CheckCircle2, Social: Layers, Perfis: Users, Descoberta: Compass, Conexões: MessageCircle, Comunidade: CalendarDays, Assinatura: CreditCard, Configurações: Settings2, Administração: ShieldCheck, 'Estados e documentos': GitBranch, 'Design system': Palette }
const groups = [...new Set(mapScreens.map(screen => screen.group))]

function StatusBadge({ status }: { status: ImplementationStatus }) {
  const Icon = statusIcons[status]
  return <span className={`project-status project-status--${status}`}><Icon aria-hidden="true" />{statusLabels[status]}</span>
}

function AreaDiagram({ activeGroup, hrefForArea }: { activeGroup: string; hrefForArea: (group: string) => string }) {
  const width = 220, height = 94, columns = 4
  const nodes = groups.map((group, index) => ({ group, x: 26 + (index % columns) * 260, y: 24 + Math.floor(index / columns) * 156 }))
  const nodeByGroup = new Map(nodes.map(node => [node.group, node]))
  const links = new Map<string, { from: string; to: string; kind: 'existing' | 'planned' }>()
  for (const connection of navigationConnections) {
    const from = getScreen(connection.from)?.group, to = getScreen(connection.to)?.group
    if (!from || !to || from === to || (from !== activeGroup && to !== activeGroup)) continue
    const key = `${from}|${to}|${connection.kind}`
    links.set(key, { from, to, kind: connection.kind })
  }
  return <section className="project-atlas" aria-labelledby="project-atlas-title">
    <div className="project-section-heading"><div><p className="section-kicker">Visão geral</p><h2 id="project-atlas-title">Um produto, várias jornadas.</h2></div><span className="project-muted">Selecione uma área para explorar suas telas.</span></div>
    <div className="project-diagram-scroll" role="region" aria-label="Diagrama de áreas do projeto" tabIndex={0}>
      <svg className="project-area-graph" viewBox={`0 0 1052 ${Math.ceil(nodes.length / columns) * 156}`} role="group" aria-label={`Conexões entre áreas relacionadas a ${activeGroup}`}>
        <defs>{['existing', 'planned'].map(kind => <marker key={kind} id={`project-edge-head-${kind}`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7" className={`project-edge-head project-edge-head--${kind}`} /></marker>)}</defs>
        {[...links.values()].map((link, index) => {
          const from = nodeByGroup.get(link.from)!, to = nodeByGroup.get(link.to)!
          // Corredores entre colunas/linhas mantêm os conectores fora dos cartões.
          const laneOffset = 12 + (index % 3) * 4
          const sourceX = from.x + width + laneOffset, targetX = to.x - laneOffset
          const corridorY = from.y + height + 12 + (index % 4) * 6
          const sourceY = from.y + height / 2, targetY = to.y + height / 2
          return <path key={`${link.from}|${link.to}|${link.kind}`} className={`project-area-edge project-area-edge--${link.kind}`} d={`M${from.x + width + 2} ${sourceY} H${sourceX} V${corridorY} H${targetX} V${targetY} H${to.x - 6}`} markerEnd={`url(#project-edge-head-${link.kind})`}><title>{link.from} para {link.to}: {link.kind === 'existing' ? 'navegação existente' : 'ligação planejada'}</title></path>
        })}
        {nodes.map(node => <Link to={hrefForArea(node.group)} key={node.group} aria-label={`Explorar área ${node.group}`} aria-current={node.group === activeGroup ? 'true' : undefined} className="project-area-node">
          <rect x={node.x} y={node.y} width={width} height={height} rx="16" />
          <text x={node.x + 18} y={node.y + 36} className="project-area-label">{node.group}</text>
          <text x={node.x + 18} y={node.y + 65} className="project-area-count">{mapScreens.filter(screen => screen.group === node.group).length} telas e estados</text>
          <circle cx={node.x + width - 20} cy={node.y + 64} r="4" />
        </Link>)}
      </svg>
    </div>
    <p className="project-diagram-caption"><span className="project-line-key" aria-hidden="true" />Caminho existente <span className="project-line-key project-line-key--planned" aria-hidden="true" />Ligação planejada <span>Conexões entre áreas de <strong>{activeGroup}</strong>. Todas as telas estão listadas abaixo.</span></p>
  </section>
}

function ConnectionList({ screen, direction, hrefForScreen, onScreenSelect }: { screen: MapScreen; direction: 'from' | 'to'; hrefForScreen: (path: string) => string; onScreenSelect: () => void }) {
  const connections = navigationConnections.filter(connection => connection[direction] === screen.id)
  if (!connections.length) return <p className="project-muted">Nenhum caminho específico registrado. A tela está disponível no catálogo.</p>
  return <ul className="project-connections">{connections.map((connection, index) => {
    const target = getScreen(connection[direction === 'from' ? 'to' : 'from'])!
    return <li key={`${target.id}-${index}`}><Link to={hrefForScreen(target.path)} onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) onScreenSelect() }}><span>{connection.label}</span><strong>{target.title}</strong></Link><span className={`project-connection-kind project-connection-kind--${connection.kind}`}>{connection.kind === 'existing' ? 'Existente na interface' : 'Ligação planejada'}</span>{connection.condition && <p>{connection.condition}</p>}</li>
  })}</ul>
}

function ScreenDetail({ screen, hrefForScreen, onScreenSelect }: { screen: MapScreen; hrefForScreen: (path: string) => string; onScreenSelect: () => void }) {
  const Icon = areaIcons[screen.group] ?? Layers
  return <aside className="project-screen-detail" aria-labelledby="project-screen-detail-title">
    <div className="project-detail-heading"><span className="project-area-icon"><Icon aria-hidden="true" /></span><span className="project-muted">{screen.group}</span></div>
    <h2 id="project-screen-detail-title" tabIndex={-1}>{screen.title}</h2><StatusBadge status={screen.status} /><p>{screen.description}</p><code className="project-route">{screen.path}</code>
    <Link to={screen.path} className="ui-button ui-button--primary"><ExternalLink aria-hidden="true" />Abrir esta tela</Link>
    <div className="project-access"><ShieldCheck aria-hidden="true" /><div><h3>Condição de acesso</h3><p>{screen.access}</p></div></div>
    <section className="project-detail-connections"><h3>Para onde posso ir?</h3><ConnectionList screen={screen} direction="from" hrefForScreen={hrefForScreen} onScreenSelect={onScreenSelect} /></section>
    <details className="project-incoming"><summary>De onde se chega a esta tela?</summary><ConnectionList screen={screen} direction="to" hrefForScreen={hrefForScreen} onScreenSelect={onScreenSelect} /></details>
  </aside>
}

export function ProjectMapPage() {
  const [params, setParams] = useSearchParams()
  const flowsView = params.get('visao') === 'fluxos'
  const query = params.get('q') ?? '', area = params.get('area') ?? '', status = params.get('status') ?? ''
  function href(patch: Record<string, string | null>) {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([key, value]) => value ? next.set(key, value) : next.delete(key))
    return `/mapa-do-projeto${next.size ? `?${next}` : ''}`
  }
  function updateFilter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value); else next.delete(key)
    next.delete('tela')
    setParams(next, { replace: true })
  }
  const hrefForScreen = (path: string) => href({ tela: path, q: null, area: null, status: null, visao: null })
  const hrefForArea = (group: string) => href({ area: area === group ? null : group, q: null, status: null, tela: null, visao: null })
  function focusScreenDetail() {
    window.requestAnimationFrame(() => {
      const heading = document.getElementById('project-screen-detail-title')
      heading?.focus({ preventScroll: true })
      if (window.matchMedia('(max-width: 75rem)').matches) heading?.scrollIntoView({ block: 'start' })
    })
  }
  function selectScreen(path: string) {
    setParams(new URLSearchParams(href({ tela: path }).split('?')[1]))
    focusScreenDetail()
  }
  const visibleScreens = mapScreens.filter(screen => (!area || screen.group === area) && (!status || screen.status === status) && normalizeSearch(`${screen.title} ${screen.description} ${screen.group} ${screen.path}`).includes(normalizeSearch(query)))
  const selectedScreen = visibleScreens.find(screen => screen.path === params.get('tela')) ?? visibleScreens.find(screen => screen.path === '/app/feed') ?? visibleScreens[0]
  const requestedScreenMissing = params.has('tela') && !getScreen(params.get('tela')!)
  const selectedFlow = userFlows.find(flow => flow.id === params.get('fluxo')) ?? userFlows[0]!
  const requestedFlowMissing = params.has('fluxo') && !userFlows.some(flow => flow.id === params.get('fluxo'))

  return <div className="project-map-page">
    <header className="project-map-hero"><div><p className="section-kicker"><Network aria-hidden="true" /> Visão do produto</p><h1>Mapa de navegação e fluxos</h1><p>Veja como as telas se conectam, percorra cada jornada e acompanhe o que já funciona em cada etapa.</p><div className="project-hero-links"><Link to="/telas" className="demo-link">Explorar todas as telas</Link><Link to="/design-system" className="demo-link">Consultar design system</Link></div></div><div className="project-hero-symbol" aria-hidden="true"><Network /><span /><span /><span /></div></header>
    <dl className="project-map-stats"><div><dt>Telas mapeadas</dt><dd>{mapScreens.length}</dd></div><div><dt>Áreas do produto</dt><dd>{groups.length}</dd></div><div><dt>Fluxos detalhados</dt><dd>{userFlows.length}</dd></div><div><dt>Telas integradas à API</dt><dd>{mapScreens.filter(screen => screen.status === 'backend').length}</dd></div></dl>
    <div className="project-map-legend" aria-label="Legenda de implementação">{(Object.keys(statusLabels) as ImplementationStatus[]).map(value => <StatusBadge key={value} status={value} />)}<p>O status descreve a implementação. A disponibilidade da API depende da configuração do ambiente; ações demonstrativas usam dados fictícios.</p></div>
    <nav className="project-view-switch" aria-label="Visualização do projeto"><Link to={href({ visao: null })} aria-current={!flowsView ? 'page' : undefined}><Network aria-hidden="true" />Mapa de navegação</Link><Link to={href({ visao: 'fluxos' })} aria-current={flowsView ? 'page' : undefined}><Workflow aria-hidden="true" />Fluxos do usuário</Link></nav>

    {flowsView ? <>
      {requestedFlowMissing && <p className="project-notice" role="status">Fluxo não encontrado. Exibindo a primeira jornada disponível.</p>}
      <div className="project-flow-layout"><nav className="project-flow-nav" aria-label="Escolher fluxo"><p className="section-kicker">Jornadas do produto</p>{userFlows.map(flow => <Link key={flow.id} to={href({ fluxo: flow.id, visao: 'fluxos' })} aria-current={flow.id === selectedFlow.id ? 'page' : undefined}><span>{flow.area}</span><strong>{flow.title}</strong><small>{flow.steps.length} etapas</small></Link>)}</nav>
        <section className="project-flow-content" aria-labelledby="project-flow-title"><header className="project-flow-heading"><p className="section-kicker"><GitBranch aria-hidden="true" /> {selectedFlow.area}</p><h2 id="project-flow-title">{selectedFlow.title}</h2><p>{selectedFlow.description}</p><div className="project-access"><ShieldCheck aria-hidden="true" /><div><h3>Antes de começar</h3><p>{selectedFlow.entryCondition}</p></div></div></header>
          <ol className="project-flow-steps">{selectedFlow.steps.map(step => <li key={step.id} id={`step-${step.id}`} className={`project-flow-step project-flow-step--${step.status}`}><span className="project-step-point" aria-hidden="true" /><article><div className="project-step-header"><h3>{step.title}</h3><StatusBadge status={step.status} /></div><p>{step.description}</p>{step.screen && <div className="project-step-screen"><code>{step.screen}</code><Link to={step.screen} className="demo-link"><ExternalLink aria-hidden="true" />Abrir tela</Link></div>}
            {step.branches && step.branches.length > 0 && <div className="project-branches"><h4>Outros caminhos</h4><ul>{step.branches.map(branch => <li key={`${branch.to}-${branch.label}`}><a href={`#step-${branch.to}`}>{branch.label}</a><span>{branch.kind === 'existing' ? 'Caminho existente' : 'Caminho planejado'}</span></li>)}</ul></div>}
            {step.next && <a className="project-next-step" href={`#step-${step.next}`}><span className="project-line-key" aria-hidden="true" />Continua em: {selectedFlow.steps.find(candidate => candidate.id === step.next)?.title}</a>}
          </article></li>)}</ol>
          <footer className="project-flow-footer"><Sparkles aria-hidden="true" /><p>As etapas pendentes registram o trabalho necessário para completar a jornada. Abra as telas para explorar o comportamento disponível hoje.</p></footer>
        </section></div>
    </> : <>
      <AreaDiagram activeGroup={area || selectedScreen?.group || 'Social'} hrefForArea={hrefForArea} />
      <section className="project-screen-explorer" aria-labelledby="project-screen-list-title"><div className="project-section-heading"><div><p className="section-kicker">Explore as conexões</p><h2 id="project-screen-list-title">Do mapa para cada tela.</h2></div><span className="project-muted" role="status" aria-live="polite">{visibleScreens.length} {visibleScreens.length === 1 ? 'tela encontrada' : 'telas encontradas'}</span></div>
        <div className="project-map-filters"><label className="project-search"><Search aria-hidden="true" /><input className="demo-input" aria-label="Buscar telas" placeholder="Buscar por tela, rota ou assunto" value={query} onChange={event => updateFilter('q', event.target.value)} /></label><select className="demo-select" aria-label="Filtrar por área" value={area} onChange={event => updateFilter('area', event.target.value)}><option value="">Todas as áreas</option>{groups.map(group => <option key={group}>{group}</option>)}</select><select className="demo-select" aria-label="Filtrar por implementação" value={status} onChange={event => updateFilter('status', event.target.value)}><option value="">Todas as implementações</option>{(['backend', 'frontend', 'demo'] as const).map(value => <option key={value} value={value}>{statusLabels[value]}</option>)}</select></div>
        {requestedScreenMissing && <p className="project-notice" role="status">Tela não encontrada no mapa. Selecione uma das telas disponíveis abaixo.</p>}
        {visibleScreens.length > 0 ? <div className="project-map-layout"><div className="project-screen-groups">{[...new Set(visibleScreens.map(screen => screen.group))].map(group => {
          const Icon = areaIcons[group] ?? Layers
          return <section key={group} className="project-screen-group" aria-label={`Telas de ${group}`}><h3><Icon aria-hidden="true" />{group}<span>{visibleScreens.filter(screen => screen.group === group).length}</span></h3><ul>{visibleScreens.filter(screen => screen.group === group).map(screen => <li key={screen.id}><button type="button" aria-pressed={screen.id === selectedScreen?.id} onClick={() => selectScreen(screen.path)}><span className="project-screen-title">{screen.title}</span><code>{screen.path}</code><StatusBadge status={screen.status} /></button></li>)}</ul></section>
        })}</div>{selectedScreen && <ScreenDetail screen={selectedScreen} hrefForScreen={hrefForScreen} onScreenSelect={focusScreenDetail} />}</div> : <div className="project-map-empty"><Search aria-hidden="true" /><h3>Nenhuma tela encontrada</h3><p>Experimente outro termo ou ajuste os filtros de área e implementação.</p><Link to="/mapa-do-projeto" className="ui-button ui-button--secondary">Limpar filtros</Link></div>}
      </section>
    </>}
  </div>
}

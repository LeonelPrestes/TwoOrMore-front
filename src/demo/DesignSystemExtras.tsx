import { useState } from 'react'
import { Bell, Bookmark, CalendarDays, Camera, Check, Copy, CreditCard, Flag, Heart, House, Image, Info, LockKeyhole, MapPin, Menu, MessageCircle, Palette, Search, Settings2, ShieldCheck, Upload, Users, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, ButtonLink, ProfileChip, TextField, type ProfileType } from '../components/ui'
import { Avatar, Badge, EmptyState, Modal, ProfileCard, Tabs, Toggle } from './ui'
import { profiles } from './data'
import { useDemo } from './DemoContext'

export const profilePalettes: { id: ProfileType; label: string; hex: string; token: string; description: string }[] = [
  { id: 'couple', label: 'Casal', hex: '#9B5CFF', token: '--color-profile-couple', description: 'Violeta para presença compartilhada, anéis de avatar e descoberta.' },
  { id: 'woman', label: 'Mulher', hex: '#FF4F9A', token: '--color-profile-woman', description: 'Rosa como identificador do perfil, com apoios claros e profundos.' },
  { id: 'man', label: 'Homem', hex: '#3D8BFF', token: '--color-profile-man', description: 'Azul para identificação, filtros, marcadores e destaques contextuais.' },
  { id: 'trans', label: 'Trans', hex: '#19C3B1', token: '--color-profile-trans', description: 'Turquesa conforme o planejamento, acompanhada sempre do rótulo.' },
  { id: 'lgbt', label: 'LGBT+', hex: '#A54EFF', token: '--gradient-profile-lgbt', description: 'Espectro de seis cores, com violeta como apoio para superfícies monocromáticas.' },
]
const levels = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
const rainbow = ['red', 'orange', 'yellow', 'green', 'blue', 'violet']

export function ProfilePalettes() {
  const { toast } = useDemo()
  async function copy(token: string) {
    try { await navigator.clipboard.writeText(`var(${token})`); toast(`Copiado: var(${token})`) }
    catch { toast(`Use var(${token}) no CSS.`, 'info') }
  }
  return <section className="style-guide__section" aria-labelledby="full-palettes-heading">
    <div className="style-guide__section-heading"><div><p className="style-guide__eyebrow">Paletas completas</p><h2 id="full-palettes-heading">Cinco identidades. Um mesmo sistema.</h2></div><p>A cor-base de cada perfil vem das ilustrações do plano. As escalas 50–950 são derivações desta implementação para fundos, bordas, avatares e estados.</p></div>
    <div className="ds-profile-palettes">{profilePalettes.map(palette => {
      const profile = profiles.find(item => item.type === palette.id)!
      return <article className="ds-profile-palette" key={palette.id} data-profile={palette.id}>
        <header><div className="demo-row"><Avatar profile={profile} size="lg" /><div><h3>{palette.label}</h3><p>{palette.description}</p></div></div><button className="ds-copy-token" type="button" onClick={() => { void copy(palette.token) }}><Copy aria-hidden="true" /><span>{palette.id === 'lgbt' ? 'Espectro + apoio' : palette.hex}<code>{palette.token}</code></span></button></header>
        {palette.id === 'lgbt' && <div className="ds-spectrum">{rainbow.map(color => <button key={color} type="button" onClick={() => { void copy(`--color-profile-lgbt-${color}`) }} aria-label={`Copiar cor ${color} do espectro LGBT+`} style={{ background: `var(--color-profile-lgbt-${color})` }} />)}</div>}
        <div className="ds-ramp">{levels.map(level => <button key={level} type="button" aria-label={`Copiar --profile-${palette.id}-${level}`} onClick={() => { void copy(`--profile-${palette.id}-${level}`) }}><span style={{ background: `var(--profile-${palette.id}-${level})` }} /><strong>{level}</strong><code>{level === 500 ? 'Base' : level < 500 ? 'Claro' : 'Profundo'}</code></button>)}</div>
        <footer><ProfileChip type={palette.id} label={palette.label} selected /><Badge tone="brand">Texto + cor, sempre</Badge><code>var(--profile-{palette.id}-500)</code></footer>
      </article>
    })}</div>
    <p className="style-guide__caption">As cores identificam categorias visuais do produto. Nenhuma preferência selecionada nesta página é salva na conta.</p>
  </section>
}

const icons = [{ icon: House, name: 'Início' }, { icon: Users, name: 'Perfis' }, { icon: Heart, name: 'Curtir' }, { icon: MessageCircle, name: 'Mensagem' }, { icon: Bell, name: 'Notificação' }, { icon: Search, name: 'Buscar' }, { icon: MapPin, name: 'Local' }, { icon: CalendarDays, name: 'Evento' }, { icon: ShieldCheck, name: 'Verificação' }, { icon: LockKeyhole, name: 'Privado' }, { icon: CreditCard, name: 'Plano' }, { icon: Settings2, name: 'Ajustes' }, { icon: Camera, name: 'Câmera' }, { icon: Upload, name: 'Enviar' }, { icon: Image, name: 'Mídia' }, { icon: Flag, name: 'Denunciar' }, { icon: Bookmark, name: 'Salvar' }, { icon: Palette, name: 'Identidade' }, { icon: Menu, name: 'Menu' }, { icon: X, name: 'Fechar' }]
const typeScale = [
  { token: '--font-size-hero', label: 'Hero', sample: 'Conexões reais.' }, { token: '--font-size-page', label: 'Título de página', sample: 'Seu espaço começa aqui.' },
  { token: '--font-size-3xl', label: 'Título grande · 32px', sample: 'Uma boa conversa.' }, { token: '--font-size-2xl', label: 'Seção · 24px', sample: 'Novas possibilidades' },
  { token: '--font-size-xl', label: 'Subtítulo · 20px', sample: 'Cada pessoa tem seu ritmo.' }, { token: '--font-size-lg', label: 'Destaque · 18px', sample: 'Liberdade para ser você.' },
  { token: '--font-size-md', label: 'Corpo · 16px', sample: 'Texto principal confortável para leitura em todas as telas.' }, { token: '--font-size-sm', label: 'Rótulo · 14px', sample: 'Informações de apoio e controles.' }, { token: '--font-size-xs', label: 'Metadado · 12px', sample: 'Horário, legenda e informação secundária.' },
]

export function AdvancedComponents() {
  const { toast } = useDemo()
  const [modal, setModal] = useState<'dialog' | 'drawer' | null>(null)
  const [enabled, setEnabled] = useState(true)
  const [state, setState] = useState('success')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(new Set<string>())
  const [progress, setProgress] = useState(40)
  const [iconSize, setIconSize] = useState('md')
  const tableProfiles = profiles.slice((page - 1) * 3, page * 3)
  const toggleRow = (id: string) => setSelected(current => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next })
  return <>
    <section className="style-guide__section" aria-labelledby="ds-complete-type"><div className="style-guide__section-heading"><div><p className="style-guide__eyebrow">Escala tipográfica</p><h2 id="ds-complete-type">Do primeiro título ao menor detalhe.</h2></div><p>Inter local, quatro pesos e medidas em rem. Hero e título de página são fluidos; os tamanhos indicados consideram a base de 16px do navegador.</p></div>
      <div className="ds-type-list">{typeScale.map(({ token, label, sample }) => <div key={token}><span><strong>{label}</strong><code>{token}</code></span><p style={{ fontSize: `var(${token})` }}>{sample}</p></div>)}</div>
      <div className="ds-weights">{([400, 500, 600, 700] as const).map(weight => <div key={weight}><span style={{ fontWeight: weight }}>Aa</span><strong>Inter {weight}</strong><code>--font-weight-{({ 400: 'regular', 500: 'medium', 600: 'semibold', 700: 'bold' })[weight]}</code></div>)}</div>
    </section>
    <section className="style-guide__section" aria-labelledby="ds-identity-components"><div className="style-guide__section-heading"><div><p className="style-guide__eyebrow">Identidade e sinalização</p><h2 id="ds-identity-components">Avatares, selos e estados.</h2></div><p>Componentes conectados à mesma linguagem das telas de perfil, feed, radar e administração.</p></div>
      <div className="style-guide__controls-grid"><div className="style-guide__panel"><h3>Família de avatares</h3><div className="demo-row demo-wrap">{profilePalettes.map(item => <div className="ds-avatar-sample" key={item.id}><Avatar profile={profiles.find(profile => profile.type === item.id)!} size="lg" showStatus /><span>{item.label}</span></div>)}</div><div className="demo-row demo-wrap ds-space-top">{(['sm', 'md', 'lg', 'xl'] as const).map(size => <Avatar key={size} profile={profiles[0]!} size={size} />)}</div></div>
        <div className="style-guide__panel"><h3>Selos e retorno semântico</h3><div className="demo-row demo-wrap"><Badge tone="success"><ShieldCheck />Verificado</Badge><Badge tone="brand">Premium</Badge><Badge tone="warning">Em análise</Badge><Badge tone="danger">Suspenso</Badge><Badge>Gratuito</Badge></div><div className="demo-stack ds-space-top"><p className="demo-alert">Uma mensagem de orientação com contexto.</p><p className="demo-alert demo-alert--warning">Sua assinatura está próxima de expirar.</p><p className="demo-alert demo-alert--danger">Não foi possível concluir. Tente novamente.</p></div></div></div>
    </section>
    <section className="style-guide__section" aria-labelledby="ds-inputs"><div className="style-guide__section-heading"><div><p className="style-guide__eyebrow">Formulários completos</p><h2 id="ds-inputs">Escolhas claras, retorno imediato.</h2></div><p>Campos, seleção, áreas de texto e preferências. Exemplos isolados, sem envio ao servidor.</p></div>
      <div className="style-guide__controls-grid"><div className="style-guide__panel demo-form"><label>Cidade<select defaultValue="jf"><option value="jf">Juiz de Fora, MG</option><option>Belo Horizonte, MG</option><option>Petrópolis, RJ</option></select></label><label>Data do encontro<input type="date" defaultValue="2026-12-12" /></label><label>Apresentação<textarea placeholder="Conte um pouco sobre você…" maxLength={280} /></label><label><input type="checkbox" />Receber novidades da comunidade</label><fieldset className="ds-fieldset"><legend>Visibilidade do exemplo</legend><label><input type="radio" name="ds-visibility" defaultChecked />Todos</label><label><input type="radio" name="ds-visibility" />Apenas conexões</label></fieldset></div>
        <div className="style-guide__panel"><TextField id="ds-search" label="Busca com ação" type="search" placeholder="Buscar uma conexão" trailing={<button type="button" aria-label="Executar busca de exemplo" onClick={() => toast('Busca de exemplo acionada.', 'info')}><Search /></button>} /><Toggle label="Notificações de exemplo" description="Clique para alternar o estado do controle." checked={enabled} onChange={setEnabled} /><div className="ds-space-top"><label className="demo-field" htmlFor="ds-progress">Progresso de envio ilustrativo</label><progress id="ds-progress" max={100} value={progress} /><p className="demo-muted">{progress}% · nenhuma mídia está sendo enviada</p><Button variant="secondary" size="sm" onClick={() => setProgress(value => value >= 100 ? 0 : value + 20)}>{progress >= 100 ? 'Reiniciar exemplo' : 'Avançar exemplo'}</Button></div></div></div>
    </section>
    <section className="style-guide__section" aria-labelledby="ds-overlays"><div className="style-guide__section-heading"><div><p className="style-guide__eyebrow">Diálogos e feedback</p><h2 id="ds-overlays">Interações com começo e retorno.</h2></div><p>Modal, painel lateral, aviso temporário, vazio, carregamento e recuperação de erro.</p></div>
      <div className="style-guide__panel"><div className="demo-row demo-wrap"><Button onClick={() => setModal('dialog')}>Abrir modal</Button><Button variant="secondary" onClick={() => setModal('drawer')}>Abrir painel lateral</Button><Button variant="ghost" onClick={() => toast('Preferência de demonstração atualizada.')}>Mostrar toast</Button></div></div>
      <div className="style-guide__panel ds-space-top"><Tabs items={[{ id: 'success', label: 'Sucesso' }, { id: 'empty', label: 'Vazio' }, { id: 'loading', label: 'Carregando' }, { id: 'error', label: 'Erro' }]} value={state} onChange={setState} ariaLabel="Estado de demonstração" />
        {state === 'success' && <div className="demo-empty"><span><Check /></span><h3>Tudo pronto para continuar.</h3><p>Uma confirmação clara explica o resultado da ação.</p><Badge tone="success">Concluído</Badge></div>}
        {state === 'empty' && <EmptyState title="As próximas conexões estão por vir." description="Um estado vazio orienta a próxima ação sem deixar a pessoa sem saída." action={<Button onClick={() => setState('success')}>Explorar exemplo</Button>} />}
        {state === 'loading' && <div className="demo-stack" aria-label="Exemplo de carregamento"><div className="demo-skeleton ds-skeleton-cover" /><span className="demo-skeleton" /><span className="demo-skeleton" /><p className="demo-muted">Carregando exemplo…</p></div>}
        {state === 'error' && <EmptyState title="Algo não saiu como esperado." description="Preserve o contexto e ofereça uma nova tentativa." action={<Button onClick={() => setState('success')}>Tentar novamente</Button>} />}
      </div>
    </section>
    <section className="style-guide__section" aria-labelledby="ds-data"><div className="style-guide__section-heading"><div><p className="style-guide__eyebrow">Dados e navegação</p><h2 id="ds-data">Listas que ajudam a decidir.</h2></div><p>Tabela, seleção e paginação se repetem nas áreas administrativas e de gerenciamento.</p></div>
      <div className="style-guide__panel"><nav className="ds-breadcrumb" aria-label="Caminho de exemplo"><Link to="/telas">Projeto</Link><span>/</span><span aria-current="page">Design system</span></nav><div className="demo-table-scroll"><table className="demo-table"><thead><tr><th><span className="demo-sr-only">Selecionar</span></th><th>Perfil</th><th>Tipo</th><th>Estado</th></tr></thead><tbody>{tableProfiles.map(profile => <tr key={profile.id}><td><input aria-label={`Selecionar ${profile.name}`} type="checkbox" checked={selected.has(profile.id)} onChange={() => toggleRow(profile.id)} /></td><td><span className="demo-row"><Avatar profile={profile} size="sm" />{profile.name}</span></td><td><ProfileChip type={profile.type} label={profilePalettes.find(item => item.id === profile.type)!.label} /></td><td><Badge tone={profile.verified ? 'success' : 'warning'}>{profile.verified ? 'Verificado' : 'Em análise'}</Badge></td></tr>)}</tbody></table></div><div className="demo-pagination"><span>{selected.size} selecionados · página {page} de {Math.ceil(profiles.length / 3)}</span><div className="demo-row"><Button size="sm" variant="secondary" disabled={page === 1} onClick={() => setPage(value => value - 1)}>Anterior</Button><Button size="sm" variant="secondary" disabled={page === Math.ceil(profiles.length / 3)} onClick={() => setPage(value => value + 1)}>Próxima</Button></div></div></div>
    </section>
    <section className="style-guide__section" aria-labelledby="ds-icons"><div className="style-guide__section-heading"><div><p className="style-guide__eyebrow">Iconografia</p><h2 id="ds-icons">Um traço consistente.</h2></div><p>Lucide, traço de 2px e ícones acompanhados de rótulo ou nome acessível. Alvos de interação permanecem com pelo menos 44px.</p></div><Tabs items={[{ id: 'sm', label: '16px' }, { id: 'md', label: '20px' }, { id: 'lg', label: '24px' }]} value={iconSize} onChange={setIconSize} ariaLabel="Tamanho do ícone" /><div className={`ds-icon-grid ds-icon-grid--${iconSize}`}>{icons.map(({ icon: Icon, name }) => <div key={name}><Icon aria-hidden="true" /><span>{name}</span></div>)}</div></section>
    <section className="style-guide__section"><div className="style-guide__section-heading"><div><p className="style-guide__eyebrow">Aplicação real</p><h2>Do componente à experiência.</h2></div><p>O mesmo card aparece em busca, sugestões e relações. A identidade muda por perfil, mantendo estrutura e ações.</p></div><div className="demo-grid">{[profiles[1]!, profiles[2]!, profiles[3]!].map(profile => <ProfileCard key={profile.id} profile={profile} />)}</div><div className="demo-row demo-wrap ds-space-top"><ButtonLink to="/telas">Explorar todas as telas</ButtonLink><ButtonLink variant="secondary" to="/app/feed">Ver no aplicativo</ButtonLink></div></section>
    {modal && <Modal title={modal === 'drawer' ? 'Painel lateral de exemplo' : 'Confirmar preferência'} variant={modal} onClose={() => setModal(null)} footer={<><Button variant="secondary" onClick={() => setModal(null)}>Cancelar</Button><Button onClick={() => { setModal(null); toast('Preferência de exemplo confirmada.') }}>Confirmar exemplo</Button></>}><div className="demo-stack"><p>Uma janela mantém o contexto e oferece ações claras. Escape e o botão fechar encerram o exemplo.</p><TextField id="ds-modal-name" label="Nome da preferência" defaultValue="Minhas conexões" /><p className="demo-alert"><Info aria-hidden="true" />Este exemplo não modifica sua conta.</p></div></Modal>}
  </>
}

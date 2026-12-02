import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  Bell, CalendarDays, Check, CheckCheck, Clock3, CreditCard, Crown, Download,
  Heart, ImagePlus, LockKeyhole, MapPin, MessageCircle, MoreHorizontal,
  ReceiptText, Search, Send, ShieldCheck, Ticket, Users, X,
} from 'lucide-react'
import { Button, ButtonLink, TextField } from '../../components/ui'
import { conversations, currentProfile, events, notifications, profiles } from '../data'
import { useDemo } from '../DemoContext'
import { Avatar, Badge, EmptyState, MediaArt, Modal, PageHeading, Panel, Tabs } from '../ui'
import '../styles/commerce.css'

const money = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
const formatDate = (value: string) => {
  const date = new Date(`${value.slice(0, 10)}T12:00:00`)
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(date) : value
}

interface ChatMessage { id: string; own: boolean; text: string; image?: boolean; read?: boolean }

export function MessagesPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState('')
  const [messageMap, setMessageMap] = useState<Record<string, ChatMessage[]>>({})
  const [blocked, setBlocked] = useState(params.get('estado') === 'bloqueado')
  const [typing, setTyping] = useState(false)
  const [reporting, setReporting] = useState(false)
  const { toast } = useDemo()
  const selectedId = id ?? conversations[0]?.id ?? currentProfile.id
  const selected = profiles.find((profile) => profile.id === selectedId) ?? currentProfile
  if (id && !profiles.some((profile) => profile.id === id)) return <EmptyState title="Conversa de exemplo não encontrada." description="Escolha uma conexão da sua lista para continuar." action={<ButtonLink to="/app/mensagens">Ver conversas</ButtonLink>} />
  const initial: ChatMessage[] = [
    { id: 'intro-1', own: false, text: 'Oi! Que bom encontrar vocês por aqui. Tudo bem?' },
    { id: 'intro-2', own: true, text: 'Tudo ótimo! Também gostamos muito do seu perfil.', read: true },
    { id: 'intro-3', own: false, text: 'Adorei a afinidade! Vocês vão ao encontro da Casa Aurora?' },
  ]
  const messages = messageMap[selectedId] ?? initial
  const visible = conversations.filter((conversation) => {
    const person = profiles.find((profile) => profile.id === conversation.profileId)
    return person?.name.toLowerCase().includes(query.toLowerCase())
  })

  function appendMessage(image = false) {
    const text = draft.trim()
    if ((!text && !image) || blocked) return
    const message: ChatMessage = { id: `message-${Date.now()}`, own: true, text: image ? 'Uma imagem ilustrativa para a conversa.' : text, image, read: false }
    setMessageMap((previous) => ({ ...previous, [selectedId]: [...messages, message] }))
    setDraft('')
  }

  return <div className="commerce-page">
    <PageHeading eyebrow="Conexões em conversa" title="Mensagens" description="Boas conversas têm espaço para acontecer. Todas as mensagens desta demonstração são fictícias." />
    <div className="chat-workspace">
      <aside className="chat-inbox">
        <div className="chat-inbox-heading"><h2>Conversas</h2><Badge tone="brand">{conversations.length}</Badge></div>
        <TextField id="chat-search" label="Buscar conversa" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nome de um perfil" trailing={<Search aria-hidden="true" />} />
        <nav className="chat-conversations" aria-label="Conversas">
          {visible.map((conversation) => {
            const person = profiles.find((profile) => profile.id === conversation.profileId) ?? currentProfile
            return <Link key={conversation.id} to={`/app/mensagens/${conversation.id}`} className={`chat-contact${conversation.id === selectedId ? ' is-active' : ''}`}>
              <Avatar profile={person} showStatus /><span className="chat-contact-copy"><strong>{person.name}</strong><span>{conversation.lastMessage}</span></span>
              <span className="chat-contact-meta"><small>{conversation.time}</small>{conversation.unread > 0 && <span className="chat-unread">{conversation.unread}</span>}</span>
            </Link>
          })}
          {visible.length === 0 && <p className="demo-muted">Nenhuma conversa com esse nome.</p>}
        </nav>
      </aside>
      <section className="chat-thread" aria-label={`Conversa com ${selected.name}`}>
        <header className="chat-thread-header"><Link to={`/app/perfis/${selected.id}`} className="chat-thread-person"><Avatar profile={selected} showStatus /><span><strong>{selected.name}</strong><small>{selected.online ? 'Online agora' : 'Visto recentemente'} · {selected.city}</small></span></Link>
          <Button variant="ghost" size="sm" onClick={() => setReporting(true)} aria-label="Opções e denúncia da conversa"><MoreHorizontal /></Button>
        </header>
        <div className="chat-demo-controls"><Button size="sm" variant="ghost" onClick={() => setBlocked(!blocked)}><LockKeyhole />{blocked ? 'Visualizar histórico liberado' : 'Visualizar histórico bloqueado'}</Button><Button size="sm" variant="ghost" onClick={() => setTyping(!typing)}>{typing ? 'Parar indicador' : 'Simular digitando'}</Button></div>
        {blocked ? <div className="chat-locked"><LockKeyhole /><h2>As conversas continuam aqui.</h2><p>Quando a assinatura expira e o perfil retorna ao gratuito, o histórico anterior fica bloqueado. Renove para retomar suas conexões.</p><ButtonLink to="/app/planos">Conhecer Premium</ButtonLink><small>Estado ilustrativo de assinatura expirada.</small></div> : <>
          <div className="chat-message-list" aria-live="polite" aria-relevant="additions"><span className="chat-day">Hoje · conversa ilustrativa</span>{messages.map((message) => <div className={`chat-bubble${message.own ? ' chat-bubble-own' : ''}`} key={message.id}>{message.image && <MediaArt art="sunset" label="Imagem ilustrativa compartilhada" />}<p>{message.text}</p><small>Agora {message.own && (message.read ? <CheckCheck aria-label="Lido" /> : <Check aria-label="Enviado" />)}</small></div>)}{typing && <div className="chat-typing" role="status"><span /><span /><span /><small>{selected.name} está digitando…</small></div>}</div>
          <form className="chat-composer" onSubmit={(event) => { event.preventDefault(); appendMessage() }}><Button size="sm" variant="ghost" onClick={() => appendMessage(true)} aria-label="Enviar imagem ilustrativa"><ImagePlus /></Button><label className="commerce-sr-only" htmlFor="chat-message">Sua mensagem</label><input id="chat-message" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Escreva uma mensagem…" maxLength={2000} autoComplete="off" /><Button type="submit" size="sm" disabled={!draft.trim()} aria-label="Enviar mensagem"><Send /></Button></form>
          <div className="chat-footer"><span><ShieldCheck /> Respeito e consentimento em cada conversa.</span><button type="button" onClick={() => { setMessageMap((previous) => ({ ...previous, [selectedId]: messages.map((message) => ({ ...message, read: true })) })); toast('Leitura simulada nesta conversa.') }}>Simular leitura</button></div>
        </>}
      </section>
    </div>
    {reporting && <Modal title="Cuidar da sua experiência" onClose={() => setReporting(false)} footer={<><Button variant="secondary" onClick={() => setReporting(false)}>Voltar à conversa</Button><Button onClick={() => { setReporting(false); toast('Denúncia demonstrativa registrada nesta tela.') }}>Simular denúncia</Button></>}><p className="demo-muted">Nenhuma mensagem ou denúncia será enviada. Este é o estado visual do fluxo de proteção.</p><label className="commerce-field">Motivo<select defaultValue="respeito"><option value="respeito">Falta de respeito ou assédio</option><option>Conteúdo inadequado</option><option>Perfil suspeito</option><option>Outro motivo</option></select></label><label className="commerce-field">O que aconteceu?<textarea rows={3} placeholder="Descreva o exemplo sem incluir dados pessoais reais." /></label></Modal>}
  </div>
}

export function NotificationsPage() {
  const [filter, setFilter] = useState('all')
  const { readNotifications, markNotificationRead, markNotificationsRead, toast } = useDemo()
  const isRead = (item: typeof notifications[number]) => item.read || readNotifications.has(item.id)
  const unreadCount = notifications.filter((item) => !isRead(item)).length
  const visible = notifications.filter((item) => filter === 'all' || (filter === 'unread' ? !isRead(item) : item.type === filter))
  return <div className="commerce-page"><PageHeading eyebrow="Tudo em um lugar" title="Notificações" description="Acompanhe conexões, eventos e novidades da sua conta." actions={<Button variant="secondary" size="sm" onClick={() => { markNotificationsRead(); toast('Todas as notificações de exemplo foram marcadas como lidas.') }}><CheckCheck />Marcar todas como lidas</Button>} />
    <Tabs ariaLabel="Filtrar notificações" value={filter} onChange={setFilter} items={[{ id: 'all', label: 'Todas' }, { id: 'unread', label: 'Não lidas', count: unreadCount }, { id: 'social', label: 'Conexões' }, { id: 'events', label: 'Eventos' }, { id: 'security', label: 'Segurança' }, { id: 'billing', label: 'Assinatura' }]} />
    <Panel><div className="commerce-notifications">{visible.map((item) => <article key={item.id} className={`commerce-notification${isRead(item) ? '' : ' is-unread'}`}><span className={`commerce-notification-icon commerce-notification-${item.type}`}>{item.type === 'events' ? <CalendarDays /> : item.type === 'billing' ? <Crown /> : item.type === 'security' ? <ShieldCheck /> : <Heart />}</span><div><h2>{item.title}</h2><p>{item.description}</p><small>{item.time}</small></div><Button size="sm" variant="ghost" disabled={isRead(item)} onClick={() => markNotificationRead(item.id)} aria-label={`Marcar ${item.title} como lida`}><Check /></Button></article>)}</div>{visible.length === 0 && <EmptyState title="Tudo em dia por aqui." description="Não há notificações neste filtro. Novas conexões aparecerão aqui." />}</Panel>
    <div className="commerce-preference-link"><Bell /><p>Escolha o que chega até você.</p><ButtonLink to="/app/configuracoes/notificacoes" variant="ghost" size="sm">Preferências de notificações</ButtonLink></div>
  </div>
}

const premiumFeatures = ['Acesso sem o limite diário de 5 minutos', 'Histórico completo de conversas', 'Radar e busca para novas afinidades', 'Álbum privado com controle de acesso', 'Participação em eventos e conexões']

export function PlansPage() {
  const [period, setPeriod] = useState('30')
  return <div className="commerce-page"><PageHeading eyebrow="Mais tempo para se conectar" title="O seu ritmo. O seu plano." description="Explore as opções e os estados de assinatura. Todos os valores são ilustrativos, sem cobrança real." />
    <div className="billing-cycle"><Tabs ariaLabel="Duração da assinatura" value={period} onChange={setPeriod} items={[{ id: '30', label: '30 dias' }, { id: '90', label: '90 dias' }]} /><Badge tone="brand">Valores de demonstração</Badge></div>
    <div className="billing-plans"><Panel className="billing-plan"><span className="billing-plan-icon"><Clock3 /></span><h2>Para começar</h2><p className="demo-muted">Conheça a comunidade no seu tempo.</p><p className="billing-price">Gratuito</p><ul><li><Check />5 minutos de acesso a cada 24 horas</li><li><Check />Perfil e primeiras conexões</li><li><Check />Conheça pessoas e eventos</li></ul><ButtonLink to="/app/acesso-limitado" variant="secondary">Ver experiência gratuita</ButtonLink><small>O contador é representado visualmente neste protótipo.</small></Panel>
      <Panel className="billing-plan billing-plan-featured"><div className="billing-plan-top"><span className="billing-plan-icon"><Crown /></span><Badge tone="brand">Seu espaço, sem pressa</Badge></div><h2>Premium</h2><p className="demo-muted">Mais liberdade para deixar as conversas acontecerem.</p><p className="billing-price">{money(period === '90' ? 79.9 : 29.9)}<span> / {period} dias</span></p><ul>{premiumFeatures.map((feature) => <li key={feature}><Check />{feature}</li>)}</ul><ButtonLink to={`/app/checkout?periodo=${period}`}>Experimentar checkout</ButtonLink><small>Preço demonstrativo. Não há contratação ou pagamento.</small></Panel></div>
    <Panel className="billing-assurance"><ShieldCheck /><div><h2>Você no controle da assinatura.</h2><p>Consulte recibos, preferências e cancelamento na área de assinatura. Os fluxos abaixo são apenas visuais.</p></div><ButtonLink to="/app/assinatura" variant="ghost">Gerenciar assinatura</ButtonLink></Panel>
    <div className="billing-state-links"><ButtonLink to="/app/acesso-limitado" variant="ghost" size="sm">Limite diário</ButtonLink><ButtonLink to="/app/conta-expirada" variant="ghost" size="sm">Assinatura expirada</ButtonLink><ButtonLink to="/app/pagamentos" variant="ghost" size="sm">Histórico e recibos</ButtonLink></div>
  </div>
}

export function CheckoutPage() {
  const [params] = useSearchParams()
  const period = params.get('periodo') === '90' ? 90 : 30
  const [method, setMethod] = useState('pix')
  const [coupon, setCoupon] = useState('')
  const [discount, setDiscount] = useState(false)
  const [couponError, setCouponError] = useState('')
  const [status, setStatus] = useState<'pending' | 'paid' | 'failed'>('pending')
  const { toast } = useDemo()
  const price = period === 90 ? 79.9 : 29.9
  const total = discount ? price * .9 : price
  if (status === 'paid') return <div className="commerce-page"><PageHeading eyebrow="Checkout · demonstração" title="Um novo tempo para suas conexões." /><Panel className="billing-result"><span className="billing-result-icon"><Check /></span><Badge tone="success">Pagamento simulado</Badge><h2>Premium ativado neste exemplo.</h2><p>Nenhum pagamento foi realizado. Você acabou de visualizar a confirmação de uma assinatura de {period} dias.</p><div className="demo-row"><ButtonLink to="/app/feed">Explorar o feed</ButtonLink><ButtonLink to="/app/pagamentos/DEMO-1201" variant="secondary">Ver recibo de exemplo</ButtonLink></div><Button variant="ghost" size="sm" onClick={() => setStatus('pending')}>Voltar ao checkout</Button></Panel></div>
  return <div className="commerce-page"><PageHeading eyebrow="Premium · checkout de exemplo" title="Mais possibilidades à sua espera." description="Uma demonstração do fluxo de pagamento. Não insira informações financeiras reais: nada será cobrado ou contratado." />
    <div className="billing-checkout"><Panel><h2>Como prefere continuar?</h2><Tabs ariaLabel="Forma de pagamento demonstrativa" value={method} onChange={(value) => { setMethod(value); setStatus('pending') }} items={[{ id: 'pix', label: 'Pix de exemplo' }, { id: 'card', label: 'Cartão de teste' }]} />
      {status === 'failed' && <div className="demo-alert billing-payment-error" role="alert"><X /><div><strong>Não foi possível confirmar este exemplo.</strong><p>Esse é um estado de falha simulado. Tente novamente para visualizar o fluxo de sucesso.</p></div></div>}
      {method === 'pix' ? <div className="billing-pix"><div className="billing-pix-art" aria-hidden="true">{Array.from({ length: 49 }, (_, index) => <span key={index} className={(index * 7 + index % 4) % 3 === 0 ? 'is-filled' : ''} />)}<strong>DEMO</strong></div><h3>Aguardando confirmação de exemplo</h3><p>Amostra visual. Não é um QR Code nem uma chave Pix pagável.</p><Badge tone="warning"><Clock3 /> Expiração ilustrativa: 15 minutos</Badge></div> : <div className="billing-card-method"><div className="billing-test-card"><CreditCard /><span>Cartão de teste</span><strong>•••• •••• •••• 4242</strong><small>EXEMPLO · SEM COBRANÇA</small></div><div className="demo-grid"><TextField id="test-card-owner" label="Identificação do exemplo" value="Pessoa de demonstração" readOnly /><TextField id="test-card-expiry" label="Validade fictícia" value="12 / 2030" readOnly /></div><p className="demo-muted">Não solicitamos número, CVV ou dados de cartão real nesta tela.</p></div>}
      <div className="billing-payment-actions"><Button onClick={() => { setStatus('paid'); toast('Confirmação de pagamento exibida. Não houve cobrança.') }}><Check />Simular pagamento aprovado</Button><Button variant="ghost" onClick={() => setStatus('failed')}>Visualizar falha no pagamento</Button></div>
    </Panel><aside><Panel className="billing-summary"><div className="demo-row"><Crown /><Badge tone="brand">Premium</Badge></div><h2>Resumo do exemplo</h2><dl><div><dt>Duração</dt><dd>{period} dias</dd></div><div><dt>Plano ilustrativo</dt><dd>{money(price)}</dd></div>{discount && <div><dt>Desconto DEMO10</dt><dd>− {money(price * .1)}</dd></div>}<div className="billing-total"><dt>Total ilustrativo</dt><dd>{money(total)}</dd></div></dl><div className="billing-coupon"><TextField id="checkout-coupon" label="Cupom de exemplo" placeholder="Experimente DEMO10" value={coupon} onChange={(event) => { setCoupon(event.target.value); setCouponError('') }} error={couponError} /><Button variant="secondary" size="sm" onClick={() => { if (coupon.trim().toUpperCase() === 'DEMO10') { setDiscount(true); setCouponError(''); toast('Cupom demonstrativo de 10% aplicado.') } else setCouponError('Use DEMO10 para visualizar um desconto.') }}>Aplicar</Button></div><small>Valores definidos apenas para demonstrar a interface. O planejamento não fixa preços.</small></Panel><div className="billing-summary-note"><LockKeyhole /><p>Fluxo visual sem gateway, transferência ou contratação.</p></div></aside></div>
  </div>
}

export function SubscriptionPage() {
  const [cancelModal, setCancelModal] = useState(false)
  const [cancelled, setCancelled] = useState(false)
  const [refundModal, setRefundModal] = useState(false)
  const [refunded, setRefunded] = useState(false)
  const { toast } = useDemo()
  return <div className="commerce-page"><PageHeading eyebrow="Seu plano" title="Assinatura e benefícios" description="Um exemplo de gestão da assinatura, com todos os controles no mesmo lugar." actions={<ButtonLink to="/app/pagamentos" variant="secondary"><ReceiptText />Histórico e recibos</ButtonLink>} />
    <Panel className="billing-subscription"><div className="billing-subscription-main"><span className="billing-plan-icon"><Crown /></span><div><Badge tone={cancelled ? 'warning' : 'success'}>{cancelled ? 'Renovação cancelada · exemplo' : 'Assinatura ativa · exemplo'}</Badge><h2>Premium · 30 dias</h2><p>{cancelled ? 'O acesso continua até o fim do período ilustrado, sem nova renovação.' : 'Mais tempo para descobrir pessoas, conversar e se conectar.'}</p></div></div><div className="billing-subscription-data"><span>Próxima renovação<strong>{cancelled ? 'Não programada' : '01 de janeiro de 2027'}</strong></span><span>Valor ilustrativo<strong>{money(29.9)}</strong></span><span>Método de exemplo<strong>Cartão •••• 4242</strong></span></div></Panel>
    <div className="demo-grid"><Panel><h2>Seus benefícios</h2><ul className="billing-benefit-list">{premiumFeatures.map((feature) => <li key={feature}><Check />{feature}</li>)}</ul><ButtonLink to="/app/planos" variant="secondary">Comparar planos</ButtonLink></Panel><Panel><h2>Você escolhe como continuar.</h2><p className="demo-muted">Altere a renovação ou conheça o fluxo de solicitação de reembolso. Todas as ações ficam apenas nesta demonstração.</p><div className="billing-manage-actions"><Button variant="secondary" onClick={() => { if (cancelled) { setCancelled(false); toast('Renovação reativada apenas no exemplo.') } else setCancelModal(true) }}>{cancelled ? 'Reativar renovação de exemplo' : 'Cancelar renovação'}</Button><Button variant="ghost" onClick={() => setRefundModal(true)}>{refunded ? 'Ver solicitação de exemplo' : 'Solicitar reembolso de exemplo'}</Button><ButtonLink to="/app/checkout" variant="ghost">Trocar forma de pagamento</ButtonLink></div>{refunded && <p className="billing-inline-success"><Check />Solicitação demonstrativa em análise.</p>}</Panel></div>
    <Panel className="billing-assurance"><Clock3 /><div><h2>O que acontece ao expirar?</h2><p>O planejamento prevê retorno ao gratuito e bloqueio do histórico após 30 dias sem renovação, além de avisos antes da exclusão após 3 meses.</p></div><ButtonLink to="/app/conta-expirada" variant="ghost">Visualizar os estados</ButtonLink></Panel>
    {cancelModal && <Modal title="Cancelar a renovação?" onClose={() => setCancelModal(false)} footer={<><Button variant="secondary" onClick={() => setCancelModal(false)}>Manter renovação</Button><Button onClick={() => { setCancelled(true); setCancelModal(false); toast('Cancelamento visual confirmado. Nenhuma assinatura real foi alterada.') }}>Confirmar no exemplo</Button></>}><p>Seu período de acesso ilustrativo continua até 01/01/2027. Depois, o perfil volta ao gratuito. Este botão não cancela nenhuma contratação real.</p><label className="commerce-field">O que poderia melhorar?<select defaultValue="prefer"><option value="prefer">Prefiro não informar</option><option>Vou dar um tempo</option><option>Preço e benefícios</option><option>Minha experiência no aplicativo</option></select></label></Modal>}
    {refundModal && <Modal title="Solicitação de reembolso · exemplo" onClose={() => setRefundModal(false)} footer={<><Button variant="secondary" onClick={() => setRefundModal(false)}>Voltar</Button><Button onClick={() => { setRefunded(true); setRefundModal(false); toast('Solicitação ilustrativa criada. Nenhuma transação foi efetuada.') }}>Simular solicitação</Button></>}><p>Pagamento demonstrativo DEMO-1201 · {money(29.9)}. Uma solicitação real dependerá da política aplicável, que será definida antes do lançamento.</p><label className="commerce-field">Motivo<select><option>Compra de exemplo duplicada</option><option>Não reconheço este exemplo</option><option>Outro motivo</option></select></label><label className="commerce-field">Observação<textarea rows={3} placeholder="Texto ilustrativo, sem dados financeiros ou pessoais reais." /></label></Modal>}
  </div>
}

const demoInvoices = [
  { id: 'DEMO-1201', date: '01/12/2026', title: 'Premium · 30 dias', total: 29.9, status: 'Pago', method: 'Cartão de teste •••• 4242' },
  { id: 'DEMO-1101', date: '01/11/2026', title: 'Premium · 30 dias', total: 29.9, status: 'Pago', method: 'Pix de exemplo' },
  { id: 'DEMO-1001', date: '01/10/2026', title: 'Premium · 30 dias', total: 29.9, status: 'Reembolsado', method: 'Cartão de teste •••• 4242' },
]

export function PaymentsPage() {
  const [filter, setFilter] = useState('all')
  const visible = demoInvoices.filter((invoice) => filter === 'all' || invoice.status === filter)
  return <div className="commerce-page"><PageHeading eyebrow="Controle da assinatura" title="Pagamentos e recibos" description="Histórico fictício para visualizar os estados e os comprovantes. Nenhum pagamento foi realizado." actions={<ButtonLink to="/app/assinatura" variant="secondary">Minha assinatura</ButtonLink>} /><Tabs ariaLabel="Filtrar pagamentos" value={filter} onChange={setFilter} items={[{ id: 'all', label: 'Todos' }, { id: 'Pago', label: 'Pagos' }, { id: 'Reembolsado', label: 'Reembolsados' }]} /><Panel><div className="commerce-table-wrap"><table className="commerce-table"><thead><tr><th>Referência</th><th>Descrição</th><th>Valor ilustrativo</th><th>Situação</th><th>Recibo</th></tr></thead><tbody>{visible.map((invoice) => <tr key={invoice.id}><td><strong>{invoice.date}</strong><small>{invoice.id}</small></td><td>{invoice.title}<small>{invoice.method}</small></td><td>{money(invoice.total)}</td><td><Badge tone={invoice.status === 'Pago' ? 'success' : 'neutral'}>{invoice.status}</Badge></td><td><ButtonLink to={`/app/pagamentos/${invoice.id}`} variant="ghost" size="sm">Ver recibo</ButtonLink></td></tr>)}</tbody></table></div></Panel></div>
}

export function ReceiptPage() {
  const { id } = useParams()
  const invoice = demoInvoices.find((item) => item.id === id)
  const { toast } = useDemo()
  if (!invoice) return <EmptyState title="Recibo de exemplo não encontrado." description="Escolha um item do histórico ilustrativo." action={<ButtonLink to="/app/pagamentos">Voltar ao histórico</ButtonLink>} />
  function download() {
    if (!invoice) return
    const content = `TWOORMORE — RECIBO DEMONSTRATIVO\nSEM VALOR FISCAL OU FINANCEIRO\nReferência: ${invoice.id}\nData: ${invoice.date}\n${invoice.title}\nValor ilustrativo: ${money(invoice.total)}\nSituação: ${invoice.status}\nNenhuma cobrança foi realizada.\n`
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = `recibo-${invoice.id.toLowerCase()}-demonstrativo.txt`; anchor.click(); URL.revokeObjectURL(url)
    toast('Recibo demonstrativo preparado para download.')
  }
  return <div className="commerce-page"><PageHeading eyebrow="Pagamentos" title="Recibo demonstrativo" description="Exemplo de comprovante, sem valor fiscal ou financeiro." actions={<ButtonLink to="/app/pagamentos" variant="ghost">Voltar ao histórico</ButtonLink>} /><Panel className="billing-receipt"><div className="billing-receipt-top"><span>TwoOrMore<span className="demo-muted">.</span></span><ReceiptText /></div><Badge tone="warning">SEM VALOR FISCAL · DEMONSTRAÇÃO</Badge><h2>{invoice.id}</h2><dl><div><dt>Descrição</dt><dd>{invoice.title}</dd></div><div><dt>Data do exemplo</dt><dd>{invoice.date}</dd></div><div><dt>Perfil ilustrativo</dt><dd>{currentProfile.name}</dd></div><div><dt>Método de exemplo</dt><dd>{invoice.method}</dd></div><div><dt>Situação</dt><dd>{invoice.status}</dd></div><div className="billing-total"><dt>Total ilustrativo</dt><dd>{money(invoice.total)}</dd></div></dl><p>Nenhuma cobrança, transferência ou contratação foi realizada. Este documento serve apenas para revisar o fluxo de interface.</p><Button variant="secondary" onClick={download}><Download />Baixar exemplo em texto</Button></Panel></div>
}

export function DailyLimitPage() {
  const [available, setAvailable] = useState(false)
  return <div className="commerce-page"><PageHeading eyebrow="Experiência gratuita" title={available ? 'Um tempo para descobrir.' : 'Sua pausa também faz parte.'} description="O plano gratuito do planejamento oferece 5 minutos de acesso a cada 24 horas." /><Panel className="billing-result"><span className="billing-result-icon"><Clock3 /></span><Badge tone={available ? 'success' : 'warning'}>{available ? 'Crédito diário disponível · exemplo' : 'Limite diário atingido · exemplo'}</Badge><div className="billing-countdown">{available ? '05:00' : '00:00'}<span>minutos disponíveis</span></div><div className="billing-progress" aria-label={available ? 'Tempo diário disponível' : 'Tempo diário utilizado'}><span style={{ width: available ? '100%' : '0%' }} /></div><h2>{available ? 'Explore no seu ritmo.' : 'Continue sem contar os minutos.'}</h2><p>{available ? 'Este contador é uma amostra visual, não uma restrição aplicada à navegação do protótipo.' : 'Volte no próximo período de 24 horas ou conheça as possibilidades do Premium.'}</p><div className="demo-row"><ButtonLink to="/app/planos"><Crown />Conhecer Premium</ButtonLink><ButtonLink to="/app/feed" variant="secondary">Voltar ao feed</ButtonLink></div><Button variant="ghost" size="sm" onClick={() => setAvailable(!available)}>{available ? 'Visualizar limite atingido' : 'Visualizar crédito disponível'}</Button></Panel></div>
}

export function ExpiredAccountPage() {
  const [stage, setStage] = useState('30')
  const [restored, setRestored] = useState(false)
  const { toast } = useDemo()
  const descriptions: Record<string, { label: string; title: string; description: string }> = {
    '30': { label: '30 dias sem renovar', title: 'Suas conexões esperam por você.', description: 'Neste estado do planejamento, o perfil retornou ao gratuito e o histórico anterior de mensagens ficou bloqueado.' },
    '7': { label: 'Aviso: faltam 7 dias', title: 'Vamos manter esse espaço aberto?', description: 'Após 3 meses sem continuidade, o planejamento prevê exclusão do perfil. Este é o primeiro aviso visual, sete dias antes.' },
    '1': { label: 'Aviso: falta 1 dia', title: 'Ainda dá tempo de continuar.', description: 'Este é o lembrete visual de um dia antes da exclusão programada. Nenhuma conta é apagada no protótipo.' },
  }
  const state = descriptions[stage] ?? descriptions['30']!
  return <div className="commerce-page"><PageHeading eyebrow="Ciclo da conta · demonstração" title="Cada etapa, uma escolha." description="Visualize os avisos de expiração, bloqueio de histórico e exclusão programada do planejamento." /><Tabs ariaLabel="Estado da conta" value={stage} onChange={(value) => { setStage(value); setRestored(false) }} items={[{ id: '30', label: 'Após 30 dias' }, { id: '7', label: 'Aviso de 7 dias' }, { id: '1', label: 'Aviso de 1 dia' }]} /><Panel className="billing-result"><span className="billing-result-icon"><Heart /></span><Badge tone={restored ? 'success' : stage === '1' ? 'danger' : 'warning'}>{restored ? 'Retorno simulado' : state.label}</Badge><h2>{restored ? 'Que bom continuar com você.' : state.title}</h2><p>{restored ? 'O aviso foi dispensado nesta demonstração. Nenhuma conta real foi alterada.' : state.description}</p><div className="demo-row"><ButtonLink to="/app/planos">Renovar assinatura de exemplo</ButtonLink><Button variant="secondary" onClick={() => { setRestored(true); toast('Retorno visual confirmado. Nenhum dado foi apagado.') }}>Simular retorno à conta</Button></div><ButtonLink to="/app/mensagens?estado=bloqueado" variant="ghost" size="sm">Visualizar histórico bloqueado</ButtonLink></Panel><Panel className="billing-assurance"><ShieldCheck /><div><h2>Informação antes de qualquer decisão.</h2><p>Os avisos reais, prazos definitivos e regras de recuperação dependem da política aprovada do produto. Aqui você pode revisar cada tela com segurança.</p></div><ButtonLink to="/app/configuracoes/dados" variant="ghost">Controles dos meus dados</ButtonLink></Panel></div>
}

export function EventsPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [city, setCity] = useState('all')
  const { joinedEvents, toggleEvent, toast } = useDemo()
  const categories = [...new Set(events.map((event) => event.category))]
  const cities = [...new Set(events.map((event) => event.city))]
  const visible = events.filter((event) => (category === 'all' || event.category === category) && (city === 'all' || event.city === city) && `${event.title} ${event.venue}`.toLowerCase().includes(query.toLowerCase()))
  return <div className="commerce-page"><PageHeading eyebrow="Encontros fora da tela" title="Agenda de novas conexões" description="Eventos ilustrativos para conhecer pessoas, celebrar afinidades e viver novas experiências." actions={<ButtonLink to="/app/profissional" variant="secondary"><Ticket />Área do organizador</ButtonLink>} /><div className="event-toolbar"><TextField id="events-query" label="Buscar evento" placeholder="Nome do evento ou local" value={query} onChange={(event) => setQuery(event.target.value)} trailing={<Search />} /><label className="commerce-field">Cidade<select value={city} onChange={(event) => setCity(event.target.value)}><option value="all">Todas as cidades</option>{cities.map((item) => <option key={item}>{item}</option>)}</select></label></div><Tabs ariaLabel="Categorias de eventos" value={category} onChange={setCategory} items={[{ id: 'all', label: 'Todos' }, ...categories.map((item) => ({ id: item, label: item }))]} />
    <div className="event-grid">{visible.map((event) => <Panel className="event-card" key={event.id}><Link to={`/app/eventos/${event.id}`} className="event-cover"><MediaArt art={event.art} label={event.category} /><span className="event-date"><CalendarDays />{formatDate(event.date)}</span></Link><div className="event-card-body"><div className="demo-row"><Badge tone="brand">{event.category}</Badge><small>{event.time}</small></div><h2><Link to={`/app/eventos/${event.id}`}>{event.title}</Link></h2><p><MapPin />{event.venue} · {event.city}</p><div className="event-card-attendance"><Users /><span>{event.attendees + (joinedEvents.has(event.id) ? 1 : 0)} presenças de exemplo</span></div><div className="event-card-actions"><Button variant={joinedEvents.has(event.id) ? 'secondary' : 'primary'} size="sm" onClick={() => { toggleEvent(event.id); toast(joinedEvents.has(event.id) ? 'Presença removida do exemplo.' : 'Sua presença foi adicionada ao exemplo.') }}>{joinedEvents.has(event.id) ? <><Check />Vou participar</> : 'Confirmar presença'}</Button><ButtonLink to={`/app/eventos/${event.id}`} variant="ghost" size="sm">Ver detalhes</ButtonLink></div></div></Panel>)}</div>
    {visible.length === 0 && <EmptyState title="Ainda não encontramos esse encontro." description="Experimente outra cidade, categoria ou nome." action={<Button variant="secondary" onClick={() => { setCategory('all'); setCity('all'); setQuery('') }}>Limpar filtros</Button>} />}
  </div>
}

export function EventDetailPage() {
  const { id } = useParams()
  const event = events.find((item) => item.id === id)
  const { joinedEvents, toggleEvent, following, toast } = useDemo()
  const [interest, setInterest] = useState(false)
  const [tab, setTab] = useState('about')
  if (!event) return <EmptyState title="Evento de exemplo não encontrado." description="Conheça os outros encontros disponíveis na agenda." action={<ButtonLink to="/app/eventos">Ver eventos</ButtonLink>} />
  const followed = profiles.filter((profile) => following.has(profile.id)).slice(0, 4)
  const confirmed = joinedEvents.has(event.id)
  return <div className="commerce-page"><PageHeading eyebrow="Agenda da comunidade" title={event.title} description={`${event.category} · ${event.city}`} actions={<ButtonLink to="/app/eventos" variant="ghost">Todos os eventos</ButtonLink>} /><div className="event-detail-cover"><MediaArt art={event.art} label={event.title} /><div><Badge tone="brand">Evento ilustrativo</Badge><span><CalendarDays />{formatDate(event.date)} · {event.time}</span></div></div><div className="event-detail-grid"><div className="demo-stack"><Tabs ariaLabel="Conteúdo do evento" value={tab} onChange={setTab} items={[{ id: 'about', label: 'Sobre o encontro' }, { id: 'people', label: 'Quem vai', count: event.attendees + (confirmed ? 1 : 0) }, { id: 'rules', label: 'Cuidados e regras' }]} /><Panel>{tab === 'about' ? <><h2>Um encontro para novas possibilidades.</h2><p className="event-detail-description">{event.description}</p><h3>O espaço</h3><p className="demo-muted">{event.venue} · {event.city}. O local e a programação são fictícios para esta demonstração.</p><Link to="/app/profissional" className="event-organizer"><span className="event-organizer-icon"><Crown /></span><span><strong>Casa Aurora</strong><small>Organizador PRO · perfil de exemplo</small></span><ShieldCheck /></Link></> : tab === 'people' ? <><h2>Boas conexões também vão.</h2><p className="demo-muted">Exemplo de perfis que você segue e que confirmaram presença.</p><div className="event-guest-list">{(followed.length ? followed : profiles.slice(1, 4)).map((profile) => <Link to={`/app/perfis/${profile.id}`} key={profile.id}><Avatar profile={profile} /><span><strong>{profile.name}</strong><small>{profile.city}</small></span><Badge tone="success">Vai</Badge></Link>)}</div></> : <><h2>Respeito faz parte do encontro.</h2><ul className="event-rules"><li><ShieldCheck />Participação exclusiva para maiores de 18 anos.</li><li><Heart />Consentimento e limites pessoais vêm em primeiro lugar.</li><li><ImagePlus />Fotografar ou compartilhar imagens depende de autorização.</li><li><Users />Siga as orientações da organização do evento.</li></ul><p className="demo-muted">Regras ilustrativas. Os termos reais do evento serão definidos por sua organização.</p></>}</Panel></div><aside className="demo-stack"><Panel className="event-attendance"><h2>Nos vemos por lá?</h2><p><CalendarDays />{formatDate(event.date)}</p><p><Clock3 />{event.time}</p><p><MapPin />{event.venue}</p><p className="demo-muted">{event.city}</p><Button onClick={() => { toggleEvent(event.id); toast(confirmed ? 'Confirmação removida do exemplo.' : 'Presença confirmada apenas na demonstração.') }} variant={confirmed ? 'secondary' : 'primary'}>{confirmed ? <><Check />Presença confirmada</> : 'Confirmar presença'}</Button><Button variant="ghost" onClick={() => { setInterest(!interest); toast(interest ? 'Interesse removido.' : 'Interesse marcado no exemplo.') }}>{interest ? 'Interesse marcado' : 'Talvez eu vá'}</Button><small>Esta ação não reserva ingresso ou acesso ao local.</small></Panel><Panel><h3>Vai acompanhado?</h3><p className="demo-muted">Compartilhe o interesse com suas conexões.</p><ButtonLink to="/app/mensagens" variant="ghost" size="sm"><MessageCircle />Abrir conversas</ButtonLink></Panel></aside></div></div>
}

export function ProfessionalPage() {
  const [tab, setTab] = useState('upcoming')
  const { toast } = useDemo()
  return <div className="commerce-page"><PageHeading eyebrow="Espaços que aproximam" title="Perfil profissional" description="Um exemplo de área para casas e organizadores de encontros." actions={<ButtonLink to="/app/eventos/novo"><CalendarDays />Criar evento</ButtonLink>} /><Panel className="event-professional"><div className="event-pro-cover"><MediaArt art="sunset" label="Casa Aurora" /></div><div className="event-pro-content"><span className="event-pro-avatar"><Crown /></span><div><div className="demo-row"><h2>Casa Aurora</h2><Badge tone="brand">PRO · exemplo</Badge></div><p><MapPin />Juiz de Fora, MG</p><p>Um espaço fictício para encontros com respeito, música e novas afinidades.</p></div><Button variant="secondary" onClick={() => toast('Perfil profissional compartilhado apenas como exemplo visual.')}>Compartilhar perfil</Button></div><div className="event-pro-metrics"><span><strong>{events.length}</strong>eventos de exemplo</span><span><strong>1,2 mil</strong>seguidores fictícios</span><span><strong><ShieldCheck /></strong>selo ilustrativo</span></div></Panel>
    <div className="event-management-heading"><h2>Seus eventos</h2><Tabs ariaLabel="Eventos do organizador" value={tab} onChange={setTab} items={[{ id: 'upcoming', label: 'Próximos' }, { id: 'review', label: 'Em análise' }, { id: 'past', label: 'Encerrados' }]} /></div>
    {tab === 'upcoming' ? <Panel><div className="event-management-list">{events.map((event) => <article key={event.id}><span className="event-management-date"><CalendarDays /><small>{formatDate(event.date)}</small></span><div><h3>{event.title}</h3><p>{event.venue} · {event.city}</p></div><Badge tone="success">Publicado · exemplo</Badge><ButtonLink to={`/app/eventos/${event.id}/editar`} variant="secondary" size="sm">Editar</ButtonLink><ButtonLink to={`/app/eventos/${event.id}`} variant="ghost" size="sm">Visualizar</ButtonLink></article>)}</div></Panel> : tab === 'review' ? <Panel><div className="event-review-state"><ShieldCheck /><div><h3>Encontro de boas-vindas · rascunho</h3><p>Exemplo de evento aguardando revisão. A aprovação não é real.</p></div><Badge tone="warning">Em análise</Badge><ButtonLink to="/app/eventos/novo" variant="ghost" size="sm">Revisar rascunho</ButtonLink></div></Panel> : <EmptyState title="Os encontros ficam na memória." description="Este estado reúne eventos encerrados. Ainda não há um evento passado nesta demonstração." action={<ButtonLink to="/app/eventos/novo">Planejar um novo encontro</ButtonLink>} />}
  </div>
}

export function EventEditorPage() {
  const { id } = useParams()
  if (id && !events.some((event) => event.id === id)) return <EmptyState title="Evento de exemplo não encontrado." description="Escolha um evento no perfil do organizador ou crie um rascunho local." action={<ButtonLink to="/app/profissional">Área do organizador</ButtonLink>} />
  return <EventEditorForm key={id ?? 'new-event'} id={id} />
}

function EventEditorForm({ id }: { id?: string }) {
  const existing = events.find((event) => event.id === id)
  const [title, setTitle] = useState(existing?.title ?? '')
  const [venue, setVenue] = useState(existing?.venue ?? '')
  const [city, setCity] = useState(existing?.city ?? 'Juiz de Fora, MG')
  const [date, setDate] = useState(existing?.date.slice(0, 10) ?? '2026-12-19')
  const [time, setTime] = useState(existing?.time ?? '21:00')
  const [category, setCategory] = useState(existing?.category ?? 'Encontro')
  const [description, setDescription] = useState(existing?.description ?? '')
  const [art, setArt] = useState<'violet' | 'sunset' | 'ocean'>(existing?.art ?? 'violet')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const { toast } = useDemo()

  function save(event: FormEvent) {
    event.preventDefault()
    if (!title.trim() || !venue.trim() || !city.trim() || !date || !time || description.trim().length < 20) { setError('Preencha nome, local, cidade, data e horário. A descrição precisa ter pelo menos 20 caracteres.'); return }
    setError(''); setSaved(true); toast('Rascunho de evento salvo apenas nesta tela.')
  }

  return <div className="commerce-page"><PageHeading eyebrow="Área do organizador" title={existing ? 'Cuidar dos detalhes faz diferença.' : 'Crie espaço para um novo encontro.'} description="Formulário demonstrativo de evento. Nada será publicado ou enviado para análise real." actions={<ButtonLink to="/app/profissional" variant="ghost">Voltar ao perfil PRO</ButtonLink>} />
    {saved ? <Panel className="event-saved"><Badge tone="warning">Rascunho local · exemplo</Badge><h2>{title}</h2><MediaArt art={art} label={title} /><p><CalendarDays />{formatDate(date)} · {time}</p><p><MapPin />{venue} · {city}</p><p>{description}</p><div className="demo-row"><Button variant="secondary" onClick={() => setSaved(false)}>Continuar editando</Button><ButtonLink to="/app/profissional">Voltar ao organizador</ButtonLink></div><small>Esse rascunho desaparece ao sair ou atualizar a página. Nenhum evento foi criado no servidor.</small></Panel> : <form className="event-editor" onSubmit={save} noValidate><div className="demo-stack"><Panel><h2>Sobre o encontro</h2><div className="demo-form"><TextField id="event-name" label="Nome do evento" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={100} placeholder="Um nome que convide a se conectar" required /><div className="demo-grid"><TextField id="event-date" label="Data" type="date" value={date} onChange={(event) => setDate(event.target.value)} required /><TextField id="event-time" label="Horário" type="time" value={time} onChange={(event) => setTime(event.target.value)} required /></div><label className="commerce-field">Categoria<select value={category} onChange={(event) => setCategory(event.target.value)}>{[...new Set(['Encontro', 'Festa', 'Experiência', ...events.map((item) => item.category)])].map((item) => <option key={item}>{item}</option>)}</select></label><label className="commerce-field">Descrição<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={5} maxLength={2000} placeholder="Conte a proposta, a programação e o que faz esse encontro especial." /></label></div></Panel><Panel><h2>Onde as conexões acontecem</h2><div className="demo-form"><TextField id="event-venue" label="Nome do espaço" value={venue} onChange={(event) => setVenue(event.target.value)} placeholder="Nome fictício do local" required /><TextField id="event-city" label="Cidade e estado" value={city} onChange={(event) => setCity(event.target.value)} required /><label className="commerce-field">Público do encontro<select defaultValue="all"><option value="all">Todos os tipos de perfil · maiores de 18 anos</option><option>Casais e convidados</option><option>Encontro de boas-vindas</option></select></label><TextField id="event-capacity" label="Capacidade ilustrativa" type="number" min={1} defaultValue="80" hint="Sem controle de ingressos ou venda nesta versão." /></div></Panel></div><aside className="demo-stack"><Panel><h2>Capa do evento</h2><div className="event-editor-cover"><MediaArt art={art} label={title || 'Seu próximo encontro'} /></div><Tabs ariaLabel="Selecionar capa ilustrativa" value={art} onChange={(value) => setArt(value as typeof art)} items={[{ id: 'violet', label: 'Violeta' }, { id: 'sunset', label: 'Aurora' }, { id: 'ocean', label: 'Oceano' }]} /><small className="demo-muted">Artes locais de exemplo. Nenhuma imagem é enviada.</small></Panel><Panel><h2>Antes de compartilhar</h2><ul className="event-rules"><li><Check />Confira data, local e programação.</li><li><Check />Escreva regras claras e respeitosas.</li><li><Check />Use apenas imagens autorizadas.</li></ul>{error && <p className="notice notice-error" role="alert">{error}</p>}<Button type="submit">Salvar rascunho demonstrativo</Button><p className="commerce-fine-print">Uma publicação real passará pelas regras de moderação do produto.</p></Panel></aside></form>}
  </div>
}

export const demoCommerceRoutes: { path: string; element: ReactNode }[] = [
  { path: '/app/mensagens', element: <MessagesPage /> },
  { path: '/app/mensagens/:id', element: <MessagesPage /> },
  { path: '/app/notificacoes', element: <NotificationsPage /> },
  { path: '/app/planos', element: <PlansPage /> },
  { path: '/app/checkout', element: <CheckoutPage /> },
  { path: '/app/assinatura', element: <SubscriptionPage /> },
  { path: '/app/pagamentos', element: <PaymentsPage /> },
  { path: '/app/pagamentos/:id', element: <ReceiptPage /> },
  { path: '/app/acesso-limitado', element: <DailyLimitPage /> },
  { path: '/app/conta-expirada', element: <ExpiredAccountPage /> },
  { path: '/app/eventos', element: <EventsPage /> },
  { path: '/app/eventos/:id', element: <EventDetailPage /> },
  { path: '/app/profissional', element: <ProfessionalPage /> },
  { path: '/app/eventos/novo', element: <EventEditorPage /> },
  { path: '/app/eventos/:id/editar', element: <EventEditorPage /> },
]

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, CircleAlert, FileText, Shield } from 'lucide-react'
import { Button, ButtonLink } from '../../components/ui'
import { EmptyState, PageHeading, Panel } from '../ui'

export function StatePage() {
  const { state = '404' } = useParams()
  const [retried, setRetried] = useState(false)
  useEffect(() => { setRetried(false) }, [state])
  const titles: Record<string, string> = { vazio: 'Espaço para novas histórias.', carregando: 'Preparando suas conexões.', erro: 'Vamos tentar de novo?', '404': 'Esse caminho ainda não existe.' }
  return <><PageHeading eyebrow="Estados da experiência" title={titles[state] ?? titles['404']!} description="Exemplos reutilizáveis de retorno da interface, sem depender do servidor." /><Panel>
    {state === 'carregando' ? <div className="demo-stack" aria-busy="true" aria-label="Exemplo visual de carregamento"><div className="demo-skeleton ds-skeleton-cover" /><span className="demo-skeleton" /><span className="demo-skeleton" /><span className="demo-skeleton" /><p className="demo-muted">Estado ilustrativo de carregamento. Nenhuma requisição está em andamento.</p><ButtonLink to="/app/feed">Ver estado carregado</ButtonLink></div>
      : retried ? <div className="demo-empty"><CheckCircle2 /><h2>Conexão restabelecida no exemplo.</h2><p>O conteúdo pode ser apresentado novamente.</p><ButtonLink to="/app/feed">Abrir feed</ButtonLink></div>
      : <EmptyState title={state === 'erro' ? 'Não foi possível carregar agora.' : state === 'vazio' ? 'Nada por aqui, por enquanto.' : 'Não encontramos essa página.'} description={state === 'erro' ? 'Sua navegação foi preservada. Tente novamente ou volte ao início.' : state === 'vazio' ? 'Explore novos perfis ou ajuste seus filtros para encontrar novas possibilidades.' : 'Você pode voltar para uma área conhecida ou explorar o catálogo do projeto.'} action={state === 'erro' ? <Button onClick={() => setRetried(true)}><CircleAlert />Tentar novamente</Button> : <ButtonLink to={state === 'vazio' ? '/app/busca' : '/telas'}>{state === 'vazio' ? 'Descobrir perfis' : 'Explorar as telas'}</ButtonLink>} />}
    </Panel><div className="demo-state-buttons ds-space-top">{['vazio', 'carregando', 'erro', '404'].map(item => <ButtonLink key={item} to={`/estados/${item}`} variant="secondary" size="sm">{item}</ButtonLink>)}</div></>
}

export function LegalPage({ privacy = false }: { privacy?: boolean }) {
  const sections = privacy ? [
    ['Sua privacidade importa', 'Esta tela demonstra a organização de uma política de privacidade. A redação final e as regras de tratamento de dados devem ser fornecidas e revisadas antes do lançamento.'],
    ['Dados da conta e preferências', 'Área para explicar quais informações de cadastro e perfil são necessárias, os motivos e as opções oferecidas a cada pessoa.'],
    ['Imagem, localização e conteúdo', 'Área para explicar verificações, proteção de mídia e uso de localização aproximada. Nenhuma dessas operações é realizada pelo protótipo.'],
    ['Escolhas e controle', 'Atalhos de visibilidade, notificações, bloqueios e acesso aos próprios dados.'],
    ['Contato e solicitações', 'Espaço reservado aos canais oficiais e às orientações de solicitações de privacidade.'],
  ] : [
    ['Bem-vindo ao TwoOrMore', 'Esta é uma estrutura visual de termos de uso, não um contrato final. Os fluxos demonstrativos não registram aceite nem criam vínculo contratual.'],
    ['Comunidade adulta', 'Área destinada à apresentação das regras de elegibilidade e do processo de verificação antes do uso das funcionalidades sociais.'],
    ['Respeito e consentimento', 'Espaço para as regras de convivência, limites de conteúdo, consentimento e responsabilidades na comunidade.'],
    ['Planos e pagamentos', 'Área para informar condições de assinatura, renovação, cancelamento e suporte com a redação comercial aprovada. Os preços do protótipo são ilustrativos.'],
    ['Moderação e suporte', 'Estrutura para apresentar os canais de denúncia, decisões de moderação e recursos disponíveis.'],
  ]
  return <><PageHeading eyebrow="Documentos do produto" title={privacy ? 'Política de privacidade' : 'Termos de uso'} description="Modelo visual para futura revisão e publicação." /><div className="demo-alert demo-alert--warning demo-row"><Shield /><span>Conteúdo demonstrativo. Não é a versão jurídica final e não é usado para aceite real.</span></div><Panel className="ds-space-top"><div className="demo-row"><FileText /><h2>{privacy ? 'Transparência e escolhas' : 'Uma comunidade com respeito'}</h2></div><div className="demo-stack ds-space-top">{sections.map(([title, text]) => <section key={title}><h3>{title}</h3><p className="demo-muted ds-space-top">{text}</p></section>)}</div><div className="demo-row demo-wrap ds-space-top"><ButtonLink to="/onboarding/consentimentos">Voltar aos consentimentos</ButtonLink><Link className="demo-link" to={privacy ? '/termos' : '/privacidade'}>{privacy ? 'Ver termos' : 'Ver privacidade'}</Link></div></Panel></>
}

# Decisões e aceite — mês 1

Atualizado em **2026-12-05**. Referência de escopo e fonte verificadas em [Requisitos v1](requisitos-v1.md). Status dos requisitos: **v1.1 — regras D01–D03 definidas nos pontos abaixo; esclarecimentos e aceite geral pendentes**.

## Escolhas já registradas na conversa e no projeto

| ID | Decisão vigente | Evidência / consequência |
| --- | --- | --- |
| E01 | Criar as telas diretamente no projeto React, substituindo Figma. | Pedido do usuário e reforço de 2026-12-03. Catálogo `/telas`, mapa `/mapa-do-projeto` e design system `/design-system` são os artefatos de revisão de S2–S3. |
| E02 | Usar variáveis CSS para identidade e componentes. | Cores, fontes, escalas e formas em `src/styles/tokens.css`; paletas por tipo em `src/styles/profile-palettes.css`; justificativas em `DESIGN_TOKENS.md`. |
| E03 | Nome usado: TwoOrMore; perfis Casal, Mulher, Homem, Trans e LGBT+. | Nome/marca aparecem na aplicação; as cinco paletas e seus componentes estão no design system. É a identidade em uso para revisão do cliente. |
| E04 | Manter a implementação atual: React/TypeScript/Vite no frontend; Fastify/Drizzle no backend. | Código existente. Next.js/NestJS citados no plano são referência de arquitetura, não uma ordem para reescrever o sistema. |
| E05 | Implementar autenticação real com senha + JWT primeiro. | Cadastro/login, conta, refresh e logout integrados à API. Verificação de e-mail, idade e 2FA reais ficaram para uma etapa posterior; a existência das telas demo não muda essa prioridade. |
| E06 | A expansão das telas é frontend com dados fictícios. | `/demo/*`, `/onboarding/*`, `/app/*` e `/admin/*` permitem revisão pública; integrações reais dos meses posteriores permanecem pendentes. |
| E07 | Revisão visual/conexão de navegador foi adiada pelo usuário. | Testes automáticos de renderização e rotas não substituem validação visual ou teste com cinco pessoas reais. |
| E08 | Backend e frontend usam repositórios separados. | `LeonelPrestes/TwoOrMore` e `LeonelPrestes/TwoOrMore-front`. |

## Decisões de negócio definidas pelo proprietário

**Origem: decisões do proprietário comunicadas pelo usuário nesta conversa em 2026-12-05.** Este registro atualiza as perguntas D01–D03 e prevalece sobre a redação anterior do plano nos pontos especificados. É aprovação dessas regras, não aceite integral dos requisitos, da identidade ou do protótipo. Implementação do ciclo prevista para M7; nenhuma rotina de bloqueio/exclusão foi ativada por esta atualização documental.

| ID | Status | Decisão registrada |
| --- | --- | --- |
| D01 | **DEFINIDO** | O gratuito tem cinco minutos por conta, contados somente enquanto o aplicativo estiver aberto. A franquia renova diariamente à meia-noite. Dispositivos simultâneos contam o mesmo intervalo uma única vez; intervalos não simultâneos se acumulam na mesma franquia da conta. Fuso e significado de aberto em segundo plano: P01–P02. |
| D02 | **DEFINIDO** | Um pagamento concede 30 dias de Premium. Avisar um dia e uma hora antes do vencimento. Após o término do último dia da assinatura, retornar ao gratuito e bloquear o histórico no mesmo momento. Precisão das datas e recuperação: P03/P05. |
| D03 | **DEFINIDO** | Bloquear a conta após 90 dias conforme o grupo abaixo, com posterior exclusão total caso não haja a regularização correspondente. Para bloqueio e, separadamente, para exclusão, avisar um mês, uma semana, um dia e uma hora antes de cada marco. O prazo até a exclusão continua **PENDENTE (P04)**. |

### Contagem e ciclo definidos

- **Uso simultâneo:** app A aberto 10:00–10:02 e app B 10:01–10:03 consomem três minutos da conta. Outro acesso 14:00–14:02 consome mais dois, completando cinco. É um exemplo da regra aprovada, não registro de teste executado.
- **Conta que já foi Premium:** contar os 90 dias a partir do primeiro dia gratuito após o término do Premium. O marco é a passagem ao gratuito, não o último acesso. A regularização indicada para evitar a exclusão é o pagamento Premium.
- **Conta que nunca foi Premium:** não bloquear nem excluir por falta de pagamento; o bloqueio ocorre por 90 dias de inatividade. A regularização indicada para evitar a exclusão é o acesso. A definição dos eventos de atividade e do acesso após bloqueio está pendente em P05–P06.
- **Avisos de vencimento do Premium:** um dia e uma hora antes. **Avisos de bloqueio e exclusão:** um mês, uma semana, um dia e uma hora antes de cada evento, com cronogramas separados.
- O proprietário definiu **90 dias** para o bloqueio; a antiga dúvida entre três meses de calendário e 90 dias está resolvida. O período entre bloqueio e exclusão não foi informado.

### PENDENTE — esclarecimentos das regras

> **Pontos destacados para a próxima conversa. As decisões acima permanecem definidas; os itens abaixo não receberam uma resposta e não têm padrão presumido. P04 impede fechar o cronograma de exclusão definitiva.**

| ID | Situação | Detalhe a esclarecer |
| --- | --- | --- |
| P01 | **PENDENTE** | Qual fuso rege a meia-noite diária e as datas/horários do ciclo? |
| P02 | **PENDENTE** | App minimizado, em segundo plano ou com tela bloqueada conta como aplicativo aberto? |
| P03 | **PENDENTE** | Qual evento inicia os 30 dias de Premium e como calcular o instante final do último dia: duração exata de 30 × 24 h ou término de dia civil? Usar essa data nos avisos e no primeiro dia gratuito. |
| P04 | **PENDENTE — prazo de exclusão** | Quanto tempo decorre entre o bloqueio e a exclusão definitiva? Não há definição de exclusão imediata nem de outro período de 90 dias. Os avisos da exclusão dependem dessa data. |
| P05 | **PENDENTE — recuperação** | Como uma conta bloqueada paga/acessa para se regularizar? Quais estados, acesso ao histórico e prazos são restabelecidos após o pagamento Premium ou o acesso aplicável, e como cancelar/reagendar os avisos e a exclusão? |
| P06 | **PENDENTE** | Quais eventos contam como atividade da conta nunca-Premium e qual marco usar quando ela nunca acessou após o cadastro? |
| P07 | **PENDENTE** | O aviso de um mês antes usa mês de calendário ou quantidade fixa de dias? Quais canais entregam os avisos de vencimento, bloqueio e exclusão? |

### PENDENTE — demais decisões e aprovações do proprietário

| ID | Pergunta para o cliente | Registro atual |
| --- | --- | --- |
| D04 | Nome, marca e proposta visual TwoOrMore estão aprovados para a v1? | **PENDENTE — em revisão.** É a identidade já implementada; aceite final do cliente ainda sem registro. |
| D05 | Qual preço do Premium de 30 dias e quais condições de renovação, cancelamento e reembolso estão aprovados? | **PENDENTE.** A duração de 30 dias está definida em D02; preços do checkout são exemplos. Condições comerciais detalhadas são necessárias antes de M7. |
| D06 | Quem representará o cliente no aceite, e quando revisar escopo e protótipo? | **PENDENTE.** Identificar responsável e registrar a revisão. |

A pergunta do PDF sobre “Mulher” como tipo separado está resolvida na implementação atual: o tipo foi mantido junto das cinco paletas solicitadas pelo usuário.

## Kickoff e fechamento de S1

Status da reunião de abertura: **sem ata formal registrada**. Os pedidos e decisões da conversa foram consolidados acima; dados de reunião e assinatura devem ser preenchidos após a atividade ocorrer.

Roteiro proposto para a reunião:

1. Confirmar objetivo, público adulto e requisitos da v1.
2. Percorrer os limites entre protótipo visual e funcionalidades reais.
3. Revisar as decisões D01–D03 já registradas, resolver P01–P07 com exemplos de datas e consumo e revisar D04–D06.
4. Registrar mudanças, responsáveis e versão submetida ao aceite.
5. Agendar a validação de S3 com cinco pessoas do público-alvo e definir como registrar resultados e ajustes.

| Campo da reunião | Preenchimento |
| --- | --- |
| Data/hora e fuso | |
| Participantes e papéis | |
| Requisitos/decisões revisados | |
| Alterações acordadas | |
| Responsáveis e próximos passos | |
| Referência da ata/evidência | |

## Registro de aceite — preenchimento pelo responsável

**Status: pendente.** Os campos abaixo não são assinatura nem aceite já obtido. A escolha de construir o protótipo em React não representa, por si só, aprovação do seu conteúdo ou do escopo completo.

| Campo | Preenchimento |
| --- | --- |
| Nome do responsável pelo cliente | |
| Papel/organização | |
| Versão dos requisitos revisada | |
| Identificação da versão do protótipo revisada | |
| Respostas aprovadas de D01–D03 / referência | Regras registradas acima em 2026-12-05, conforme comunicação do usuário em nome do proprietário; P01–P07 pendentes. |
| Decisão sobre requisitos e regras | |
| Decisão sobre nome, marca e protótipo React | |
| Ressalvas e alterações exigidas | |
| Referência do relatório das cinco validações | |
| Data/hora e fuso do aceite | |
| Referência da assinatura ou confirmação do responsável | |

Somente mudar o status após registrar a decisão real e as evidências correspondentes. Se houver ressalvas, manter os itens afetados abertos e versionar a alteração em `requisitos-v1.md`.

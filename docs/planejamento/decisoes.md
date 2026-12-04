# Decisões e aceite — mês 1

Atualizado em **2026-12-03**. Referência de escopo e fonte verificadas em [Requisitos v1](requisitos-v1.md). Status do documento de requisitos: **rascunho aguardando decisões e aprovação**.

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

## Definições de negócio ainda abertas

As três primeiras vêm das perguntas da p. 3 do plano e impedem considerar as regras do gratuito fechadas. As alternativas abaixo são perguntas para decisão, não padrões escolhidos.

| ID | Pergunta para o cliente | Registro atual |
| --- | --- | --- |
| D01 | Os cinco minutos contam apenas com o aplicativo aberto em primeiro plano? A franquia renova 24 h após qual evento ou em horário fixo? Como tratar duas abas/dispositivos? | **Pendente.** Definir exemplos de início, pausa, consumo, esgotamento e renovação; registrar relógio/fuso usados. |
| D02 | “Depois de 30 dias” significa fim da vigência da assinatura de 30 dias? Qual regra vale para outra duração, falha de renovação e retomada do Premium? | **Pendente.** Definir datas de vencimento, retorno ao gratuito, histórico bloqueado e desbloqueio após nova assinatura. |
| D03 | Os três meses sem assinar contam do fim da assinatura ou do último acesso? São meses de calendário ou quantidade de dias? | **Pendente.** Definir aviso prévio, cancelamento da exclusão e tratamento de perfil, conteúdo e registros antes de especificar exclusão automática. |
| D04 | Nome, marca e proposta visual TwoOrMore estão aprovados para a v1? | **Em revisão.** É a identidade já implementada; aceite final do cliente ainda sem registro. |
| D05 | Quais são os preços, durações, renovação, cancelamento e reembolso aprovados? | **Pendente.** Exemplos do checkout não são tabela comercial aprovada. Decisão detalhada é necessária antes do mês 7. |
| D06 | Quem representará o cliente no aceite, e quando revisar escopo e protótipo? | **Pendente.** Identificar responsável e registrar a revisão. |

A pergunta do PDF sobre “Mulher” como tipo separado está resolvida na implementação atual: o tipo foi mantido junto das cinco paletas solicitadas pelo usuário.

## Kickoff e fechamento de S1

Status da reunião de abertura: **sem ata formal registrada**. Os pedidos e decisões da conversa foram consolidados acima; dados de reunião e assinatura devem ser preenchidos após a atividade ocorrer.

Roteiro proposto para a reunião:

1. Confirmar objetivo, público adulto e requisitos da v1.
2. Percorrer os limites entre protótipo visual e funcionalidades reais.
3. Resolver D01–D03 com exemplos de datas e consumo; revisar D04–D06.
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
| Respostas aprovadas de D01–D03 / referência | |
| Decisão sobre requisitos e regras | |
| Decisão sobre nome, marca e protótipo React | |
| Ressalvas e alterações exigidas | |
| Referência do relatório das cinco validações | |
| Data/hora e fuso do aceite | |
| Referência da assinatura ou confirmação do responsável | |

Somente mudar o status após registrar a decisão real e as evidências correspondentes. Se houver ressalvas, manter os itens afetados abertos e versionar a alteração em `requisitos-v1.md`.

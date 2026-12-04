# S2 e S3 — cobertura das telas e da identidade

Revisão de escopo em **2026-12-03**. Referência: plano de implementação, página 8 (Mês 1), escopo da página 2 e telas ilustradas das páginas 10–24.

Por decisão do usuário, as telas em React são a entrega de wireframes e protótipo navegável. O design é revisado no próprio projeto. O inventário canônico permanece em [catalog.ts](../../src/demo/catalog.ts); esta matriz relaciona os requisitos às áreas e às ilustrações, sem copiar toda a lista de rotas.

## Entradas para revisão

Com o frontend em execução, abrir:

- [Catálogo de telas](http://127.0.0.1:5173/telas): inventário completo, busca e categorias.
- [Mapa de navegação](http://127.0.0.1:5173/mapa-do-projeto): áreas, condições de acesso e conexões existentes ou planejadas.
- [Fluxos do usuário](http://127.0.0.1:5173/mapa-do-projeto?visao=fluxos): etapas, alternativas, erros e integrações pendentes.
- [Design system](http://127.0.0.1:5173/design-system): paletas, tipografia e componentes.

Os endereços usam a porta padrão do desenvolvimento; não indicam que um servidor esteja permanentemente ativo. Executar `npm run dev` na pasta `front` quando necessário.

## Sete áreas exigidas na S2

| Área solicitada | Rotas de referência na aplicação | Jornada para revisar | Situação do desenho |
| --- | --- | --- | --- |
| Cadastro | `/demo/cadastro`, `/demo/verificar-email`, `/onboarding/perfil`, `/onboarding/consentimentos`, `/onboarding/verificacao` | Criar perfil demonstrativo e tratar falha/análise | Telas e estados implementados |
| Perfil | `/app/perfil`, `/app/perfil/editar`, `/app/perfis/marina`, `/app/perfil/midia`, `/app/perfil/album-privado` | Editar atributos, explorar mídia e relações | Telas e interações locais implementadas |
| Feed | `/app/feed`, `/app/publicar` | Compor publicação e voltar ao feed | Telas e conteúdo em memória implementados |
| Radar | `/app/radar`, `/app/check-in`, `/app/busca` | Filtrar descoberta e abrir perfil | Telas e localização fictícia implementadas |
| Chat | `/app/mensagens`, `/app/mensagens/marina`, `/app/mensagens/marina?estado=bloqueado` | Abrir conversa e entender histórico bloqueado | Telas e mensagens locais implementadas |
| Eventos | `/app/eventos`, `/app/eventos/conexoes`, `/app/profissional`, `/app/eventos/novo` | Explorar evento, presença e organização | Telas e decisões simuladas implementadas |
| Assinatura | `/app/planos`, `/app/checkout`, `/app/assinatura`, `/app/acesso-limitado`, `/app/conta-expirada` | Comparar plano, revisar pagamento e ciclo de acesso | Telas e estados financeiros demonstrativos implementados |

As conexões e os fluxos usados pelo mapa estão em [project-map.ts](../../src/navigation/project-map.ts). O inventário também cobre recuperação, 2FA, notificações, configurações, ajuda, administração e estados transversais.

## Correspondência com as 15 ilustrações do PDF

| Tela ilustrada | Página | Estrutura representada | Rota para revisão |
| --- | --- | --- | --- |
| 1 | 10 | Boas-vindas e idioma | `/` |
| 2 | 10 | Verificação facial/idade | `/onboarding/verificacao` |
| 3 | 10 | Tipo e dados do perfil | `/onboarding/perfil` |
| 4 | 12 | Atributos por pessoa | `/app/perfil/editar` |
| 5 | 12 | Perfil, relações e selos | `/app/perfis/marina` |
| 6 | 12 | Mídia com identificação visual | `/app/perfis/marina`, `/app/perfil/midia` |
| 7 | 14 | Feed cronológico | `/app/feed` |
| 8 | 16 | Radar, agrupamento e locais | `/app/radar`, `/app/check-in` |
| 9 | 18 | Cutucadas e reciprocidade | `/app/cutucadas` |
| 10 | 18 | Conversa | `/app/mensagens/marina` |
| 11 | 20 | Limite gratuito e oferta de plano | `/app/acesso-limitado`, `/app/planos` |
| 12 | 22 | Evento e pessoas que vão | `/app/eventos/conexoes` |
| 13 | 22 | Perfil profissional e criação de evento | `/app/profissional`, `/app/eventos/novo` |
| 14 | 22 | Ranking das últimas 24 horas | `/app/ranking` |
| 15 | 24 | Painel administrativo | `/admin/dashboard` |

Esta correspondência comprova presença das estruturas no inventário. A aprovação visual e a adequação das jornadas dependem da revisão do cliente e do estudo com participantes.

## Nome, marca e design system da S3

| Entrega | Evidência no projeto | Estado |
| --- | --- | --- |
| Nome | TwoOrMore nas telas públicas, catálogo e cabeçalhos | Implementado; aceite da identidade a registrar |
| Identificador gráfico | `BrandMark` em [AppShell.tsx](../../src/components/AppShell.tsx) | Implementado em código |
| Paleta semântica e cores por perfil | [tokens.css](../../src/styles/tokens.css), [profile-palettes.css](../../src/styles/profile-palettes.css) | Casal, Mulher, Homem, Trans e LGBT+ representados |
| Tipografia | Inter local; famílias, pesos, escalas e entrelinhas em variáveis CSS | Implementada |
| Componentes básicos | [components/ui.tsx](../../src/components/ui.tsx) | Botões, campos e identificação de perfil |
| Componentes compostos | [demo/ui.tsx](../../src/demo/ui.tsx), [DesignSystemExtras.tsx](../../src/demo/DesignSystemExtras.tsx) | Avatar, card, selos, tabs, modal/drawer, feedback, tabela e estados |
| Fundamentação das escolhas | [DESIGN_TOKENS.md](../../DESIGN_TOKENS.md) | Distingue cores extraídas do PDF e decisões de implementação |
| Protótipo navegável | Catálogo, rotas e mapa do projeto | Implementado em React |
| Validação com cinco pessoas | [Roteiro e registro](validacao-com-usuarios.md) | A realizar e registrar |
| Aprovação do protótipo | [Registro de decisões](decisoes.md) | Pendente de manifestação do cliente |

O nome e o símbolo estão aplicados na interface; registro comercial de marca não foi avaliado nesta entrega.

## Critérios de revisão

- Conseguir localizar as sete áreas e percorrer seus caminhos principais e alternativas.
- Distinguir o tipo de perfil por rótulo e cor; conferir estados normal, vazio, carregamento, erro, sucesso e confirmação quando aplicáveis.
- Conferir leitura, foco de teclado e navegação nas larguras de celular e computador.
- Reconhecer os dados fictícios e as ações simuladas nas telas demonstrativas.
- Registrar dúvidas e problemas por rota e tarefa, priorizar ajustes e reapresentar as mudanças ao cliente.

A autenticação com senha/JWT possui rotas reais separadas (`/criar-conta`, `/entrar`, `/conta`). Os demais recursos listados acima são protótipos; sua presença visual não comprova verificação de idade, proteção real de mídia, geolocalização, mensagens, cobrança ou autorização administrativa em produção. Essas implementações pertencem às etapas posteriores do plano.

## Resultado da auditoria S2/S3

As sete áreas da S2 e as 15 ilustrações têm correspondentes no frontend. As bases de identidade e componentes da S3 estão implementadas. Os testes automatizados registrados no contexto verificam rotas e comportamento de código; não substituem inspeção visual, feedback de cinco pessoas nem aceite do cliente. A revisão visual em navegador continua adiada conforme decisão anterior do usuário.

O encerramento da S3 exige realizar o estudo, registrar os achados, tratar os ajustes acordados e obter o aceite do protótipo. Não há resultados de participantes nem aprovação presumidos nesta matriz.

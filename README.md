# TwoOrMore — frontend

Protótipo navegável em React, TypeScript e Vite, com **71 entradas de telas e estados**, incluindo o mapa do projeto e a ferramenta de validação do `Plano_Implementacao_Rede_Social_10_meses.pdf`. A identidade usa superfícies escuras, destaque lavanda, gradiente violeta/rosa e paletas próprias para Casal, Mulher, Homem, Trans e LGBT+.

S4: [container, proxy e CI/CD do frontend](deploy/README.md); [instalação completa, monitoramento e backup](https://github.com/LeonelPrestes/TwoOrMore/blob/main/deploy/OPERATIONS.md). A publicação do frontend e da API em GHCR é verificada pelos workflows; o deploy SSH depende das credenciais do ambiente.

Esta expansão é somente frontend. As telas de demonstração funcionam sem backend e sem login, com identidades e métricas fictícias, interações em memória e um aviso persistente. Não enviam mensagens, documentos, pagamentos, localização ou decisões administrativas. A autenticação integrada criada anteriormente foi preservada em rotas separadas.

## Executar

Requer Node.js 20.19+ ou 22.12+. Na pasta `front`:

```powershell
npm ci
npm run dev
```

Comece em **`http://127.0.0.1:5173/telas`** para explorar o projeto inteiro. O **design system está em `/design-system`** e `/estilos` redireciona para ele. A prévia do aplicativo abre em `/app/feed` e a administração em `/admin/dashboard`.

O protótipo não precisa da API. Apenas para usar a autenticação real preexistente em `/entrar`, `/criar-conta` e `/conta`, inicie também a API na pasta `back`:

```powershell
npm run services:up
npm run dev
```

O Vite encaminha `/auth` para `http://127.0.0.1:3333`. Isso mantém a aplicação e a API na mesma origem para o navegador, preserva o caminho `/auth` do cookie HttpOnly e evita conflito entre `localhost` e `127.0.0.1`. `.env.example` documenta como alterar o destino do proxy e a URL pública da API. Nunca coloque segredos em variáveis `VITE_*`, que são incluídas no código do navegador.

## Catálogo de telas

| Rota | Função |
| --- | --- |
| `/telas` | Catálogo completo com busca, categorias e links para todos os fluxos |
| `/demo/*` | Cadastro por e-mail/telefone, login, recuperação, nova senha, verificação de e-mail e 2FA simulados |
| `/onboarding/*` | Tipo de perfil, consentimentos, verificação de idade/casal, documento alternativo e análise manual |
| `/app/feed`, `/app/publicar` | Feed, curtidas, salvamentos, comentários, criação/edição/exclusão e denúncia |
| `/app/perfil*`, `/app/perfis/:id` | Perfis, atributos por pessoa, mídia protegida e álbum privado |
| `/app/relacoes`, `/app/visitas` | Seguidores, amigos reais, padrinhos, visitas e curtidas |
| `/app/radar`, `/app/check-in`, `/app/busca` | Descoberta, localização fictícia aproximada, modo invisível, locais e filtros salvos |
| `/app/cutucadas`, `/app/mensagens*`, `/app/notificacoes` | Conexões, match, chat, anexos ilustrativos e notificações |
| `/app/eventos*`, `/app/profissional`, `/app/ranking` | Agenda, presença, organizador, criação/edição de eventos e Top 24 horas |
| `/app/planos`, `/app/checkout`, `/app/assinatura`, `/app/pagamentos*` | Planos, Pix/cartão fictícios, cupom, assinatura, recibos, cancelamento e reembolso visual |
| `/app/acesso-limitado`, `/app/conta-expirada` | Limite de cinco minutos, histórico bloqueado e avisos de exclusão |
| `/app/configuracoes*`, `/app/instalar`, `/app/ajuda` | Conta, privacidade, segurança, notificações, dados, instalação e suporte |
| `/admin/*` | Dashboard, usuários, verificações, denúncias, eventos, assinaturas, métricas e regras operacionais |
| `/estados/*`, `/termos`, `/privacidade` | Vazio, carregamento, erro, 404 e estruturas jurídicas demonstrativas |
| `/design-system` | Paletas completas, tipografia, controles, estados, ícones e padrões |
| `/mapa-do-projeto` | Diagrama das áreas, conexões por tela e nove fluxos com condições, alternativas e pendências |
| `/validacao-do-prototipo` | Sete tarefas e cinco registros anônimos para conduzir o estudo de usabilidade de S3 |

O mapa deriva as telas de `src/demo/catalog.ts` e acrescenta as três rotas reais de autenticação, totalizando 73 telas/estados mapeados (a própria página do mapa fica fora desse total). As conexões e os nove fluxos ficam em `src/navigation/project-map.ts`: ao mudar uma ação de navegação, atualize seus destinos e condições nesse arquivo. `existing` descreve um caminho disponível hoje; `planned` registra uma ligação futura. Os passos pendentes de integração não recebem links para telas inexistentes.

Na página do mapa, a busca ignora acentos e os filtros combinam área e implementação. Selecione uma tela para ver entradas, saídas e condição de acesso; use **Abrir esta tela** para explorar o destino. A aba **Fluxos do usuário** apresenta as etapas e os caminhos alternativos. A seleção fica na URL e pode ser compartilhada, por exemplo `/mapa-do-projeto?visao=fluxos&fluxo=assinatura` ou `/mapa-do-projeto?tela=%2Fconta`.

O catálogo, os módulos e o design system usam português. As telas públicas preexistentes conservam a opção Português/Inglês. O protótipo tem navegação desktop/mobile, controles com foco visível e mensagens associadas aos campos. A preferência de idioma das telas públicas é guardada em `localStorage`; os dados demonstrativos ficam em memória e reiniciam ao recarregar.

No modo demonstração, publicar/editar/excluir, curtir/salvar, seguir, confirmar presença e marcar notificações são ações locais. Upload de mídia usa apenas preview no navegador e descarta as URLs ao sair. Chat, checkout, verificações e administração não têm operações reais. Preços são identificados como ilustrativos, e os exemplos de Pix/cartão não são pagáveis. As telas jurídicas são estruturas de conteúdo para revisão, não termos finais nem aceite contratual.

O catálogo representa o escopo 1.0 do plano. As ideias de versão 2.0 — chamada de vídeo, stories, venda de ingressos, grupos, modo viagem e publicação em lojas — ficam fora desta entrega, conforme o próprio documento.

## Estilização com variáveis CSS

Altere as fundações em [`src/styles/tokens.css`](src/styles/tokens.css): cores semânticas, gradientes, famílias/pesos de fonte, tamanhos, espaçamentos, raios, dimensões, sombras, foco e movimento. [`src/styles/profile-palettes.css`](src/styles/profile-palettes.css) deriva 11 tons (50–950) para cada tipo de perfil a partir de suas cores-base. Os apoios translúcidos também derivam dos tokens, acompanhando mudanças na paleta.

```css
.novo-componente {
  color: var(--color-text-primary);
  background: var(--color-surface-raised);
  font-family: var(--font-family-body);
  font-size: var(--font-size-md);
  padding: var(--space-6);
  border-radius: var(--radius-lg);
  border: var(--border-width) solid var(--color-border);
}
```

Consuma os componentes `Button`, `ButtonLink`, `TextField` e `ProfileChip` em `src/components/ui.tsx`. Os estilos desses componentes também usam os tokens. Evite repetir valores de cores, fontes e tamanhos nas páginas. As condições de media queries são declaradas diretamente, pois `var(...)` não é suportado nessas condições pelo CSS padrão. O favicon e o `theme-color` do HTML são metadados estáticos da marca.

`src/demo/ui.tsx` reúne avatar, card de perfil, badge, seletor de abas, modal/drawer nativos, toggle, estado vazio e mídia ilustrativa. O design system demonstra também formulários, mensagens, tabela/paginação, progresso, skeleton, ícones, navegação e todos os tons de perfil, com cópia do nome do token.

## Organização do protótipo

- `src/demo/catalog.ts`: inventário de telas e estados.
- `src/navigation/project-map.ts`: situação de implementação, acesso, conexões e jornadas do produto.
- `src/pages/ProjectMapPage.tsx` + `src/styles/project-map.css`: mapa interativo e diagramas dos fluxos.
- `src/pages/PrototypeValidationPage.tsx` + `src/validation/prototype-validation.ts`: registro local das cinco sessões, validação e exportação/importação JSON.
- `docs/planejamento/README.md`: auditoria de S1–S4 do mês 1, requisitos v1, decisões, cobertura e protocolo de validação.
- `src/demo/DemoExperience.tsx`: roteador das jornadas, carregado sob demanda.
- `src/demo/DemoShell.tsx`: navegação desktop/mobile e catálogo.
- `src/demo/DemoContext.tsx`: estado demonstrativo compartilhado.
- `src/demo/data.ts`: identidades e conteúdos fictícios.
- `src/demo/pages/AccessPages.tsx`: acesso, onboarding, configurações e ajuda.
- `src/demo/pages/SocialPages.tsx`: feed, perfis, mídia e descoberta.
- `src/demo/pages/CommercePages.tsx`: mensagens, planos, eventos e pagamentos.
- `src/demo/pages/AdminPages.tsx`: administração e métricas.
- `src/demo/pages/StatePages.tsx`: estados transversais e documentos.
- `src/pages/StyleGuidePage.tsx` e `src/demo/DesignSystemExtras.tsx`: página de design system.

O roteador do protótipo e o design system são carregados em blocos separados para manter o acesso inicial leve. O backend não foi alterado nesta expansão.

A [referência de tokens](DESIGN_TOKENS.md) separa as cores extraídas do PDF das decisões desta implementação. O documento não define uma família tipográfica nem escala formal: adotamos Inter hospedada localmente, escala de espaçamento de quatro pixels e medidas em `rem`. Os botões têm uma adaptação de contraste que preserva o gradiente original no token de marca.

## Autenticação real preexistente

`src/lib/auth-client.ts` conecta as telas ao backend existente. O JWT fica somente em memória; a sessão é restaurada pelo cookie HttpOnly. Renovações simultâneas compartilham uma única chamada, e login/refresh/logout são serializados para evitar corrida na rotação dos cookies. Requisições têm limite de 15 segundos e erros de rede permitem nova tentativa.

Cadastro concluído leva ao login com o e-mail preenchido. Após entrar, `/conta` mostra os dados retornados pela API. As flags de idade/e-mail não são marcadas como verificadas pelo frontend. Logout confirma a revogação no servidor antes de limpar o estado local. Verificação de idade, e-mail e 2FA continuam pendentes, conforme o escopo atual do backend.

## Verificar e compilar

```powershell
npm run typecheck
npm test
npm run build
npm run preview
```

Os testes verificam o cliente de autenticação e a renderização de todas as entradas demonstrativas do catálogo, links internos, parâmetros, estados, roteador real e ausência de chamadas de API no protótipo. `tests/project-map.test.tsx` valida cobertura do mapa, conexões, passos alcançáveis, filtros, nove fluxos e preservação das queries de estado. `dist/` contém a versão compilada. A revisão visual completa requer um navegador conectado; a renderização em testes não substitui essa inspeção.

O preview local encaminha `/auth` ao backend apenas para as telas de autenticação real. A hospedagem de produção deve configurar esse encaminhamento e fallback das rotas da SPA para `index.html`. O proxy de desenvolvimento não é incluído nos arquivos estáticos.

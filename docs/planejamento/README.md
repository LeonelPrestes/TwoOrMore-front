# Mês 1 — auditoria e entregas

Conferência iniciada em **2026-12-03**, atualizada em **2026-12-05** com as decisões do proprietário para S1, do mês 1, página 8 do `Plano_Implementacao_Rede_Social_10_meses.pdf`. S1, S2, S3 e S4 são as quatro semanas desse mês. O usuário autorizou S1–S3 e, depois, a execução autônoma de S4. **React é o artefato de design e prototipação.**

## Resultado por semana

| Semana | Pedido do plano | O que havia / o que faltava | Situação após esta entrega |
| --- | --- | --- | --- |
| **S1** | Kickoff, requisitos v1, regras do gratuito e aprovação/assinatura | Código e decisões na conversa; faltavam requisitos consolidados e registro das definições/aceite | [Requisitos v1.1](requisitos-v1.md) com 30 requisitos e sete regras. **D01–D03 definidos nos pontos comunicados em 2026-12-05:** uso gratuito, Premium de 30 dias, avisos, marcos de 90 dias, bloqueio/exclusão. **PENDENTES:** esclarecimentos P01–P07, D04–D06, reunião/ata formal e aceite geral; ver [decisões](decisoes.md). |
| **S2** | Mapa de telas, wireframes das sete áreas e nome/marca | Telas React, catálogo, mapa, nove fluxos e identidade TwoOrMore já implementados | [Cobertura rastreável](cobertura-de-telas.md) das sete áreas e das 15 ilustrações do PDF. **Estrutura de telas e jornadas atendida no React.** Revisões decorrentes dos testes continuam possíveis. |
| **S3** | Paletas, tipografia, componentes, protótipo e validação com cinco pessoas | Design system e protótipo já implementados; faltavam protocolo, registros de pesquisa e aceite | [Roteiro e registro](validacao-com-usuarios.md), ferramenta `/validacao-do-prototipo` com P01–P05 e T01–T07, salvamento local e importação/exportação JSON. **Preparação concluída; cinco sessões reais, análise dos achados e aprovação ainda pendentes.** |
| **S4** | Modelagem, nuvem, três ambientes, repositórios, CI/CD, monitoramento e fornecedores | Repositórios e infraestrutura local eram parciais | Modelagem, containers, duas instalações isoladas, HTTPS, monitoramento, backup/restauração, CI/CD e imagens GHCR implementados e verificados. [Operação e evidências](https://github.com/LeonelPrestes/TwoOrMore/blob/main/deploy/OPERATIONS.md). Servidor externo, DNS, credenciais e contratação comercial permanecem condicionados a acesso/identidade do responsável. |

Os critérios do mês incluem escopo assinado, protótipo aprovado e deploy automático em homologação. A existência das telas e testes automatizados atende parte do trabalho técnico; os critérios que dependem de pessoas e ambiente hospedado continuam abertos.

## Onde revisar

- `/telas`: catálogo das telas e estados disponíveis.
- `/mapa-do-projeto`: áreas, caminhos existentes/planejados, condições e fluxos.
- `/design-system`: cinco paletas, tipografia, componentes, estados e padrões.
- `/validacao-do-prototipo`: registros das cinco sessões. As tarefas abrem em outra guia para preservar o formulário de observação. Use **Salvar rascunho** para guardar neste navegador e **Exportar JSON** para manter uma cópia fora dele. A importação pede confirmação antes de substituir o rascunho na tela.

Execute `npm run dev` em `front` para abrir as rotas localmente. Os registros de pesquisa não são enviados à API; o arquivo exportado deve ser guardado pelo responsável pelo estudo. Campos e resultados começam vazios.

## Decisões registradas em 2026-12-05

- **D01 definido:** cinco minutos por conta com app aberto; reset à meia-noite; simultaneidade conta uma vez e períodos separados se somam.
- **D02 definido:** Premium por 30 dias; avisos um dia/uma hora antes; retorno ao gratuito e bloqueio do histórico ao término do último dia.
- **D03 definido:** ex-Premium conta 90 dias desde o primeiro dia gratuito após o Premium; nunca-Premium conta 90 dias de inatividade, sem punição por falta de pagamento. Há bloqueio e posterior exclusão sem a regularização aplicável, com avisos de um mês/uma semana/um dia/uma hora antes de cada marco.

Essas decisões estão documentadas e ainda não ativam as funcionalidades reais previstas para M7.

## PENDÊNCIAS destacadas para fechar o mês 1

> **D01–D03 têm decisões registradas. Não repetir como sem resposta os pontos definidos acima. Os esclarecimentos restantes, aceites, pesquisa e acessos externos continuam abertos.**

| Situação | Pendência | Responsável / referência |
| --- | --- | --- |
| **PENDENTE — esclarecimentos** | P01 fuso; P02 app em segundo plano; P03 início/fim exato do Premium; **P04 prazo entre bloqueio e exclusão**; P05 recuperação e histórico; P06 eventos de atividade; P07 cálculo de um mês e canais de aviso. | Proprietário; detalhes em [decisoes.md](decisoes.md). |
| **PENDENTE — aceite** | D04 identidade, D06 representante/revisão, aprovação da versão dos requisitos e registro do alinhamento/kickoff. D05 preço/condições comerciais permanece aberto para a implementação de M7; duração de 30 dias já definida. | Proprietário decide; responsável pelo desenvolvimento organiza/registra. |
| **PENDENTE — pesquisa real** | Cinco sessões com adultos do público-alvo, registro dos resultados e análise dos achados. | Responsável pelo desenvolvimento coordena; [roteiro](validacao-com-usuarios.md) e `/validacao-do-prototipo`. |
| **PENDENTE — aprovação do protótipo** | Ajustes após as sessões e aceite da versão resultante. | Equipe técnica ajusta; proprietário aprova. |
| **PENDENTE — nuvem e fornecedores** | Conta/servidor, cobrança, domínio/DNS, KYC/contratos/credenciais, canal autorizado de alertas e armazenamento externo de backup. | Proprietário disponibiliza/autoriza; [Operação S4](https://github.com/LeonelPrestes/TwoOrMore/blob/main/deploy/OPERATIONS.md). |
| **PENDENTE — homologação externa** | Instalar os ambientes, configurar HTTPS/segredos, ativar deploy automático de homologação e validar operação externa. | Equipe técnica após os acessos; preparação local e CI já entregues. |

O estudo começa **não realizado**. Nenhum participante, resultado, assinatura ou aprovação foi criado em nome de outra pessoa.

## Manutenção

Os requisitos ficam neste diretório; o catálogo é a fonte das telas em `src/demo/catalog.ts`, e as jornadas ficam em `src/navigation/project-map.ts`. As tarefas e o formato de pesquisa ficam em `src/validation/prototype-validation.ts`; mantenha o roteiro deste diretório alinhado a essa fonte. A interface fica em `src/pages/PrototypeValidationPage.tsx`, com tokens existentes e estilos em `src/styles/prototype-validation.css`.

Validação técnica em 2026-12-03: **201 testes automatizados, TypeScript e build aprovados**. Foram conferidos destinos das tarefas e do mapa, estado inicial vazio, completude dos registros e codec de importação/exportação, inclusive dados inválidos e campos nos limites. A inspeção visual em navegador continua adiada pelo usuário; o estudo com cinco pessoas e o aceite permanecem pendentes.

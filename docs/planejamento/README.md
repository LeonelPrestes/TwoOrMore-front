# Mês 1 — auditoria e entregas

Conferência iniciada em **2026-12-03**, atualizada para S4 em **2026-12-04**, do mês 1, página 8 do `Plano_Implementacao_Rede_Social_10_meses.pdf`. S1, S2, S3 e S4 são as quatro semanas desse mês. O usuário autorizou S1–S3 e, depois, a execução autônoma de S4. **React é o artefato de design e prototipação.**

## Resultado por semana

| Semana | Pedido do plano | O que havia / o que faltava | Situação após esta entrega |
| --- | --- | --- | --- |
| **S1** | Kickoff, requisitos v1, regras do gratuito e aprovação/assinatura | Código e decisões na conversa; faltavam requisitos consolidados e registro das definições/aceite | [Requisitos v1](requisitos-v1.md) com 30 requisitos e sete regras; [decisões e aceite](decisoes.md) com roteiro de kickoff, perguntas abertas e campos de registro. **Documentação preparada; definições, reunião/ata formal e aceite humano pendentes.** |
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

## Pendências para fechar S1–S3

1. Responder às definições de negócio em `decisoes.md`, especialmente contagem dos cinco minutos, vigência de 30 dias e marco dos três meses.
2. Revisar requisitos e identidade TwoOrMore; registrar responsável, versão e decisão real de aceite. Registrar a reunião de abertura se ela ocorrer.
3. Conduzir cinco sessões com adultos do público-alvo e registrar os resultados, inclusive falhas e necessidade de ajuda.
4. Consolidar os achados, realizar os ajustes necessários, revisar novamente e registrar o aceite do protótipo.

O estudo começa **não realizado**. Nenhum participante, resultado, assinatura ou aprovação foi criado em nome de outra pessoa.

## Manutenção

Os requisitos ficam neste diretório; o catálogo é a fonte das telas em `src/demo/catalog.ts`, e as jornadas ficam em `src/navigation/project-map.ts`. As tarefas e o formato de pesquisa ficam em `src/validation/prototype-validation.ts`; mantenha o roteiro deste diretório alinhado a essa fonte. A interface fica em `src/pages/PrototypeValidationPage.tsx`, com tokens existentes e estilos em `src/styles/prototype-validation.css`.

Validação técnica em 2026-12-03: **201 testes automatizados, TypeScript e build aprovados**. Foram conferidos destinos das tarefas e do mapa, estado inicial vazio, completude dos registros e codec de importação/exportação, inclusive dados inválidos e campos nos limites. A inspeção visual em navegador continua adiada pelo usuário; o estudo com cinco pessoas e o aceite permanecem pendentes.

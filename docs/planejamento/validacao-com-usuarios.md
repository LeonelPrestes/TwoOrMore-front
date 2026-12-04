# S3 — validação do protótipo com cinco pessoas

Versão do roteiro: **1.0**, preparada em **2026-12-03**. Estado do estudo: **não realizado**. Este arquivo organiza a atividade pedida na página 8 do plano; não contém entrevistas, resultados ou aprovação do cliente.

## Objetivo e preparação

Avaliar se cinco pessoas adultas do público-alvo entendem a proposta, encontram as funções e conseguem concluir as jornadas principais no protótipo React. Usar o nome TwoOrMore, as cinco identidades de perfil e o design system aplicados no produto.

Selecionar cinco participantes e identificá-los somente como **P01–P05**. Confirmar a adequação ao público do estudo sem registrar nome, contato, idade exata, orientação sexual ou outros dados pessoais no formulário. Registrar apenas dispositivo, data da sessão e resultados de uso. Recrutamento e agendamento ficam com o responsável pelo projeto.

Antes de começar:

1. Abrir o frontend local e a ferramenta `/validacao-do-prototipo`.
2. Selecionar o código da pessoa e informar data e dispositivo.
3. Explicar a atividade e confirmar que a pessoa concorda em participar e em ter suas observações anotadas sem identificação pessoal. A participação é voluntária e pode ser interrompida.
4. Explicar que as telas utilizam perfis e ações fictícios. Usar dados de exemplo; documentos, fotos, localização, senhas e dados de pagamento reais não fazem parte do estudo.
5. Começar pela demonstração. As rotas reais de cadastro e login são outra experiência e podem criar uma conta na API; as tarefas abaixo usam `/demo/*`, `/onboarding/*` e `/app/*`.

A ferramenta registra resultados localmente e permite exportá-los. Quem conduz o teste deve guardar o arquivo exportado para consolidar a pesquisa. Não existe envio automático a uma equipe ou recrutamento de participantes pelo sistema.

## Condução

Apresentar uma tarefa de cada vez e pedir à pessoa que diga o que espera encontrar. Observar antes de orientar. Marcar quando uma orientação for necessária, cronometrar a tentativa e registrar o ponto exato da dúvida. A dificuldade observada é um achado sobre a interface.

Para repetir o estudo com outra pessoa, usar o mesmo roteiro e dados fictícios equivalentes. Como as interações da demonstração ficam em memória, iniciar uma nova sessão da aplicação quando for necessário restaurar os exemplos.

## Tarefas

As instruções da coluna “pedido à pessoa” são metas. As rotas e critérios são apoio para quem conduz e não precisam ser lidos antes da tentativa.

| ID | Área | Pedido à pessoa | Entrada de referência | O que observar |
| --- | --- | --- | --- | --- |
| T01 | Cadastro | Crie uma conta de demonstração para uma pessoa fictícia e continue até escolher o tipo do perfil. | `/demo/cadastro` | Entende campos, erros, confirmação e a natureza fictícia da verificação de e-mail. Consegue corrigir um dado e continuar. |
| T02 | Perfil | Mostre como apresentaria um casal, alteraria um atributo de cada pessoa e encontraria a área de fotos privadas. | `/onboarding/perfil`, `/app/perfil/editar`, `/app/perfil/album-privado` | Entende os tipos de perfil, a edição por pessoa, a cor com rótulo e o significado de acesso privado. |
| T03 | Feed | Publique um pequeno texto de teste e encontre o resultado no feed. Depois curta e salve uma publicação de exemplo. | `/app/feed`, `/app/publicar` | Encontra a composição, percebe a confirmação/retorno e entende os estados das interações locais. |
| T04 | Radar | Encontre um perfil próximo usando os filtros e abra suas informações. Explique o que a distância mostrada significa. | `/app/radar`, `/app/busca`, `/app/perfis/marina` | Descobre filtros e recuperação de lista vazia; compreende localização aproximada e perfis fictícios. |
| T05 | Chat | A partir de um perfil, abra uma conversa e envie um texto de teste. Em seguida, observe o exemplo de histórico bloqueado e explique como continuaria. | `/app/perfis/marina`, `/app/mensagens/marina`, `/app/mensagens/marina?estado=bloqueado` | Encontra a ação de conversar, a composição e o retorno; entende o bloqueio demonstrativo e a opção de conhecer planos. |
| T06 | Eventos | Encontre um evento, veja quem irá e indique que pretende participar. Depois encontre o perfil de quem organiza. | `/app/eventos`, `/app/eventos/conexoes`, `/app/profissional` | Distingue agenda, detalhe, presença e organizador; reconhece que a confirmação é simulada. |
| T07 | Planos e assinatura | Compare o gratuito com o Premium, mostre como escolheria um plano e encontre onde reveria ou cancelaria a assinatura. | `/app/planos`, `/app/checkout`, `/app/assinatura`, `/app/acesso-limitado` | Entende a oferta, o limite de acesso e o caráter ilustrativo dos valores; localiza confirmação e cancelamento sem inserir dados financeiros reais. |

Não acionar serviços externos nem realizar cobranças durante o estudo. Se a pessoa confundir a simulação com uma operação real, registrar essa interpretação como problema de clareza.

## Registro por tarefa

Registrar um dos resultados:

- **Não realizada:** tarefa ainda não começou ou foi deixada para outra sessão.
- **Concluiu sem ajuda:** alcançou a meta sem orientação sobre o caminho.
- **Concluiu com ajuda:** alcançou a meta após receber orientação; descrever qual foi.
- **Não concluiu:** houve tentativa, mas a meta não foi alcançada; registrar onde parou e por quê.

Anotar tempo em segundos, ajuda recebida, dificuldade percebida de **1 (muito fácil) a 5 (muito difícil)**, observações e comentário da pessoa. Campos sem resposta permanecem vazios. Um resultado negativo é evidência útil e não deve ser trocado por sucesso para concluir uma sessão.

Modelo por participante:

| Tarefa | Resultado | Tempo (s) | Ajuda recebida | Dificuldade (1–5) | Observações/feedback |
| --- | --- | --- | --- | --- | --- |
| T01 | Não realizada | — | — | — | — |
| T02 | Não realizada | — | — | — | — |
| T03 | Não realizada | — | — | — | — |
| T04 | Não realizada | — | — | — | — |
| T05 | Não realizada | — | — | — | — |
| T06 | Não realizada | — | — | — | — |
| T07 | Não realizada | — | — | — | — |

Depois das tarefas, perguntar o que foi mais confuso, o que faltou para a pessoa se sentir segura ao navegar e qual mudança ajudaria mais. Identificar a tela envolvida, sem registrar informações pessoais.

## Controle das cinco pessoas

O quadro começa vazio e deverá ser preenchido somente após as sessões reais.

| Código | Data | Dispositivo | Participação confirmada | Tarefas registradas | Estado |
| --- | --- | --- | --- | --- | --- |
| P01 | — | — | — | 0/7 | Não realizada |
| P02 | — | — | — | 0/7 | Não realizada |
| P03 | — | — | — | 0/7 | Não realizada |
| P04 | — | — | — | 0/7 | Não realizada |
| P05 | — | — | — | 0/7 | Não realizada |

## Consolidação e encerramento

Após os testes, reunir as exportações e produzir uma síntese com quantidade de pessoas avaliadas, conclusão por tarefa, necessidade de ajuda, dificuldades recorrentes e observações sobre dispositivos. Para cada achado, registrar rota, problema observado, evidência anonimizada, impacto e ajuste proposto. Separar problemas de navegação/interface das integrações futuras que o protótipo declara como pendentes.

A atividade estará pronta para avaliação do cliente quando:

- Existirem cinco sessões reais, com participação confirmada, data, dispositivo e resultados das sete tarefas. Uma tentativa registrada como “Não concluiu” também é resultado; “Não realizada” indica lacuna a resolver ou justificar.
- A síntese e a lista de ajustes estiverem preenchidas com evidências reais.
- Os ajustes acordados forem aplicados ou tiverem uma decisão registrada.
- O cliente revisar a versão resultante e registrar seu aceite ou os pontos que ainda impedem a aprovação em [decisoes.md](decisoes.md).

Preparar o roteiro, implementar o formulário, exportar um arquivo ou passar em testes automatizados não comprova a realização do estudo. A meta de validação com cinco pessoas e a aprovação da S3 permanecem pendentes até haver esses registros.

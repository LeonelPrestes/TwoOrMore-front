# Entrega do frontend — S4

## Imagem e contrato de rede

```sh
docker build --pull -t twoormore-web:local .
node scripts/check-deployment.mjs twoormore-web:local
```

A imagem usa build Node 22 e runtime NGINX não-root (`101:101`), porta `8080`, sem variáveis de ambiente no bundle. Execute o serviço como `web` na mesma rede Docker do serviço `api`, que escuta `3333`. `/auth/*` e `/health/*` são encaminhados sem remover o prefixo, com método, corpo, cookies e cabeçalhos de autenticação preservados. `/healthz` verifica somente o servidor estático.

O runtime admite `read_only: true`, `tmpfs: /tmp`, `cap_drop: [ALL]` e `security_opt: [no-new-privileges:true]`. O DNS da API é resolvido novamente após troca do container. Rotas da SPA usam `index.html`; arquivos ausentes em `/assets/` devolvem 404. HTML/API usam `no-store`; bundles com hash recebem cache de um ano. As fontes são locais, e a CSP permite os estilos inline e previews `blob:` usados pelo protótipo.

O gateway HTTPS externo precisa sobrescrever `X-Forwarded-Proto` e compartilhar a rede com `web`. Configure a origem pública correta na API. O proxy transmite o valor `http`/`https` recebido; o acesso direto a `web` deve ficar restrito ao gateway/rede interna em homologação/produção.

## GitHub Actions

- PRs e pushes em `main`: instalação limpa, TypeScript, testes, build e teste de container isolado.
- Push em `main` após CI: publica `ghcr.io/<owner>/twoormore-web:<commit SHA>` com `GITHUB_TOKEN`, e obtém a referência por digest para implantação.
- Homologação: deploy automático quando a variável de repositório `STAGING_DEPLOY_ENABLED=true` estiver configurada.
- Produção: execução manual de **Frontend CI/CD**, escolhendo `production` e uma imagem já publicada por digest (`ghcr.io/<owner>/twoormore-web@sha256:...`). O environment `production` pode exigir revisão pelo responsável.

Os environments `staging` e `production` usam os mesmos nomes de secrets, com valores próprios:

| Secret | Conteúdo |
| --- | --- |
| `DEPLOY_HOST` | DNS ou IPv4 do servidor |
| `DEPLOY_USER` | Usuário SSH que administra a stack |
| `DEPLOY_SSH_KEY` | Chave privada desse usuário |
| `DEPLOY_KNOWN_HOSTS` | Chave pública do host conferida por canal confiável |

A chamada remota entra em `/opt/twoormore/<environment>` e executa `GHCR_USER='<GitHub actor>' bash ./deploy-component.sh web '<image@sha256:...>'`. Esse script pertence à infraestrutura compartilhada e deve manter lock entre as entregas do backend e frontend, atualizar `WEB_IMAGE`, aplicar a stack, verificar a saúde e recuperar a imagem anterior em caso de falha. Ele precisa estar instalado antes de habilitar o deploy automático. O workflow transmite o `GITHUB_TOKEN` com leitura de pacotes pelo stdin do SSH; o script remoto usa um `DOCKER_CONFIG` temporário para autenticar no GHCR e remover as credenciais ao terminar. A imagem publicada carrega a label OCI `org.opencontainers.image.revision` com o SHA completo do commit para conferir a revisão no host.

O teste local cria containers/rede com nomes aleatórios exclusivos e remove esses recursos ao terminar; não altera os serviços de desenvolvimento. Ele confere filesystem read-only, usuário não-root, SPA/cache/headers, POST de autenticação, cookies, Origin e recuperação após substituição da API.

Referências primárias: [NGINX não-root](https://github.com/nginx/docker-nginx-unprivileged), [proxy NGINX](https://nginx.org/en/docs/http/ngx_http_proxy_module.html), [publicação no GitHub Container Registry](https://docs.github.com/en/actions/tutorials/publish-packages/publish-docker-images).

## Publicação e diagnóstico do GHCR

O workflow publica uma imagem `linux/amd64` com as labels OCI `source` e `revision` verificadas antes do push. As attestations automáticas de provenance/SBOM são desativadas explicitamente para publicar um único manifesto compatível com o registro. O contrato de implantação continua fixado pelo digest e pela revisão; este workflow não publica uma atestação SLSA ou SBOM separada. A configuração foi ajustada após o primeiro push aceitar os blobs e recusar a finalização do índice de attestations.

Se um pacote já existente continuar recusando o push, confira seu vínculo com este repositório e o acesso de escrita de GitHub Actions nas configurações do pacote. `packages: write` no job não substitui a autorização de um pacote associado a outro repositório ou sem acesso concedido. Mantenha `GITHUB_TOKEN` e corrija esse vínculo; não é necessário ampliar as permissões globais do workflow.

Referências: [formatos e desativação de attestations no Docker](https://docs.docker.com/build/metadata/attestations/), [autenticação e vínculo do pacote no GHCR](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry#pushing-container-images).

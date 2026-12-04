import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'

const image = process.argv[2]
if (!image || image.startsWith('-')) {
  console.error('Uso: node scripts/check-deployment.mjs <imagem Docker do frontend>')
  process.exit(1)
}

const fixtureImage = process.env.DEPLOYMENT_FIXTURE_IMAGE || 'node:22-bookworm-slim'
const prefix = `twoormore-web-check-${randomBytes(6).toString('hex')}`
const network = `${prefix}-net`, web = `${prefix}-web`, api = `${prefix}-api`
const ownedContainers = []
let networkCreated = false
const run = (...args) => execFileSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
const pause = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds))

const fixture = `
  require('node:http').createServer((request,response) => {
    let body='';request.on('data',chunk=>body+=chunk);
    request.on('end',()=>{
      response.setHeader('Content-Type','application/json');
      response.setHeader('Set-Cookie','refresh_token=fixture-only; Path=/auth; HttpOnly; SameSite=Lax');
      response.end(JSON.stringify({path:request.url,method:request.method,body,authorization:request.headers.authorization,cookie:request.headers.cookie,origin:request.headers.origin,host:request.headers.host,proto:request.headers['x-forwarded-proto']}));
    });
  }).listen(3333,'0.0.0.0');
`

async function request(base, path, options = {}) {
  return fetch(`${base}${path}`, { ...options, signal: AbortSignal.timeout(12000), redirect: 'manual' })
}

try {
  assert.equal(run('image', 'inspect', '--format', '{{.Config.User}}', image), '101:101', 'A imagem deve executar como usuário não-root.')
  run('network', 'create', network); networkCreated = true
  run('run', '-d', '--name', api, '--network', network, '--network-alias', 'api', '--entrypoint', 'node', fixtureImage, '-e', fixture)
  ownedContainers.push(api)
  run('run', '-d', '--name', web, '--network', network, '--read-only', '--tmpfs', '/tmp:rw,noexec,nosuid,size=64m', '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges:true', '--publish', '127.0.0.1::8080', image)
  ownedContainers.push(web)
  const base = `http://${run('port', web, '8080/tcp').split('\n')[0]}`
  let ready = false
  for (let attempt = 0; attempt < 40; attempt++) {
    try { ready = (await request(base, '/healthz')).status === 200 } catch { /* aguardar boot */ }
    if (ready) break
    await pause(250)
  }
  assert.ok(ready, 'O frontend deve iniciar com filesystem read-only e tmpfs em /tmp.')

  const page = await request(base, '/mapa-do-projeto?visao=fluxos')
  assert.equal(page.status, 200)
  assert.match(page.headers.get('content-type'), /text\/html/)
  assert.equal(page.headers.get('cache-control'), 'no-store')
  assert.equal(page.headers.get('x-content-type-options'), 'nosniff')
  assert.equal(page.headers.get('x-frame-options'), 'DENY')
  assert.match(page.headers.get('content-security-policy'), /script-src 'self'/)
  const html = await page.text()
  const asset = html.match(/src="([^" ]+\.js)"/)?.[1]
  assert.ok(asset, 'O fallback SPA precisa conter o bundle real.')
  const staticAsset = await request(base, asset)
  assert.equal(staticAsset.status, 200)
  assert.match(staticAsset.headers.get('cache-control'), /max-age=31536000, immutable/)
  assert.equal(staticAsset.headers.get('x-content-type-options'), 'nosniff')
  assert.equal((await request(base, '/assets/not-a-real-bundle.js')).status, 404)

  const auth = await request(base, '/auth/contract?challenge=fixture', {
    method: 'POST', body: '{"fixture":true}',
    headers: { 'content-type': 'application/json', authorization: 'Bearer fixture-only', cookie: 'refresh_token=fixture-only', origin: 'https://staging.example.test', 'x-forwarded-proto': 'https' },
  })
  assert.equal(auth.status, 200)
  assert.match(auth.headers.get('set-cookie'), /Path=\/auth; HttpOnly; SameSite=Lax/)
  assert.equal(auth.headers.get('cache-control'), 'no-store')
  const received = await auth.json()
  assert.deepEqual({ ...received, host: undefined }, {
    path: '/auth/contract?challenge=fixture', method: 'POST', body: '{"fixture":true}',
    authorization: 'Bearer fixture-only', cookie: 'refresh_token=fixture-only', origin: 'https://staging.example.test', proto: 'https', host: undefined,
  })
  assert.equal(received.host, new URL(base).host)
  assert.equal((await request(base, '/health/ready')).status, 200)

  // Same DNS alias, new container/IP: nginx must resolve it again without a restart.
  run('rm', '-f', api); ownedContainers.splice(ownedContainers.indexOf(api), 1)
  const unavailable = await request(base, '/auth/contract')
  assert.ok([502, 504].includes(unavailable.status), 'API indisponível deve retornar erro de gateway, sem fallback SPA.')
  assert.doesNotMatch(await unavailable.text(), /<div id="root">/)
  run('run', '-d', '--name', api, '--network', network, '--network-alias', 'api', '--entrypoint', 'node', fixtureImage, '-e', fixture)
  ownedContainers.push(api)
  let resolvedAgain = false
  const recoveryDeadline = Date.now() + 25000
  while (Date.now() < recoveryDeadline) {
    try { resolvedAgain = (await request(base, '/auth/contract')).status === 200 } catch { /* renovar DNS */ }
    if (resolvedAgain) break
    await pause(250)
  }
  assert.ok(resolvedAgain, 'O proxy deve recuperar o DNS da API após substituição do container.')
  console.log('Container frontend aprovado: não-root/read-only, SPA, cache, headers, proxy, cookies e recuperação da API.')
} catch (error) {
  console.error(error.message)
  if (ownedContainers.includes(web)) {
    try { console.error(run('logs', '--tail', '15', web)) } catch { /* preservar erro original */ }
  }
  process.exitCode = 1
} finally {
  for (const container of ownedContainers.reverse()) {
    try { run('rm', '-f', container) } catch { console.error(`Não foi possível remover o container de teste ${container}.`) }
  }
  if (networkCreated) {
    try { run('network', 'rm', network) } catch { console.error(`Não foi possível remover a rede de teste ${network}.`) }
  }
}

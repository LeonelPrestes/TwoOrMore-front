import { renderToString } from 'react-dom/server'
import { matchRoutes, MemoryRouter, type RouteObject } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { screenCatalog } from '../src/demo/catalog'
import { demoAccessRoutes } from '../src/demo/pages/AccessPages'
import { demoAdminRoutes } from '../src/demo/pages/AdminPages'
import { demoCommerceRoutes } from '../src/demo/pages/CommercePages'
import { demoSocialRoutes } from '../src/demo/pages/SocialPages'
import { getScreen, mapScreens, navigationConnections, statusLabels, userFlows } from '../src/navigation/project-map'
import { ProjectMapPage } from '../src/pages/ProjectMapPage'

const origin = 'https://twoormore.test'
const realAuthPaths = ['/entrar', '/criar-conta', '/conta']
const routeDefinitions: RouteObject[] = [
  ...[...demoAccessRoutes, ...demoAdminRoutes, ...demoCommerceRoutes, ...demoSocialRoutes].map(({ path }) => ({ path })),
  ...['/', ...realAuthPaths, '/design-system', '/estilos', '/mapa-do-projeto', '/validacao-do-prototipo', '/telas', '/termos', '/privacidade', '/estados/:state'].map(path => ({ path })),
]
const forbiddenFetch = vi.fn(async () => new Response('{}', { status: 503 }))

function renderMap(query = '') {
  return renderToString(<MemoryRouter initialEntries={[`/mapa-do-projeto${query}`]}><ProjectMapPage /></MemoryRouter>)
}

function textContent(html: string) {
  return html.replace(/<[^>]*>/g, ' ').replaceAll('&amp;', '&').replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>').replace(/\s+/g, ' ').trim()
}

function internalTargets(html: string) {
  return [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].flatMap(match => {
    const url = new URL(match[1]!.replaceAll('&amp;', '&'), origin)
    return url.origin === origin ? [url] : []
  })
}

function screenButtonTexts(html: string) {
  return [...html.matchAll(/<button\b[^>]*\baria-pressed="(?:true|false)"[^>]*>([\s\S]*?)<\/button>/g)].map(match => textContent(match[1]!))
}

beforeEach(() => {
  forbiddenFetch.mockClear()
  vi.stubGlobal('fetch', forbiddenFetch)
})
afterEach(() => { vi.unstubAllGlobals() })

describe('integridade do mapa e dos fluxos', () => {
  it('inclui o catálogo e a autenticação real sem duplicar telas ou mapear a própria página', () => {
    const expectedPaths = new Set([...screenCatalog.filter(({ path }) => path !== '/mapa-do-projeto').map(({ path }) => path), ...realAuthPaths])
    expect(new Set(mapScreens.map(({ path }) => path))).toEqual(expectedPaths)
    expect(new Set(mapScreens.map(({ id }) => id)).size).toBe(mapScreens.length)
    expect(new Set(mapScreens.map(({ path }) => path)).size).toBe(mapScreens.length)
    for (const screen of mapScreens) {
      expect(screen.access.trim(), screen.path).not.toBe('')
      expect(matchRoutes(routeDefinitions, new URL(screen.path, origin).pathname), screen.path).not.toBeNull()
      expect(getScreen(screen.path), screen.path).toEqual(screen)
    }
  })

  it('distingue integrações reais, frontend funcional e demonstrações de forma consistente', () => {
    expect(mapScreens.filter(({ status }) => status === 'backend').map(({ path }) => path).sort()).toEqual([...realAuthPaths].sort())
    for (const path of ['/', '/design-system', '/validacao-do-prototipo']) expect(getScreen(path)?.status, path).toBe('frontend')
    for (const screen of mapScreens.filter(({ path }) => /^\/(demo|onboarding|app|admin)\//.test(path))) {
      expect(screen.status, screen.path).toBe('demo')
    }
    expect(Object.keys(statusLabels).sort()).toEqual(['backend', 'demo', 'frontend', 'pending'])
  })

  it('todas as conexões apontam para telas existentes e identificam seu tipo', () => {
    const ids = new Set(mapScreens.map(({ id }) => id))
    expect(navigationConnections.length).toBeGreaterThan(0)
    for (const edge of navigationConnections) {
      expect(ids.has(edge.from), `Origem: ${edge.from}`).toBe(true)
      expect(ids.has(edge.to), `Destino: ${edge.to}`).toBe(true)
      expect(edge.label.trim(), `${edge.from} → ${edge.to}`).not.toBe('')
      expect(['existing', 'planned']).toContain(edge.kind)
    }
  })

  it('cada fluxo possui entrada, passos alcançáveis e alternativas com destinos válidos', () => {
    expect(new Set(userFlows.map(({ id }) => id)).size).toBe(userFlows.length)
    expect(userFlows.length).toBeGreaterThan(0)
    for (const flow of userFlows) {
      expect(flow.entryCondition.trim(), flow.id).not.toBe('')
      expect(flow.steps.length, flow.id).toBeGreaterThan(0)
      const byId = new Map(flow.steps.map(step => [step.id, step]))
      expect(byId.size, flow.id).toBe(flow.steps.length)
      const visited = new Set<string>()
      const visit = (id: string) => {
        expect(byId.has(id), `${flow.id}: destino ${id}`).toBe(true)
        if (visited.has(id)) return
        visited.add(id)
        const step = byId.get(id)!
        if (step.screen) expect(getScreen(step.screen), `${flow.id}: ${step.screen}`).toBeDefined()
        if (step.next) visit(step.next)
        for (const branch of step.branches ?? []) {
          expect(branch.label.trim(), flow.id).not.toBe('')
          expect(['existing', 'planned']).toContain(branch.kind)
          visit(branch.to)
        }
      }
      visit(flow.steps[0]!.id)
      expect([...visited].sort(), `Passos desconectados: ${flow.id}`).toEqual([...byId.keys()].sort())
    }
  })
})

describe('página navegável do mapa', () => {
  it('apresenta mapa, fluxos e legenda sem consultar a API', () => {
    const html = renderMap()
    expect(html).toMatch(/<h1(?:\s[^>]*)?>/)
    const text = textContent(html)
    for (const label of Object.values(statusLabels)) expect(text).toContain(label)
    expect(internalTargets(html).some(url => url.searchParams.get('visao') === 'fluxos')).toBe(true)
    expect(forbiddenFetch).not.toHaveBeenCalled()
  })

  it('oferece recuperação quando os filtros não encontram uma tela', () => {
    const html = renderMap('?q=zzzz-tela-inexistente-zzzz')
    expect(textContent(html)).toContain('Limpar filtros')
    expect(textContent(html)).toMatch(/Nenhum|Nenhuma/)
    expect(forbiddenFetch).not.toHaveBeenCalled()
  })

  it('encontra telas mesmo com busca sem acentos', () => {
    const html = renderMap('?q=verificacao')
    const buttons = screenButtonTexts(html)
    expect(buttons.some(text => text.includes('Verificação de idade'))).toBe(true)
    expect(buttons.some(text => text.includes('Criar publicação'))).toBe(false)
    expect(forbiddenFetch).not.toHaveBeenCalled()
  })

  it('combina área e implementação e permite revisar apenas integrações reais', () => {
    const backend = screenButtonTexts(renderMap('?status=backend'))
    for (const path of realAuthPaths) expect(backend.some(text => text.includes(getScreen(path)!.title)), path).toBe(true)
    expect(backend.some(text => text.includes('Radar'))).toBe(false)
    const noResults = renderMap(`?area=${encodeURIComponent('Administração')}&status=backend`)
    expect(textContent(noResults)).toMatch(/Nenhum|Nenhuma/)
    expect(textContent(noResults)).toContain('Limpar filtros')
    expect(forbiddenFetch).not.toHaveBeenCalled()
  })

  it('um link direto seleciona a tela real e mantém seu destino acessível', () => {
    const html = renderMap(`?tela=${encodeURIComponent('/conta')}`)
    expect(internalTargets(html).some(url => url.pathname === '/conta')).toBe(true)
    expect(textContent(html)).toContain(getScreen('/conta')!.access)
    expect(forbiddenFetch).not.toHaveBeenCalled()
  })

  it('preserva a query de um estado ao abrir a tela correspondente', () => {
    const path = '/onboarding/verificacao?estado=falha'
    const html = renderMap(`?tela=${encodeURIComponent(path)}`)
    expect(internalTargets(html).some(url => `${url.pathname}${url.search}` === path)).toBe(true)
    expect(textContent(html)).toContain(getScreen(path)!.title)
    expect(forbiddenFetch).not.toHaveBeenCalled()
  })

  it.each([
    { source: '/app/conta-expirada', target: '/app/mensagens?estado=bloqueado' },
    { source: '/app/configuracoes/dados', target: '/app/ajuda?tema=privacidade' },
  ])('preserva o estado ao navegar pelo mapa de $source para $target', ({ source, target }) => {
    const originHtml = renderMap(`?tela=${encodeURIComponent(source)}`)
    const deepLink = internalTargets(originHtml).find(url => url.pathname === '/mapa-do-projeto' && url.searchParams.get('tela') === target)
    expect(deepLink, `Conexão com estado ausente em ${source}`).toBeDefined()
    const destinationHtml = renderMap(`${deepLink!.search}${deepLink!.hash}`)
    expect(internalTargets(destinationHtml).some(url => `${url.pathname}${url.search}` === target)).toBe(true)
    expect(textContent(destinationHtml)).toContain(getScreen(target)!.title)
    expect(forbiddenFetch).not.toHaveBeenCalled()
  })

  it('o fluxo de conexões permite abrir diretamente a conversa no estado bloqueado', () => {
    const html = renderMap('?visao=fluxos&fluxo=conexoes')
    expect(internalTargets(html).some(url => `${url.pathname}${url.search}` === '/app/mensagens/marina?estado=bloqueado')).toBe(true)
    expect(forbiddenFetch).not.toHaveBeenCalled()
  })

  for (const flow of userFlows) {
    it(`abre o fluxo ${flow.id} por URL com seus passos e destinos válidos`, () => {
      const html = renderMap(`?visao=fluxos&fluxo=${encodeURIComponent(flow.id)}`)
      const text = textContent(html)
      expect(text).toContain(flow.entryCondition)
      for (const step of flow.steps) expect(text).toContain(step.title)
      for (const target of internalTargets(html)) {
        expect(matchRoutes(routeDefinitions, target.pathname), `${flow.id}: ${target.href}`).not.toBeNull()
      }
      expect(forbiddenFetch).not.toHaveBeenCalled()
    })
  }

  it('recupera identificadores e filtros inválidos mantendo a navegação utilizável', () => {
    for (const query of ['?tela=%2Fnao-existe', '?visao=fluxos&fluxo=nao-existe', '?area=nao-existe&status=nao-existe']) {
      const html = renderMap(query)
      expect(html).toMatch(/<h1(?:\s[^>]*)?>/)
      expect(internalTargets(html).length).toBeGreaterThan(0)
      for (const target of internalTargets(html)) expect(matchRoutes(routeDefinitions, target.pathname), target.href).not.toBeNull()
    }
    expect(forbiddenFetch).not.toHaveBeenCalled()
  })
})

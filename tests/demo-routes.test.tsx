import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { matchRoutes, MemoryRouter, Route, Routes, type RouteObject } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { I18nProvider } from '../src/i18n'
import { DemoProvider } from '../src/demo/DemoContext'
import DemoExperience from '../src/demo/DemoExperience'
import { DemoCatalogPage, DemoShell } from '../src/demo/DemoShell'
import { screenCatalog } from '../src/demo/catalog'
import { profiles } from '../src/demo/data'
import { demoAccessRoutes } from '../src/demo/pages/AccessPages'
import { demoSocialRoutes } from '../src/demo/pages/SocialPages'
import { demoCommerceRoutes } from '../src/demo/pages/CommercePages'
import { demoAdminRoutes } from '../src/demo/pages/AdminPages'
import { LegalPage, StatePage } from '../src/demo/pages/StatePages'
import { StyleGuidePage } from '../src/pages/StyleGuidePage'
import { ProjectMapPage } from '../src/pages/ProjectMapPage'
import { PrototypeValidationPage } from '../src/pages/PrototypeValidationPage'

const demoRoutes = [...demoAccessRoutes, ...demoSocialRoutes, ...demoCommerceRoutes, ...demoAdminRoutes]
const standaloneRoutes: { path: string; element: ReactNode }[] = [
  { path: '/telas', element: <DemoCatalogPage /> },
  { path: '/mapa-do-projeto', element: <ProjectMapPage /> },
  { path: '/validacao-do-prototipo', element: <PrototypeValidationPage /> },
  { path: '/termos', element: <LegalPage /> },
  { path: '/privacidade', element: <LegalPage privacy /> },
  { path: '/estados/:state', element: <StatePage /> },
]

// A página inicial e a autenticação real preexistente não pertencem ao protótipo.
// Elas continuam sendo destinos legítimos dos links de navegação e recuperação.
const existingRoutePaths = ['/', '/entrar', '/criar-conta', '/conta', '/app', '/admin', '/estilos']
const knownRoutes: RouteObject[] = [
  ...demoRoutes.map(({ path }) => ({ path })),
  ...standaloneRoutes.map(({ path }) => ({ path })),
  { path: '/design-system' },
  ...existingRoutePaths.map((path) => ({ path })),
]
const prototypeScreens = screenCatalog.filter(({ path }) => path !== '/')
const forbiddenFetch = vi.fn(async () => new Response('{}', { status: 503 }))

function renderScreen(path: string): string {
  return renderToString(
    <I18nProvider><DemoProvider><MemoryRouter initialEntries={[path]}><Routes>
      <Route path="/design-system" element={<StyleGuidePage />} />
      <Route element={<DemoShell />}>
        {[...demoRoutes, ...standaloneRoutes].map(({ path: routePath, element }) => (
          <Route key={routePath} path={routePath} element={element} />
        ))}
      </Route>
      <Route path="*" element={<div data-unmatched-route="true" />} />
    </Routes></MemoryRouter></DemoProvider></I18nProvider>,
  )
}

function htmlText(html: string): string {
  return html.replace(/<[^>]*>/g, ' ')
    .replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#x27;', "'")
    .replaceAll('&lt;', '<').replaceAll('&gt;', '>')
    .replace(/\s+/g, ' ').trim()
}

function renderRealExperience(path: string): string {
  return renderToString(<I18nProvider><DemoProvider><MemoryRouter initialEntries={[path]}><DemoExperience /></MemoryRouter></DemoProvider></I18nProvider>)
}

function headingText(html: string): string {
  const heading = html.match(/<h1(?:\s[^>]*)?>([\s\S]*?)<\/h1>/)?.[1]
  return heading ? htmlText(heading) : ''
}

function internalLinks(html: string, currentPath: string): string[] {
  const currentUrl = new URL(currentPath, 'https://twoormore.test')
  const links = [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)]
  return links.flatMap((match) => {
    const href = match[1]!.replaceAll('&amp;', '&')
    const target = new URL(href, currentUrl)
    return target.origin === currentUrl.origin ? [`${target.pathname}${target.search}${target.hash}`] : []
  })
}

beforeEach(() => {
  forbiddenFetch.mockClear()
  vi.stubGlobal('fetch', forbiddenFetch)
})

afterEach(() => { vi.unstubAllGlobals() })

describe('cobertura das jornadas do protótipo', () => {
  it('o catálogo cobre as áreas funcionais solicitadas e não tem entradas duplicadas', () => {
    const areas = new Set(screenCatalog.map(({ group }) => group))
    for (const area of ['Acesso', 'Onboarding', 'Social', 'Perfis', 'Descoberta', 'Conexões', 'Comunidade', 'Assinatura', 'Configurações', 'Administração', 'Estados e documentos', 'Design system']) {
      expect(areas.has(area), `Área ausente: ${area}`).toBe(true)
    }
    expect(new Set(screenCatalog.map(({ path }) => path)).size).toBe(screenCatalog.length)
    expect(new Set(demoRoutes.map(({ path }) => path)).size).toBe(demoRoutes.length)
  })

  it('cada rota funcional do protótipo tem uma entrada revisável no catálogo', () => {
    const uncovered = demoRoutes.filter(({ path }) => !prototypeScreens.some((screen) => {
      const match = matchRoutes([{ path }], new URL(screen.path, 'https://twoormore.test').pathname)
      return match !== null
    })).map(({ path }) => path)
    expect(uncovered, 'Rotas implementadas sem entrada no catálogo').toEqual([])
  })

  for (const screen of prototypeScreens) {
    it(`${screen.group}: ${screen.title} (${screen.path}) resolve e apresenta conteúdo`, () => {
      const pathname = new URL(screen.path, 'https://twoormore.test').pathname
      expect(matchRoutes(knownRoutes, pathname), `Rota sem definição: ${screen.path}`).not.toBeNull()
      const html = renderScreen(screen.path)
      expect(html).not.toContain('data-unmatched-route="true"')
      expect(/<h1(?:\s[^>]*)?>[\s\S]*?<\/h1>/.test(html), `Título principal ausente em ${screen.path}`).toBe(true)
      expect(htmlText(html).length).toBeGreaterThan(100)
      expect(forbiddenFetch, `Renderização não deve chamar API em ${screen.path}`).not.toHaveBeenCalled()
    })
  }

  it('todos os links internos renderizados apontam para rotas existentes, incluindo parâmetros e query', () => {
    const broken: { from: string; to: string }[] = []
    for (const screen of [...prototypeScreens, { path: '/telas' }]) {
      const html = renderScreen(screen.path)
      for (const href of internalLinks(html, screen.path)) {
        const pathname = new URL(href, 'https://twoormore.test').pathname
        if (!matchRoutes(knownRoutes, pathname)) broken.push({ from: screen.path, to: href })
      }
    }
    expect(broken, 'Links internos sem rota correspondente').toEqual([])
    expect(forbiddenFetch).not.toHaveBeenCalled()
  })

  for (const path of ['/telas', '/mapa-do-projeto', '/validacao-do-prototipo', '/app/feed', '/app/perfis/marina', '/app/mensagens/dani', '/app/eventos/conexoes', '/app/pagamentos/DEMO-1201', '/admin/usuarios/marina', '/admin/verificacoes', '/onboarding/verificacao?estado=falha', '/termos', '/estados/erro']) {
    it(`o roteador real integra a tela ${path}`, () => {
      const html = renderRealExperience(path)
      const expectedHeading = headingText(renderScreen(path))
      expect(expectedHeading.length).toBeGreaterThan(0)
      expect(headingText(html)).toBe(expectedHeading)
      expect(htmlText(html)).toContain(path === '/validacao-do-prototipo' ? 'Dados fictícios nas tarefas' : 'Dados fictícios')
      expect(forbiddenFetch).not.toHaveBeenCalled()
    })
  }

  it('o roteador real oferece recuperação para endereço desconhecido', () => {
    const html = renderRealExperience('/uma-tela-que-nao-existe')
    expect(headingText(html)).toBe('Esse caminho ainda não existe.')
    expect(internalLinks(html, '/uma-tela-que-nao-existe')).toContain('/telas')
    expect(forbiddenFetch).not.toHaveBeenCalled()
  })

  it('as queries de estado mostram falha, aprovação e histórico bloqueado sem operações reais', () => {
    const failure = htmlText(renderRealExperience('/onboarding/verificacao?estado=falha'))
    const approved = htmlText(renderRealExperience('/onboarding/verificacao?estado=aprovado'))
    const blocked = renderRealExperience('/app/mensagens/marina?estado=bloqueado')
    expect(failure).toContain('Vamos tentar mais uma vez?')
    expect(failure).not.toContain('Centralize seu rosto')
    expect(approved).toContain('Exemplo de verificação concluída')
    expect(approved).toContain('Nenhuma idade foi realmente verificada.')
    expect(htmlText(blocked)).toContain('As conversas continuam aqui.')
    expect(blocked).not.toContain('class="chat-composer"')
    expect(forbiddenFetch).not.toHaveBeenCalled()
  })

  it('renderiza os destinos concretos de perfis e conversas de todos os tipos', () => {
    for (const profile of profiles) {
      for (const path of [`/app/perfis/${profile.id}`, `/app/mensagens/${profile.id}`]) {
        const html = renderScreen(path)
        expect(html, `Destino dinâmico inválido: ${path}`).not.toContain('data-unmatched-route="true"')
        expect(/<h1(?:\s[^>]*)?>/.test(html), `Cabeçalho ausente em ${path}`).toBe(true)
        expect(htmlText(html).includes(profile.name), `Identidade ausente no destino ${path}`).toBe(true)
      }
    }
    expect(forbiddenFetch).not.toHaveBeenCalled()
  })

  it('mostra a primeira página em ordem e identifica o visualizador nas fotos', () => {
    const feed = renderScreen('/app/feed')
    const text = htmlText(feed)
    expect(text).toContain('há 12 min')
    expect(text.indexOf('há 38 min')).toBeGreaterThan(text.indexOf('há 12 min'))
    expect(text).not.toContain('há 1 h')
    expect(text).toContain('Carregar mais antigas')
    expect(feed.match(/#K8P21/g)).toHaveLength(2)
    expect(feed.match(/<time dateTime=/gi)).toHaveLength(2)
  })

  it('oferece o mesmo raio inicial nos dois controles e locais sem mapa', () => {
    for (const path of ['/app/configuracoes', '/app/radar']) {
      const html = renderScreen(path)
      expect(html).toContain('Raio do radar')
      expect(html).toMatch(/<option value="50" selected/)
    }
    expect(renderScreen('/app/radar')).toContain('/app/check-in?local=lounge')
    expect(htmlText(renderScreen('/app/check-in?local=lounge'))).toContain('Check-in em Lounge 21')
    expect(htmlText(renderScreen('/app/check-in?local=desconhecido'))).not.toContain('Confirmar check-in')
  })

  it('identifica dados fictícios no aplicativo e representa os cinco tipos de perfil', () => {
    expect(htmlText(renderScreen('/app/feed'))).toContain('Dados fictícios')
    expect(new Set(profiles.map(({ type }) => type))).toEqual(new Set(['couple', 'woman', 'man', 'trans', 'lgbt']))
    expect(new Set(profiles.map(({ id }) => id)).size).toBe(profiles.length)
    for (const profile of profiles) {
      const ages = profile.ages.match(/\d+/g)?.map(Number) ?? []
      expect(ages.length, `Idade ilustrativa ausente em ${profile.id}`).toBeGreaterThan(0)
      expect(ages.every((age) => age >= 18), `Perfil fictício deve ser adulto: ${profile.id}`).toBe(true)
    }
  })

  it('os módulos de telas não importam o cliente real nem chamam fetch diretamente', () => {
    for (const name of ['AccessPages', 'SocialPages', 'CommercePages', 'AdminPages']) {
      const file = fileURLToPath(new URL(`../src/demo/pages/${name}.tsx`, import.meta.url))
      const source = readFileSync(file, 'utf8')
      expect(source, `${name} deve permanecer apenas frontend demonstrativo`).not.toMatch(/\bfetch\s*\(|\bauthClient\s*\.|from\s+['"][^'"]*auth-client/)
    }
  })
})

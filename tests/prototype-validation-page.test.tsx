import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PrototypeValidationPage } from '../src/pages/PrototypeValidationPage'
import { participantIds, validationTasks } from '../src/validation/prototype-validation'

const forbiddenFetch = vi.fn(async () => new Response('{}', { status: 503 }))

function renderPage() {
  return renderToString(<MemoryRouter initialEntries={['/validacao-do-prototipo']}><PrototypeValidationPage /></MemoryRouter>)
}

function textContent(html: string) {
  return html.replace(/<[^>]*>/g, ' ').replaceAll('&amp;', '&').replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'").replace(/\s+/g, ' ').trim()
}

function attribute(tag: string, name: string) {
  return tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1]?.replaceAll('&amp;', '&')
}

beforeEach(() => {
  forbiddenFetch.mockClear()
  vi.stubGlobal('fetch', forbiddenFetch)
})
afterEach(() => { vi.unstubAllGlobals() })

describe('registro de validação do protótipo', () => {
  it('inicia em zero sessões completas, com cinco participantes a preencher e sem chamar API', () => {
    const html = renderPage()
    expect(textContent(html)).toContain('Validação do protótipo')
    const progress = html.match(/<progress\b[^>]*>/)?.[0]
    expect(progress).toBeDefined()
    expect(attribute(progress!, 'max')).toBe('5')
    expect(attribute(progress!, 'value')).toBe('0')
    const participantNavigation = html.match(/<nav\b[^>]*aria-label="Escolher participante"[^>]*>([\s\S]*?)<\/nav>/)?.[1]
    expect(participantNavigation).toBeDefined()
    for (const id of participantIds) expect(textContent(participantNavigation!)).toContain(`${id} A preencher`)
    expect(textContent(participantNavigation!)).not.toContain('Registro completo')
    expect(forbiddenFetch).not.toHaveBeenCalled()
  })

  it('apresenta a primeira sessão sem data, respostas ou consentimentos presumidos', () => {
    const html = renderPage()
    const form = html.match(/<form\b[^>]*aria-label="Registro da sessão P01"[^>]*>([\s\S]*?)<\/form>/)?.[1]
    expect(form).toBeDefined()
    const inputs = [...form!.matchAll(/<input\b[^>]*>/g)].map(match => match[0])
    expect(inputs.length).toBeGreaterThan(0)
    for (const input of inputs) {
      if (attribute(input, 'type') === 'checkbox') expect(input).not.toMatch(/\schecked(?:\s|=|\/?>)/)
      else expect(attribute(input, 'value')).toBe('')
    }
    for (const textarea of form!.matchAll(/<textarea\b[^>]*>([\s\S]*?)<\/textarea>/g)) expect(textarea[1]).toBe('')
    for (const select of form!.matchAll(/<select\b[^>]*>([\s\S]*?)<\/select>/g)) {
      const selected = [...select[1]!.matchAll(/<option\b[^>]*>/g)].map(match => match[0]).filter(option => /\sselected(?:\s|=|>)/.test(option))
      expect(selected).toHaveLength(1)
      expect(attribute(selected[0]!, 'value')).toBe('')
    }
    expect(forbiddenFetch).not.toHaveBeenCalled()
  })

  it('oferece as sete tarefas em novas abas nas telas demonstrativas corretas', () => {
    const html = renderPage()
    const links = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]
    const taskLinks = links
      .filter(match => textContent(match[2]!) === 'Abrir tarefa')
    expect(taskLinks).toHaveLength(validationTasks.length)
    for (const task of validationTasks) {
      expect(textContent(html)).toContain(`${task.id} · ${task.title}`)
      const link = taskLinks.find(match => attribute(match[1]!, 'href') === task.startPath)
      expect(link, `Tarefa sem link: ${task.id}`).toBeDefined()
      expect(attribute(link![1]!, 'target')).toBe('_blank')
      expect(attribute(link![1]!, 'rel')?.split(/\s+/)).toEqual(expect.arrayContaining(['noopener', 'noreferrer']))
      expect(['/entrar', '/criar-conta', '/conta']).not.toContain(attribute(link![1]!, 'href'))
    }
    const mapLink = links.find(match => attribute(match[1]!, 'href') === '/mapa-do-projeto')
    expect(mapLink).toBeDefined()
    expect(attribute(mapLink![1]!, 'target')).toBe('_blank')
    expect(attribute(mapLink![1]!, 'rel')?.split(/\s+/)).toEqual(expect.arrayContaining(['noopener', 'noreferrer']))
    expect(forbiddenFetch).not.toHaveBeenCalled()
  })
})

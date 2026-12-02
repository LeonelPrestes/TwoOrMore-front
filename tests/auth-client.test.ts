import { describe, expect, it, vi } from 'vitest'
import { ApiError, createAuthClient, type PublicUser } from '../src/lib/auth-client'

const user: PublicUser = {
  id: '11111111-1111-4111-8111-111111111111',
  username: 'pessoa_teste',
  email: 'pessoa@example.com',
  role: 'USER',
  plan: 'FREE',
  isAgeVerified: false,
  isEmailVerified: false,
  twoFactorEnabled: false,
  createdAt: '2026-12-01T12:00:00.000Z',
}
const credentials = { email: user.email, password: 'Uma senha de teste!' }
const session = (token: string) => ({ user, accessToken: token, tokenType: 'Bearer', expiresIn: 900 })
const json = (payload: unknown, status = 200, headers?: HeadersInit) => new Response(JSON.stringify(payload), { status, headers })
const unauthorized = () => json({ message: 'Sessão inválida ou expirada' }, 401)

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((done) => { resolve = done })
  return { promise, resolve }
}

function createTestClient(fetch: typeof globalThis.fetch) {
  return createAuthClient({ baseUrl: 'http://localhost:3333/', fetch })
}

describe('cliente de autenticação', () => {
  it('cadastro envia JSON com credenciais e retorna somente dados públicos sem criar sessão', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json({ user: { ...user, passwordHash: 'private' } }, 201))
      .mockResolvedValueOnce(unauthorized())
    const client = createTestClient(fetch)
    const input = { ...credentials, username: user.username }
    expect(await client.register(input)).toEqual(user)
    const [url, init] = fetch.mock.calls[0]!
    expect(url).toBe('http://localhost:3333/auth/register')
    expect(init?.credentials).toBe('include')
    expect(init?.method).toBe('POST')
    expect(init?.body).toBe(JSON.stringify(input))
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json')
    expect(new Headers(init?.headers).has('Authorization')).toBe(false)
    expect(await client.getCurrentUser()).toBeNull()
    expect(fetch.mock.calls[1]?.[0]).toBe('http://localhost:3333/auth/refresh')
  })

  it('login mantém o JWT em memória e o envia somente na consulta protegida', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json(session('access-token')))
      .mockResolvedValueOnce(json({ user }))
    const client = createTestClient(fetch)
    expect(await client.login(credentials)).toEqual(user)
    expect(await client.getCurrentUser()).toEqual(user)
    const [, init] = fetch.mock.calls[1]!
    expect(init?.credentials).toBe('include')
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer access-token')
    expect(new Headers(init?.headers).has('Content-Type')).toBe(false)
  })

  it('preserva o status e a mensagem de credenciais inválidas', async () => {
    const client = createTestClient(vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(json({ message: 'E-mail ou senha inválidos' }, 401)))
    await expect(client.login(credentials)).rejects.toMatchObject({
      name: 'ApiError', status: 401, message: 'E-mail ou senha inválidos',
    })
  })

  it('interpreta Retry-After e não apresenta detalhes internos de falhas 503', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json({ message: 'Muitas tentativas' }, 429, { 'Retry-After': '60' }))
      .mockResolvedValueOnce(json({ message: 'postgresql://secret@internal/db' }, 503))
    const client = createTestClient(fetch)
    await expect(client.login(credentials)).rejects.toMatchObject({ status: 429, retryAfterSeconds: 60 })
    await expect(client.login(credentials)).rejects.toMatchObject({
      status: 503, message: 'Serviço temporariamente indisponível. Tente novamente em instantes.',
    })
  })

  it('distingue falha de rede de ausência de sessão', async () => {
    const client = createTestClient(vi.fn<typeof globalThis.fetch>().mockRejectedValue(new TypeError('Network trace')))
    await expect(client.getCurrentUser()).rejects.toMatchObject({ name: 'ApiError', status: 0 })
    const anonymous = createTestClient(vi.fn<typeof globalThis.fetch>().mockResolvedValue(unauthorized()))
    expect(await anonymous.getCurrentUser()).toBeNull()
  })

  it('interrompe uma renovação travada após 15s e libera a fila para nova tentativa', async () => {
    vi.useFakeTimers()
    try {
      const fetch = vi.fn<typeof globalThis.fetch>()
        .mockImplementationOnce((_input, init) => new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true })
        }))
        .mockResolvedValueOnce(json(session('after-timeout')))
      const client = createTestClient(fetch)
      const resultsPromise = Promise.allSettled([client.getCurrentUser(), client.refreshSession()])
      await Promise.resolve()
      expect(fetch).toHaveBeenCalledTimes(1)

      await vi.advanceTimersByTimeAsync(14_999)
      expect(fetch.mock.calls[0]?.[1]?.signal?.aborted).toBe(false)
      await vi.advanceTimersByTimeAsync(1)
      const results = await resultsPromise
      for (const result of results) {
        expect(result.status).toBe('rejected')
        if (result.status === 'rejected') expect(result.reason).toMatchObject({ name: 'ApiError', status: 0 })
      }
      expect(fetch.mock.calls[0]?.[1]?.signal?.aborted).toBe(true)
      expect(vi.getTimerCount()).toBe(0)

      expect(await client.getCurrentUser()).toEqual(user)
      expect(fetch).toHaveBeenCalledTimes(2)
      expect(vi.getTimerCount()).toBe(0)
    } finally {
      vi.useRealTimers()
    }
  })

  it('agrupa restaurações simultâneas em uma única renovação de cookie', async () => {
    const pending = deferred<Response>()
    const fetch = vi.fn<typeof globalThis.fetch>().mockReturnValue(pending.promise)
    const client = createTestClient(fetch)
    const results = [client.getCurrentUser(), client.getCurrentUser(), client.refreshSession()]
    await Promise.resolve()
    expect(fetch).toHaveBeenCalledTimes(1)
    pending.resolve(json(session('restored-token')))
    expect(await Promise.all(results)).toEqual([user, user, user])
  })

  it('renova após 401 e repete a consulta protegida apenas uma vez', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json(session('old-token')))
      .mockResolvedValueOnce(unauthorized())
      .mockResolvedValueOnce(json(session('new-token')))
      .mockResolvedValueOnce(json({ user }))
    const client = createTestClient(fetch)
    await client.login(credentials)
    expect(await client.getCurrentUser()).toEqual(user)
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      'http://localhost:3333/auth/login', 'http://localhost:3333/auth/me',
      'http://localhost:3333/auth/refresh', 'http://localhost:3333/auth/me',
    ])
    expect(new Headers(fetch.mock.calls[3]?.[1]?.headers).get('Authorization')).toBe('Bearer new-token')
  })

  it('não entra em loop quando a nova consulta também recebe 401', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json(session('old-token')))
      .mockResolvedValueOnce(unauthorized())
      .mockResolvedValueOnce(json(session('new-token')))
      .mockResolvedValueOnce(unauthorized())
    const client = createTestClient(fetch)
    await client.login(credentials)
    expect(await client.getCurrentUser()).toBeNull()
    expect(fetch).toHaveBeenCalledTimes(4)
  })

  it('uma resposta 401 antiga não consome novamente o cookie já renovado', async () => {
    const lateUnauthorized = deferred<Response>()
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json(session('old-token')))
      .mockResolvedValueOnce(unauthorized())
      .mockReturnValueOnce(lateUnauthorized.promise)
      .mockResolvedValueOnce(json(session('new-token')))
      .mockResolvedValueOnce(json({ user }))
      .mockResolvedValueOnce(json({ user }))
    const client = createTestClient(fetch)
    await client.login(credentials)
    const first = client.getCurrentUser()
    const late = client.getCurrentUser()
    expect(await first).toEqual(user)
    lateUnauthorized.resolve(unauthorized())
    expect(await late).toEqual(user)
    expect(fetch.mock.calls.filter(([url]) => String(url).endsWith('/refresh'))).toHaveLength(1)
  })

  it('erro de serviço na consulta do perfil não dispara renovação nem limpa a sessão', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json(session('existing-token')))
      .mockResolvedValueOnce(json({ message: 'Erro interno' }, 503))
      .mockResolvedValueOnce(json({ user }))
    const client = createTestClient(fetch)
    await client.login(credentials)
    await expect(client.getCurrentUser()).rejects.toMatchObject({ status: 503 })
    expect(await client.getCurrentUser()).toEqual(user)
    expect(fetch.mock.calls.filter(([url]) => String(url).endsWith('/refresh'))).toHaveLength(0)
    expect(new Headers(fetch.mock.calls[2]?.[1]?.headers).get('Authorization')).toBe('Bearer existing-token')
  })

  it('logout aguarda a renovação em andamento e não restaura o JWT depois', async () => {
    const pending = deferred<Response>()
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json(session('old-token')))
      .mockReturnValueOnce(pending.promise)
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(unauthorized())
    const client = createTestClient(fetch)
    await client.login(credentials)
    const refresh = client.refreshSession()
    const logout = client.logout()
    await Promise.resolve()
    expect(fetch.mock.calls.map(([url]) => url)).not.toContain('http://localhost:3333/auth/logout')
    pending.resolve(json(session('new-token')))
    await refresh
    await logout
    expect(await client.getCurrentUser()).toBeNull()
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      'http://localhost:3333/auth/login', 'http://localhost:3333/auth/refresh',
      'http://localhost:3333/auth/logout', 'http://localhost:3333/auth/refresh',
    ])
  })

  it('falha no logout preserva o token para permitir nova tentativa', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json(session('existing-token')))
      .mockResolvedValueOnce(json({ message: 'Erro interno' }, 503))
      .mockResolvedValueOnce(json({ user }))
    const client = createTestClient(fetch)
    await client.login(credentials)
    await expect(client.logout()).rejects.toBeInstanceOf(ApiError)
    expect(await client.getCurrentUser()).toEqual(user)
    expect(new Headers(fetch.mock.calls[2]?.[1]?.headers).get('Authorization')).toBe('Bearer existing-token')
  })

  it('login e logout simultâneos respeitam a ordem sem ressuscitar a sessão', async () => {
    const pending = deferred<Response>()
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockReturnValueOnce(pending.promise)
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(unauthorized())
    const client = createTestClient(fetch)
    const login = client.login(credentials)
    const logout = client.logout()
    pending.resolve(json(session('login-token')))
    await login
    await logout
    expect(await client.getCurrentUser()).toBeNull()
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      'http://localhost:3333/auth/login', 'http://localhost:3333/auth/logout', 'http://localhost:3333/auth/refresh',
    ])
  })

  it('descarta uma resposta de perfil que chegou depois do logout', async () => {
    const pending = deferred<Response>()
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json(session('existing-token')))
      .mockReturnValueOnce(pending.promise)
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
    const client = createTestClient(fetch)
    await client.login(credentials)
    const profile = client.getCurrentUser()
    await client.logout()
    pending.resolve(json({ user }))
    expect(await profile).toBeNull()
  })

  it('rejeita respostas fora do contrato sem assumir uma sessão autenticada', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json({ user, accessToken: 'token', tokenType: 'Different', expiresIn: 900 }))
      .mockResolvedValueOnce(unauthorized())
    const client = createTestClient(fetch)
    await expect(client.login(credentials)).rejects.toMatchObject({ status: 502 })
    expect(await client.getCurrentUser()).toBeNull()
    expect(fetch.mock.calls[1]?.[0]).toBe('http://localhost:3333/auth/refresh')
  })
})

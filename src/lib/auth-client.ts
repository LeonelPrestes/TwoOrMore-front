export interface PublicUser {
  id: string
  username: string
  email: string
  role: 'USER' | 'MODERATOR' | 'ADMIN'
  plan: 'FREE' | 'PREMIUM'
  isAgeVerified: boolean
  isEmailVerified: boolean
  twoFactorEnabled: boolean
  createdAt: string
}

export interface RegisterInput {
  username: string
  email: string
  password: string
}

export interface LoginInput {
  email: string
  password: string
}

export class ApiError extends Error {
  readonly status: number
  readonly retryAfterSeconds: number | undefined

  constructor(message: string, status: number, retryAfterSeconds?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.retryAfterSeconds = retryAfterSeconds
  }
}

interface AuthClientOptions {
  baseUrl?: string
  fetch?: typeof globalThis.fetch
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function unexpectedResponse(): ApiError {
  return new ApiError('O servidor retornou uma resposta inesperada. Tente novamente.', 502)
}

function readPublicUser(value: unknown): PublicUser {
  if (!isRecord(value)
    || typeof value.id !== 'string' || !value.id
    || typeof value.username !== 'string' || !value.username
    || typeof value.email !== 'string' || !value.email
    || !['USER', 'MODERATOR', 'ADMIN'].includes(String(value.role))
    || !['FREE', 'PREMIUM'].includes(String(value.plan))
    || typeof value.isAgeVerified !== 'boolean'
    || typeof value.isEmailVerified !== 'boolean'
    || typeof value.twoFactorEnabled !== 'boolean'
    || typeof value.createdAt !== 'string' || !Number.isFinite(Date.parse(value.createdAt))) {
    throw unexpectedResponse()
  }

  // Somente campos públicos entram no estado React, mesmo diante de campos extras na API.
  return {
    id: value.id,
    username: value.username,
    email: value.email,
    role: value.role as PublicUser['role'],
    plan: value.plan as PublicUser['plan'],
    isAgeVerified: value.isAgeVerified,
    isEmailVerified: value.isEmailVerified,
    twoFactorEnabled: value.twoFactorEnabled,
    createdAt: value.createdAt,
  }
}

function readRetryAfter(value: string | null): number | undefined {
  if (!value) return undefined
  const seconds = /^\d+$/.test(value) ? Number(value) : (Date.parse(value) - Date.now()) / 1000
  return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds) : undefined
}

export function createAuthClient(options: AuthClientOptions = {}) {
  const baseUrl = (options.baseUrl ?? import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')
  const fetchRequest = options.fetch ?? globalThis.fetch.bind(globalThis)

  // O access token vive apenas em memória. O navegador administra o cookie HttpOnly.
  let accessToken: string | null = null
  let refreshInFlight: Promise<PublicUser | null> | null = null
  let mutationQueue: Promise<void> = Promise.resolve()

  // Login, refresh e logout podem trocar o cookie: execute-os na ordem solicitada.
  function serialize<T>(operation: () => Promise<T>): Promise<T> {
    const result = mutationQueue.then(operation)
    mutationQueue = result.then(() => undefined, () => undefined)
    return result
  }

  async function request(path: string, method: 'GET' | 'POST', body?: unknown, token?: string): Promise<Response> {
    const headers = new Headers()
    if (body !== undefined) headers.set('Content-Type', 'application/json')
    if (token) headers.set('Authorization', `Bearer ${token}`)
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15_000)

    let response: Response
    try {
      response = await fetchRequest(`${baseUrl}/auth${path}`, {
        method,
        headers,
        credentials: 'include',
        cache: 'no-store',
        signal: controller.signal,
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      })
    } catch {
      throw new ApiError('Não foi possível conectar ao servidor. Tente novamente.', 0)
    } finally {
      clearTimeout(timeout)
    }

    if (!response.ok) {
      let payload: unknown
      try { payload = await response.json() } catch { /* Erros HTTP podem não conter JSON. */ }
      const message = response.status < 500 && isRecord(payload)
        && typeof payload.message === 'string' && payload.message.length <= 250
        ? payload.message
        : 'Serviço temporariamente indisponível. Tente novamente em instantes.'
      throw new ApiError(message, response.status, readRetryAfter(response.headers.get('Retry-After')))
    }
    return response
  }

  async function readJson(response: Response): Promise<Record<string, unknown>> {
    let payload: unknown
    try { payload = await response.json() } catch { throw unexpectedResponse() }
    if (!isRecord(payload)) throw unexpectedResponse()
    return payload
  }

  async function receiveSession(response: Response): Promise<PublicUser> {
    const payload = await readJson(response)
    const user = readPublicUser(payload.user)
    if (typeof payload.accessToken !== 'string' || !payload.accessToken
      || payload.tokenType !== 'Bearer'
      || typeof payload.expiresIn !== 'number' || !Number.isSafeInteger(payload.expiresIn) || payload.expiresIn <= 0) {
      throw unexpectedResponse()
    }
    accessToken = payload.accessToken
    return user
  }

  function refreshSession(): Promise<PublicUser | null> {
    if (refreshInFlight) return refreshInFlight
    const operation = serialize(async () => {
      try {
        return await receiveSession(await request('/refresh', 'POST'))
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          accessToken = null
          return null
        }
        throw error
      }
    })
    const tracked = operation.finally(() => {
      if (refreshInFlight === tracked) refreshInFlight = null
    })
    refreshInFlight = tracked
    return tracked
  }

  async function readMe(token: string): Promise<PublicUser> {
    return readPublicUser((await readJson(await request('/me', 'GET', undefined, token))).user)
  }

  async function readCurrentTokenOnce(): Promise<PublicUser | null> {
    const token = accessToken
    if (!token) return null
    try {
      const user = await readMe(token)
      return token === accessToken ? user : null
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        if (accessToken === token) accessToken = null
        return null
      }
      throw error
    }
  }

  return {
    async register(input: RegisterInput): Promise<PublicUser> {
      return readPublicUser((await readJson(await request('/register', 'POST', input))).user)
    },

    login(input: LoginInput): Promise<PublicUser> {
      return serialize(async () => receiveSession(await request('/login', 'POST', input)))
    },

    async getCurrentUser(): Promise<PublicUser | null> {
      const token = accessToken
      if (!token) return refreshSession()
      try {
        const user = await readMe(token)
        return token === accessToken ? user : readCurrentTokenOnce()
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 401) throw error
        // Outra chamada pode já ter renovado a sessão enquanto esta leitura terminava.
        if (accessToken && accessToken !== token) return readCurrentTokenOnce()
        if (!await refreshSession()) return null
        return readCurrentTokenOnce()
      }
    },

    refreshSession,

    logout(): Promise<void> {
      return serialize(async () => {
        await request('/logout', 'POST')
        // Se o servidor falhar, preserve o estado para permitir nova tentativa de logout.
        accessToken = null
      })
    },
  }
}

export const authClient = createAuthClient()

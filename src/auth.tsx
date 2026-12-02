import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { authClient, type LoginInput, type PublicUser, type RegisterInput } from './lib/auth-client'

type AuthStatus = 'loading' | 'authenticated' | 'anonymous' | 'unavailable'
interface AuthValue {
  user: PublicUser | null
  status: AuthStatus
  login: (input: LoginInput) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  logout: () => Promise<void>
  reload: () => Promise<void>
}
const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')
  const operation = useRef(0)

  useEffect(() => {
    let active = true
    const generation = operation.current
    authClient.getCurrentUser().then((current) => {
      if (!active || generation !== operation.current) return
      setUser(current)
      setStatus(current ? 'authenticated' : 'anonymous')
    }).catch(() => {
      if (active && generation === operation.current) setStatus('unavailable')
    })
    return () => { active = false }
  }, [])

  async function reload() {
    const generation = ++operation.current
    setStatus('loading')
    try {
      const current = await authClient.getCurrentUser()
      if (generation !== operation.current) return
      setUser(current)
      setStatus(current ? 'authenticated' : 'anonymous')
    } catch {
      if (generation === operation.current) setStatus('unavailable')
    }
  }

  async function login(input: LoginInput) {
    const generation = ++operation.current
    try {
      const current = await authClient.login(input)
      if (generation !== operation.current) return
      setUser(current)
      setStatus('authenticated')
    } catch (error) {
      if (generation === operation.current) setStatus(user ? 'authenticated' : 'anonymous')
      throw error
    }
  }

  async function register(input: RegisterInput) { await authClient.register(input) }

  async function logout() {
    const generation = ++operation.current
    await authClient.logout()
    if (generation !== operation.current) return
    setUser(null)
    setStatus('anonymous')
  }

  return <AuthContext value={{ user, status, login, register, logout, reload }}>{children}</AuthContext>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('AuthProvider ausente')
  return context
}

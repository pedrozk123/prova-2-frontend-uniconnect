import {
  createContext,
  useEffect,
  useState,
} from 'react'

import type { ReactNode } from 'react'

import type {
  User,
  LoginCredentials,
  RegisterCredentials,
} from '../models/entities'

import { authService } from '../api/auth'

interface AuthContextType {
  user: User | null
  loading: boolean
  authenticated: boolean

  login: (credentials: LoginCredentials) => Promise<void>
  register: (credentials: RegisterCredentials) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    authService
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  async function login(credentials: LoginCredentials) {
    await authService.login(credentials)

    const currentUser = await authService.me()

    setUser(currentUser)
  }

  async function register(credentials: RegisterCredentials) {
    await authService.register(credentials)
  }

  async function logout() {
    await authService.logout()

    setUser(null)
  }

  async function refreshUser() {
    const currentUser = await authService.me()

    setUser(currentUser)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authenticated: user !== null,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
import api from './client'

import type {
  User,
  LoginCredentials,
  RegisterCredentials,
} from '../models/entities'

export const authService = {
  async login(credentials: LoginCredentials): Promise<User> {
    const response = await api.post<User>(
      '/login',
      credentials,
    )

    return response.data
  },

  async register(credentials: RegisterCredentials): Promise<User> {
    const response = await api.post<User>(
      '/users',
      credentials,
    )

    return response.data
  },

  async logout(): Promise<void> {
    await api.post('/logout')
  },

  async me(): Promise<User> {
    const response = await api.get<User>('/me')

    return response.data
  },
}
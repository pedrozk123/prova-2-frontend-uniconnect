import api from './client'

import type {
  User,
  LoginCredentials,
  RegisterCredentials,
} from '../models/entities'

export const authService = {
  async login(credentials: LoginCredentials): Promise<User> {
    const response = await api.post<User>(
      '/auth/login',
      credentials,
    )

    return response.data
  },

  async register(credentials: RegisterCredentials): Promise<User> {
    const response = await api.post<User>(
      '/auth/register',
      credentials,
    )

    return response.data
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout')
  },

  async me(): Promise<User> {
    const response = await api.get<User>('/users/me')

    return response.data
  },
}
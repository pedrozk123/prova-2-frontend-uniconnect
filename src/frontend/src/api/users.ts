import api from './client'

import type { User } from '../models/entities'
import type { PaginatedResponse } from '../models/api'

export const usersService = {
  async list(page = 1, limit = 10) {
    const { data } = await api.get<PaginatedResponse<User>>(
      '/users',
      {
        params: { page, limit },
      },
    )

    return data
  },

  async update(name: string) {
    const { data } = await api.put<User>('/me', {
      name,
    })

    return data
  },

  async uploadPhoto(file: File) {
    const formData = new FormData()

    formData.append('photo', file)

    const { data } = await api.post<User>(
      '/me/photo',
      formData,
    )

    return data
  },

  async remove(): Promise<void> {
    await api.delete('/me')
  },
}
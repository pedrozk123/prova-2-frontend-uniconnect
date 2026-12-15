import api from './client'

import type { Address } from '../models/entities'
import type { PaginatedResponse } from '../models/api'

export type AddressInput = Omit<Address, 'id' | 'userId'>

export const addressesService = {
  async list(
    page = 1,
    limit = 10,
  ): Promise<PaginatedResponse<Address>> {
    const response = await api.get<PaginatedResponse<Address>>(
      '/users/me/addresses',
      {
        params: { page, limit },
      },
    )

    return response.data
  },

  async create(data: AddressInput): Promise<Address> {
    const response = await api.post<Address>(
      '/users/me/addresses',
      data,
    )

    return response.data
  },

  async update(
    id: number,
    data: AddressInput,
  ): Promise<Address> {
    const response = await api.patch<Address>(
      `/users/me/addresses/${id}`,
      data,
    )

    return response.data
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/users/me/addresses/${id}`)
  },
}
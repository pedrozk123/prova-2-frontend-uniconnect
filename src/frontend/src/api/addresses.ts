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
      '/me/addresses',
      {
        params: { page, limit },
      },
    )

    return response.data
  },

  async create(data: AddressInput): Promise<Address> {
    const response = await api.post<Address>(
      '/me/addresses',
      data,
    )

    return response.data
  },

  async update(
    id: number,
    data: AddressInput,
  ): Promise<Address> {
    const response = await api.put<Address>(
      `/me/addresses/${id}`,
      data,
    )

    return response.data
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/me/addresses/${id}`)
  },
}
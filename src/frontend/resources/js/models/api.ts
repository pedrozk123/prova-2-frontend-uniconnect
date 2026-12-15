export type CacheStatus = 'HIT' | 'MISS'

export interface Pagination {
  page: number
  limit: number
  total: number
  next: number | null
}

export interface PaginatedResponse<T> extends Pagination {
  data: T[]
  cache?: CacheStatus
}

export interface ApiError {
  message: string
  code?: string
}

export interface HealthResponse {
  status: string
  application: string
  database: string
}
import { useEffect, useState } from 'react'

import type {
  Pagination,
  PaginatedResponse,
  CacheStatus,
} from '../models/api'

export function usePagination<T>(
  fetchData: (
    page: number,
    limit: number,
  ) => Promise<PaginatedResponse<T>>,
  limit = 10,
) {
  const [data, setData] = useState<T[]>([])
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  const [cache, setCache] =
    useState<CacheStatus | undefined>(undefined)

  const [pagination, setPagination] =
    useState<Pagination>({
      page: 1,
      limit,
      total: 0,
      next: null,
    })

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setError('')
      setCache(undefined)

      try {
        const result = await fetchData(page, limit)

        if (active) {
          setData(result.data)
          setCache(result.cache)

          setPagination({
            page: result.page,
            limit: result.limit,
            total: result.total,
            next: result.next,
          })
        }
      } catch {
        if (active) {
          setError(
            'Não foi possível carregar os dados.',
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void load()

    return () => {
      active = false
    }
  }, [fetchData, page, limit, version])

  function reload() {
    setVersion((previous) => previous + 1)
  }

  return {
    data,
    page,
    setPage,
    pagination,
    loading,
    error,
    reload,
    cache,
  }
}
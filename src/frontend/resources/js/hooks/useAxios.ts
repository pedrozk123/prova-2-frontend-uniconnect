import { useCallback, useEffect, useRef, useState } from 'react'
import { isAxiosError } from 'axios'
import type { AxiosRequestConfig } from 'axios'

import api from '../api/client'
import type { ApiError } from '../models/api'

export function useAxios<T>() {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const controllerRef = useRef<AbortController | null>(null)

  const execute = useCallback(
    async (config: AxiosRequestConfig): Promise<T | null> => {
      controllerRef.current?.abort()

      const controller = new AbortController()
      controllerRef.current = controller

      setLoading(true)
      setError('')
      setData(null)

      try {
        const response = await api.request<T>({
          ...config,
          signal: controller.signal,
        })

        if (controller.signal.aborted) return null

        setData(response.data)

        return response.data
      } catch (error) {
        if (controller.signal.aborted) return null

        if (isAxiosError<ApiError>(error)) {
          setError(
            error.response?.data.message ||
              'Não foi possível realizar a requisição.',
          )
        } else {
          setError('Erro inesperado.')
        }

        return null
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    },
    [],
  )

  const cancel = useCallback(() => {
    controllerRef.current?.abort()
    setLoading(false)
  }, [])

  useEffect(() => {
    return () => {
      controllerRef.current?.abort()
    }
  }, [])

  return {
    data,
    loading,
    error,
    execute,
    cancel,
  }
}
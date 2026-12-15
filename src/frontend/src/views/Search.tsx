import { useEffect, useState } from 'react'

import {
  Search as SearchIcon,
  Database,
  Zap,
  Clock,
  Users,
  X,
} from 'lucide-react'

import { isAxiosError } from 'axios'

import { searchService } from '../api/search'
import type { SearchResponse } from '../api/search'

import { useDebounce } from '../hooks/useDebounce'

import Avatar from '../components/Avatar'
import Pagination from '../components/Pagination'

import type { User } from '../models/entities'
import type { ApiError } from '../models/api'

export default function Search() {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [version, setVersion] = useState(0)

  const debouncedQuery = useDebounce(
    query.trim(),
    500,
  )

  const [result, setResult] =
    useState<SearchResponse<User> | null>(null)

  const [searchedQuery, setSearchedQuery] =
    useState('')

  const [duration, setDuration] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const waitingForDebounce =
    query.trim() !== debouncedQuery

  useEffect(() => {
    if (
      debouncedQuery.length < 2 ||
      waitingForDebounce
    ) {
      return
    }

    const controller = new AbortController()

    async function executeSearch() {
      setLoading(true)
      setError('')
      setResult(null)

      const start = performance.now()

      try {
        const response = await searchService.users(
          debouncedQuery,
          page,
          10,
          controller.signal,
        )

        if (controller.signal.aborted) return

        setDuration(
          Math.round(performance.now() - start),
        )

        setResult(response)
        setSearchedQuery(debouncedQuery)
      } catch (error) {
        if (controller.signal.aborted) return

        if (isAxiosError<ApiError>(error)) {
          setError(
            error.response?.data.message ||
              'Não foi possível realizar a busca.',
          )
        } else {
          setError('Erro inesperado.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void executeSearch()

    return () => {
      controller.abort()
    }
  }, [
    debouncedQuery,
    page,
    version,
    waitingForDebounce,
  ])

  function updateQuery(value: string) {
    setQuery(value)
    setPage(1)
    setResult(null)
    setSearchedQuery('')
    setDuration(0)
    setError('')
    setLoading(false)
  }

  function clearSearch() {
    updateQuery('')
  }

  const searching =
    query.trim().length >= 2 &&
    (loading || waitingForDebounce)

  return (
    <section className="page-card">
      <div className="page-heading">
        <div>
          <h1>Buscar usuários</h1>

          <p>
            Encontre membros da comunidade utilizando
            Elasticsearch e Redis.
          </p>
        </div>
      </div>

      <form
        className="search-form"
        onSubmit={(event) => {
          event.preventDefault()

          if (
            query.trim().length >= 2 &&
            !waitingForDebounce
          ) {
            setPage(1)
            setVersion((previous) => previous + 1)
          }
        }}
      >
        <div className="search-input-wrapper">
          <SearchIcon size={20} />

          <input
            aria-label="Nome do usuário"
            placeholder="Digite o nome de um usuário..."
            value={query}
            onChange={(event) =>
              updateQuery(event.target.value)
            }
            maxLength={120}
            autoComplete="off"
          />

          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={clearSearch}
              aria-label="Limpar busca"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="primary-button"
          disabled={
            searching ||
            query.trim().length < 2
          }
        >
          <SearchIcon size={18} />

          {searching ? 'Buscando...' : 'Buscar'}
        </button>
      </form>

      {error && !waitingForDebounce && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {searching && (
        <p role="status">
          {waitingForDebounce
            ? 'Aguardando digitação...'
            : 'Realizando busca...'}
        </p>
      )}

      {result && !searching && (
        <>
          <div className="search-metrics">
            <div className="search-metric">
              <Users size={22} />

              <div>
                <span>Resultados</span>
                <strong>{result.total}</strong>
              </div>
            </div>

            <div className="search-metric">
              {result.cache === 'HIT' ? (
                <Zap size={22} />
              ) : (
                <Database size={22} />
              )}

              <div>
                <span>Cache Redis</span>

                <strong
                  className={
                    result.cache === 'HIT'
                      ? 'cache-hit'
                      : 'cache-miss'
                  }
                >
                  {result.cache}
                </strong>
              </div>
            </div>

            <div className="search-metric">
              <Clock size={22} />

              <div>
                <span>Tempo de resposta</span>
                <strong>{duration} ms</strong>
              </div>
            </div>
          </div>

          <div
            className={
              result.cache === 'HIT'
                ? 'cache-information hit-information'
                : 'cache-information miss-information'
            }
          >
            {result.cache === 'HIT'
              ? 'CACHE HIT: resultado recuperado diretamente do Redis.'
              : 'CACHE MISS: busca realizada no Elasticsearch e armazenada no Redis.'}
          </div>

          <h2 className="section-title">
            Resultados para "{searchedQuery}"
          </h2>

          {result.data.length === 0 ? (
            <div className="empty-state">
              <SearchIcon size={40} />

              <h3>Nenhum usuário encontrado</h3>

              <p>Tente pesquisar outro nome.</p>
            </div>
          ) : (
            <div className="entity-grid">
              {result.data.map((user) => (
                <article
                  className="entity-card"
                  key={user.id}
                >
                  <Avatar
                    name={user.name}
                    photo={user.photo}
                    size={56}
                  />

                  <div>
                    <h3>{user.name}</h3>
                    <p>Membro da comunidade</p>
                  </div>
                </article>
              ))}
            </div>
          )}

          <Pagination
            pagination={result}
            onPageChange={setPage}
            loading={searching}
          />
        </>
      )}

      {!result && !searching && !error && (
        <div className="empty-state">
          <SearchIcon size={48} />

          <h3>Encontre outros usuários</h3>

          <p>
            Digite pelo menos dois caracteres.
            A busca será realizada automaticamente.
          </p>
        </div>
      )}
    </section>
  )
}
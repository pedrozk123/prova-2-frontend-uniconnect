import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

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

  const debouncedQuery = useDebounce(
    query.trim(),
    300,
  )

  const [page, setPage] = useState(1)
  const [version, setVersion] = useState(0)

  const [result, setResult] =
    useState<SearchResponse<User> | null>(null)

  const [searchedQuery, setSearchedQuery] = useState('')
  const [duration, setDuration] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const waitingForDebounce =
    query.trim() !== debouncedQuery

  useEffect(() => {
    let active = true

    if (
      waitingForDebounce ||
      debouncedQuery.length < 2
    ) {
      return
    }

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
        )

        if (!active) return

        setDuration(
          Math.round(performance.now() - start),
        )

        setResult(response)
        setSearchedQuery(debouncedQuery)
      } catch (error) {
        if (!active) return

        if (isAxiosError<ApiError>(error)) {
          setError(
            error.response?.data.message ||
              'Não foi possível realizar a busca.',
          )
        } else {
          setError('Erro inesperado.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void executeSearch()

    return () => {
      active = false
    }
  }, [
    debouncedQuery,
    waitingForDebounce,
    page,
    version,
  ])

  function handleQueryChange(value: string) {
    setQuery(value)
    setPage(1)
    setResult(null)
    setSearchedQuery('')
    setDuration(0)
    setError('')
    setLoading(false)
  }

  function handleSearch(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (query.trim().length < 2) {
      setError('Digite pelo menos dois caracteres.')
      return
    }

    if (waitingForDebounce) return

    setPage(1)
    setVersion((previous) => previous + 1)
  }

  function clearSearch() {
    handleQueryChange('')
  }

  const isSearching =
    loading ||
    (
      waitingForDebounce &&
      query.trim().length >= 2
    )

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
        onSubmit={handleSearch}
      >
        <div className="search-input-wrapper">
          <SearchIcon size={20} />

          <input
            aria-label="Nome do usuário"
            placeholder="Digite o nome de um usuário..."
            value={query}
            onChange={(event) =>
              handleQueryChange(event.target.value)
            }
            minLength={2}
            maxLength={120}
            required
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
            isSearching ||
            query.trim().length < 2
          }
        >
          <SearchIcon size={18} />

          {isSearching ? 'Buscando...' : 'Buscar'}
        </button>
      </form>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {isSearching && (
        <p>Buscando usuários...</p>
      )}

      {result && !isSearching && (
        <>
          <div className="search-metrics">
            <div className="search-metric">
              <Users size={22} />

              <div>
                <strong>{result.total}</strong>
                <span>Resultados</span>
              </div>
            </div>

            <div className="search-metric">
              {result.cache === 'HIT' ? (
                <Zap size={22} />
              ) : (
                <Database size={22} />
              )}

              <div>
                <strong>{result.cache}</strong>
                <span>Cache</span>
              </div>
            </div>

            <div className="search-metric">
              <Clock size={22} />

              <div>
                <strong>{duration} ms</strong>
                <span>Tempo de resposta</span>
              </div>
            </div>
          </div>

          <div
            className={`cache-information ${
              result.cache === 'HIT'
                ? 'cache-hit'
                : 'cache-miss'
            }`}
          >
            {result.cache === 'HIT' ? (
              <>
                <Zap size={18} />
                Resultado recuperado do cache Redis.
              </>
            ) : (
              <>
                <Database size={18} />
                Resultado consultado no Elasticsearch.
              </>
            )}
          </div>

          <h2>
            Resultados para "{searchedQuery}"
          </h2>

          {result.data.length === 0 ? (
            <div className="empty-state">
              <Users size={40} />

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
            loading={isSearching}
          />
        </>
      )}

      {!result && !isSearching && !error && (
        <div className="empty-state">
          <SearchIcon size={48} />

          <h3>Encontre outros usuários</h3>

          <p>
            Pesquise pelo nome de um membro
            da comunidade acadêmica.
          </p>
        </div>
      )}
    </section>
  )
}
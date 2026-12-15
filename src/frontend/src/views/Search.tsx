import { useState } from 'react'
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

import Avatar from '../components/Avatar'
import Pagination from '../components/Pagination'

import type { User } from '../models/entities'
import type { ApiError } from '../models/api'

export default function Search() {
  const [query, setQuery] = useState('')

  const [result, setResult] =
    useState<SearchResponse<User> | null>(null)

  const [searchedQuery, setSearchedQuery] = useState('')
  const [duration, setDuration] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function executeSearch(
    term: string,
    page = 1,
  ) {
    if (term.length < 2) {
      setError('Digite pelo menos dois caracteres.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    const start = performance.now()

    try {
      const response = await searchService.users(
        term,
        page,
        10,
      )

      setDuration(
        Math.round(performance.now() - start),
      )

      setResult(response)
      setSearchedQuery(term)
    } catch (error) {
      if (isAxiosError<ApiError>(error)) {
        setError(
          error.response?.data.message ||
            'Não foi possível realizar a busca.',
        )
      } else {
        setError('Erro inesperado.')
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleSearch(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    await executeSearch(query.trim(), 1)
  }

  function clearSearch() {
    setQuery('')
    setResult(null)
    setSearchedQuery('')
    setDuration(0)
    setError('')
  }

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
              setQuery(event.target.value)
            }
            minLength={2}
            maxLength={120}
            disabled={loading}
            required
          />

          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={clearSearch}
              disabled={loading}
              aria-label="Limpar busca"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="primary-button"
          disabled={loading}
        >
          <SearchIcon size={18} />

          {loading ? 'Buscando...' : 'Buscar'}
        </button>
      </form>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {loading && (
        <p role="status">Realizando busca...</p>
      )}

      {result && !loading && (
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
            onPageChange={(page) => {
              void executeSearch(searchedQuery, page)
            }}
            loading={loading}
          />
        </>
      )}

      {!result && !loading && !error && (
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
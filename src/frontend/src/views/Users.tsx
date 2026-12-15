import {
  Users as UsersIcon,
  RefreshCw,
} from 'lucide-react'

import { usersService } from '../api/users'
import { usePagination } from '../hooks/usePagination'

import Avatar from '../components/Avatar'
import Pagination from '../components/Pagination'
import CacheBadge from '../components/CacheBadge'

import type { User } from '../models/entities'

export default function Users() {
  const {
    data,
    pagination,
    setPage,
    loading,
    error,
    reload,
    cache,
  } = usePagination<User>(usersService.list, 10)

  return (
    <section className="page-card">
      <div className="page-heading">
        <div>
          <h1>Usuários</h1>
          <p>
            Conheça os membros da comunidade acadêmica.
          </p>
        </div>

        <button
          className="secondary-button"
          onClick={reload}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Atualizar
        </button>
      </div>

      {!loading && !error && (
        <CacheBadge cache={cache} />
      )}

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p>Carregando usuários...</p>
      ) : !error && data.length === 0 ? (
        <p>Nenhum usuário encontrado.</p>
      ) : (
        <div className="entity-grid">
          {data.map((user) => (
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

                <p>
                  <UsersIcon size={14} />
                  Membro da comunidade
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      <Pagination
        pagination={pagination}
        onPageChange={setPage}
        loading={loading}
      />
    </section>
  )
} 
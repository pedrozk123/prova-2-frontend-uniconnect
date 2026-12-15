import { ChevronLeft, ChevronRight } from 'lucide-react'

import type {
  Pagination as PaginationData,
} from '../models/api'

interface PaginationProps {
  pagination: PaginationData
  onPageChange: (page: number) => void
  loading?: boolean
}

export default function Pagination({
  pagination,
  onPageChange,
  loading = false,
}: PaginationProps) {
  const { page, limit, total, next } = pagination

  const totalPages = Math.max(
    1,
    Math.ceil(total / limit),
  )

  return (
    <div className="pagination">
      <span>{total} registro(s)</span>

      <div className="pagination-controls">
        <button
          disabled={page <= 1 || loading}
          onClick={() => onPageChange(page - 1)}
          aria-label="Página anterior"
        >
          <ChevronLeft size={18} />
        </button>

        <span>
          Página {page} de {totalPages}
        </span>

        <button
          disabled={next === null || loading}
          onClick={() => {
            if (next !== null) {
              onPageChange(next)
            }
          }}
          aria-label="Próxima página"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}
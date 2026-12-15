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
  const { page, totalPages, total } = pagination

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
          Página {page} de {Math.max(totalPages, 1)}
        </span>

        <button
          disabled={page >= totalPages || loading}
          onClick={() => onPageChange(page + 1)}
          aria-label="Próxima página"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}
import { Database, Zap } from 'lucide-react'

import type { CacheStatus } from '../models/api'

interface CacheBadgeProps {
  cache?: CacheStatus
}

export default function CacheBadge({
  cache,
}: CacheBadgeProps) {
  if (!cache) return null

  const hit = cache === 'HIT'

  return (
    <div
      className={`cache-badge ${
        hit
          ? 'cache-badge-hit'
          : 'cache-badge-miss'
      }`}
      role="status"
      title={
        hit
          ? 'Dados recuperados do Redis'
          : 'Dados consultados no PostgreSQL'
      }
    >
      {hit ? (
        <Zap size={16} />
      ) : (
        <Database size={16} />
      )}

      <strong>CACHE {cache}</strong>

      <span>
        {hit ? 'Redis' : 'PostgreSQL'}
      </span>
    </div>
  )
}
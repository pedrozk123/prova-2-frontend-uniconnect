import { useEffect, useState } from 'react'
import api from './api/client'
import type { HealthResponse } from './models/api'

function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get<HealthResponse>('/health')
      .then((response) => {
        setHealth(response.data)
      })
      .catch(() => {
        setError('Nao foi possivel conectar ao backend.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  return (
    <main style={{ padding: '40px' }}>
      <h1>UniConnect</h1>

      <p>Plataforma de comunidade academica</p>

      {loading && <p>Verificando conexao...</p>}

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {health && (
        <section>
          <h2>Status da aplicacao</h2>

          <p>Aplicacao: {health.application}</p>
          <p>API: {health.status}</p>
          <p>Banco de dados: {health.database}</p>

          <p style={{ color: 'green' }}>
            Frontend conectado ao backend com sucesso!
          </p>
        </section>
      )}
    </main>
  )
}

export default App
import { HealthResponse } from '../types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8002'

export async function fetchHealth(): Promise<{ data: HealthResponse; latencyMs: number }> {
  const startTime = performance.now()
  const response = await fetch(`${API_BASE_URL}/api/v1/health`, {
    headers: {
      'Accept': 'application/json',
    },
  })
  const latencyMs = Math.round(performance.now() - startTime)

  if (!response.ok) {
    throw new Error(`Service responded with HTTP ${response.status} (${response.statusText})`)
  }

  const data: HealthResponse = await response.json()
  return { data, latencyMs }
}

export { API_BASE_URL }

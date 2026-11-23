import { useState, useEffect, useCallback } from 'react'
import { HealthResponse } from '../types'
import { fetchHealth } from '../services/api'

export function useBackendHealth(pollIntervalMs = 15000) {
  const [data, setData] = useState<HealthResponse | null>(null)
  const [latencyMs, setLatencyMs] = useState<number | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [lastChecked, setLastChecked] = useState<Date>(new Date())

  const checkHealth = useCallback(async () => {
    setLoading(true)
    try {
      const result = await fetchHealth()
      setData(result.data)
      setLatencyMs(result.latencyMs)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Backend unreachable on port 8002')
      setData(null)
      setLatencyMs(null)
    } finally {
      setLoading(false)
      setLastChecked(new Date())
    }
  }, [])

  useEffect(() => {
    checkHealth()
    const timer = setInterval(checkHealth, pollIntervalMs)
    return () => clearInterval(timer)
  }, [checkHealth, pollIntervalMs])

  return {
    data,
    latencyMs,
    loading,
    error,
    lastChecked,
    refetch: checkHealth,
    isOnline: !error && !!data,
  }
}

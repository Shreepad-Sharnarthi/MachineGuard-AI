import { useEffect, useState } from 'react'
import { Activity, Server, CheckCircle2, XCircle, RefreshCw, Cpu, ShieldCheck } from 'lucide-react'

interface HealthResponse {
  status: string
  app_name?: string
  version?: string
  environment?: string
  timestamp?: string
}

const BACKEND_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8002'

export default function App() {
  const [healthData, setHealthData] = useState<HealthResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [lastChecked, setLastChecked] = useState<Date>(new Date())

  const checkBackendHealth = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${BACKEND_URL}/api/v1/health`)
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      const data: HealthResponse = await response.json()
      setHealthData(data)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown connection error'
      setError(message)
      setHealthData(null)
    } finally {
      setLoading(false)
      setLastChecked(new Date())
    }
  }

  useEffect(() => {
    checkBackendHealth()
  }, [])

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      {/* Top Navigation Bar */}
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                MachineGuard <span className="text-cyan-400">AI</span>
              </h1>
              <p className="text-xs text-slate-400">Intelligent Industrial Predictive Maintenance Platform</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
              Task 1: System Initialized
            </span>
            <span className="text-xs text-slate-400">
              Frontend Port: <code className="text-cyan-400 font-mono">5177</code>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-12 flex flex-col justify-center">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-8 shadow-2xl backdrop-blur-sm">
          <div className="flex items-start justify-between pb-6 border-b border-slate-800">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-2">
                <ShieldCheck className="w-4 h-4" /> Platform Infrastructure Status
              </div>
              <h2 className="text-2xl font-bold text-white">System Architecture & Verification</h2>
              <p className="text-sm text-slate-400 mt-1">
                Real-time connection verification between React frontend (Port 5177) and FastAPI backend (Port 8002).
              </p>
            </div>
            <button
              onClick={checkBackendHealth}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-sm font-medium rounded-lg border border-slate-700 transition"
              title="Recheck Health"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
              Refresh
            </button>
          </div>

          {/* Connection Status Card */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Frontend Card */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Client Interface</span>
                <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Active
                </span>
              </div>
              <div className="text-lg font-semibold text-white">React + Vite + TypeScript</div>
              <div className="mt-2 text-xs font-mono text-slate-400 space-y-1">
                <div>Host: <span className="text-slate-200">0.0.0.0</span></div>
                <div>Port: <span className="text-cyan-400 font-semibold">5177</span> (strictPort: true)</div>
                <div>Tailwind CSS: <span className="text-slate-200">v3.4 Configured</span></div>
              </div>
            </div>

            {/* Backend Card */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">API Gateway</span>
                {loading ? (
                  <span className="text-xs text-amber-400 flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 animate-spin" /> Checking...
                  </span>
                ) : error ? (
                  <span className="flex items-center gap-1 text-xs text-rose-400 font-medium">
                    <XCircle className="w-4 h-4" /> Offline
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs text-emerald-400 font-medium">
                    <CheckCircle2 className="w-4 h-4" /> Connected
                  </span>
                )}
              </div>
              <div className="text-lg font-semibold text-white">FastAPI Core Service</div>
              <div className="mt-2 text-xs font-mono text-slate-400 space-y-1">
                <div>Target URL: <span className="text-slate-200">{BACKEND_URL}</span></div>
                <div>Endpoint: <span className="text-cyan-400 font-semibold">/api/v1/health</span></div>
                <div>Status: <span className={error ? 'text-rose-400 font-semibold' : 'text-emerald-400 font-semibold'}>{healthData ? healthData.status : (error ? 'Disconnected' : 'Checking...')}</span></div>
              </div>
            </div>
          </div>

          {/* Response Payload Display */}
          <div className="mt-6 bg-slate-950 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-mono flex items-center gap-2">
                <Server className="w-3.5 h-3.5 text-cyan-400" />
                Raw Backend Response ({BACKEND_URL}/api/v1/health)
              </span>
              <span>Checked at: {lastChecked.toLocaleTimeString()}</span>
            </div>
            {loading ? (
              <div className="py-6 text-center text-sm text-slate-500 font-mono">
                Connecting to backend on port 8002...
              </div>
            ) : error ? (
              <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-300 text-sm font-mono">
                Connection Failed: {error}
                <div className="text-xs text-slate-400 mt-2">
                  Make sure FastAPI is running: <code className="text-cyan-400">uvicorn app.main:app --port 8002</code>
                </div>
              </div>
            ) : (
              <pre className="text-xs font-mono text-emerald-400 overflow-x-auto p-3 bg-slate-900/50 rounded-lg">
                {JSON.stringify(healthData, null, 2)}
              </pre>
            )}
          </div>

          {/* Information Notice */}
          <div className="mt-6 p-4 rounded-xl bg-cyan-950/30 border border-cyan-800/40 text-xs text-cyan-300/90 leading-relaxed flex items-start gap-3">
            <Activity className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-cyan-200">Task 1: Project Initialization Complete</p>
              <p className="mt-1 text-slate-400">
                Next steps will integrate PostgreSQL database models, machine management, and sensor ingestion as per our step-by-step roadmap.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/60 py-4 px-6 text-center text-xs text-slate-500">
        MachineGuard AI Platform &copy; 2026 &bull; Frontend: http://localhost:5177 &bull; Backend: http://localhost:8002 &bull; API Docs: http://localhost:8002/docs
      </footer>
    </div>
  )
}

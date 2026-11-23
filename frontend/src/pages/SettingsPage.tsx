import React, { useState } from 'react'
import { Server, Terminal, Copy, Check, ExternalLink, ShieldCheck } from 'lucide-react'
import { useBackendHealth } from '../hooks/useBackendHealth'
import { API_BASE_URL } from '../services/api'

export const SettingsPage: React.FC = () => {
  const { data, latencyMs, loading, error, isOnline, refetch } = useBackendHealth()
  const [copied, setCopied] = useState(false)

  const handleCopyJson = () => {
    if (data) {
      navigator.clipboard.writeText(JSON.stringify(data, null, 2))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="font-heading font-bold text-2xl text-slate-900 tracking-tight">
          System Settings & Diagnostics
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-sans">
          FastAPI backend connectivity, network port allocations, and runtime health
        </p>
      </div>

      {/* Network Configuration and Live Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200/90 rounded-xl p-6 shadow-subtle space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Server className="w-4 h-4 text-blue-600" />
            <h2 className="font-heading font-bold text-sm text-slate-900">
              Network Port Allocations
            </h2>
          </div>
          <div className="space-y-3 font-mono text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Frontend Client:</span>
              <span className="text-blue-600 font-semibold">http://localhost:5177</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">FastAPI Gateway:</span>
              <span className="text-blue-600 font-semibold">http://localhost:8002</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Swagger API Docs:</span>
              <a
                href={`${API_BASE_URL}/docs`}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 hover:underline flex items-center gap-1 font-semibold"
              >
                /docs <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">CORS Whitelist:</span>
              <span className="text-slate-700">http://localhost:5177</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-xl p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              <h2 className="font-heading font-bold text-sm text-slate-900">
                Service Diagnostics
              </h2>
            </div>
            <button
              onClick={() => refetch()}
              disabled={loading}
              className="text-xs font-mono text-blue-600 hover:underline disabled:opacity-50"
            >
              Re-check Health
            </button>
          </div>
          <div className="space-y-3 font-mono text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Operational Link:</span>
              <span className={isOnline ? 'text-teal-600 font-semibold' : 'text-rose-600 font-semibold'}>
                {isOnline ? 'ONLINE (HTTP 200 OK)' : 'OFFLINE'}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Latency:</span>
              <span className="text-slate-900 font-semibold">{latencyMs !== null ? `${latencyMs} ms` : '—'}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Environment:</span>
              <span className="text-slate-700">{data?.environment || 'development'}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">Service Version:</span>
              <span className="text-slate-700">{data?.version || '1.0.0'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Raw Health API Payload Box */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-6 shadow-subtle space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="font-heading font-bold text-sm text-slate-900 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-slate-600" /> Live Response Payload
            </h2>
            <p className="text-xs text-slate-500 font-mono mt-0.5">
              GET {API_BASE_URL}/api/v1/health
            </p>
          </div>
          <button
            onClick={handleCopyJson}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-100 text-xs font-mono text-slate-700 hover:bg-slate-200 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy JSON'}
          </button>
        </div>

        <pre className="p-4 rounded-lg bg-slate-900 text-teal-400 font-mono text-xs overflow-x-auto leading-relaxed shadow-inner">
          {error ? (
            <span className="text-rose-400">Connection Error: {error}</span>
          ) : data ? (
            JSON.stringify(data, null, 2)
          ) : (
            'Checking backend...'
          )}
        </pre>
      </div>
    </div>
  )
}

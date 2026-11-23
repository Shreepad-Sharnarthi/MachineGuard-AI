import React, { useState } from 'react'
import { Server, Terminal, Copy, Check, ExternalLink } from 'lucide-react'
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
        <h1 className="font-heading font-bold text-2xl text-[#F3F4F6] tracking-tight">
          System Settings & Diagnostics
        </h1>
        <p className="text-xs text-[#9CA3AF] mt-1 font-sans">
          Application configuration, network topology, and live FastAPI health status
        </p>
      </div>

      {/* Configuration & Endpoints */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#111419] hairline-box rounded-xl p-6 space-y-4">
          <h2 className="font-heading font-semibold text-sm text-[#F3F4F6] flex items-center gap-2">
            <Server className="w-4 h-4 text-[#0EA5E9]" /> Network Allocations
          </h2>
          <div className="space-y-3 font-mono text-xs">
            <div className="flex justify-between py-2 hairline-b">
              <span className="text-[#6B7280]">Frontend Client:</span>
              <span className="text-[#F3F4F6]">http://localhost:5177</span>
            </div>
            <div className="flex justify-between py-2 hairline-b">
              <span className="text-[#6B7280]">FastAPI Gateway:</span>
              <span className="text-[#F3F4F6]">http://localhost:8002</span>
            </div>
            <div className="flex justify-between py-2 hairline-b">
              <span className="text-[#6B7280]">Interactive Docs:</span>
              <a
                href={`${API_BASE_URL}/docs`}
                target="_blank"
                rel="noreferrer"
                className="text-[#0EA5E9] hover:underline flex items-center gap-1"
              >
                /docs <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#6B7280]">CORS Origin:</span>
              <span className="text-[#9CA3AF]">http://localhost:5177</span>
            </div>
          </div>
        </div>

        <div className="bg-[#111419] hairline-box rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-semibold text-sm text-[#F3F4F6] flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" /> Service Telemetry
            </h2>
            <button
              onClick={() => refetch()}
              disabled={loading}
              className="text-xs font-mono text-[#0EA5E9] hover:underline disabled:opacity-50"
            >
              Recheck
            </button>
          </div>
          <div className="space-y-3 font-mono text-xs">
            <div className="flex justify-between py-2 hairline-b">
              <span className="text-[#6B7280]">Status:</span>
              <span className={isOnline ? 'text-emerald-400' : 'text-rose-400'}>
                {isOnline ? 'ONLINE (200 OK)' : 'OFFLINE'}
              </span>
            </div>
            <div className="flex justify-between py-2 hairline-b">
              <span className="text-[#6B7280]">Latency:</span>
              <span className="text-[#F3F4F6]">{latencyMs !== null ? `${latencyMs} ms` : '—'}</span>
            </div>
            <div className="flex justify-between py-2 hairline-b">
              <span className="text-[#6B7280]">Environment:</span>
              <span className="text-[#9CA3AF]">{data?.environment || 'development'}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#6B7280]">Version:</span>
              <span className="text-[#9CA3AF]">{data?.version || '1.0.0'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Raw Health API Payload */}
      <div className="bg-[#111419] hairline-box rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading font-semibold text-sm text-[#F3F4F6]">
              Health Response Payload
            </h2>
            <p className="text-xs text-[#6B7280] font-mono mt-0.5">
              GET {API_BASE_URL}/api/v1/health
            </p>
          </div>
          <button
            onClick={handleCopyJson}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-[#171B22] hairline-box text-xs font-mono text-[#9CA3AF] hover:text-[#F3F4F6] transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <pre className="p-4 rounded-lg bg-[#090A0C] hairline-box font-mono text-xs text-[#9CA3AF] overflow-x-auto leading-relaxed">
          {error ? (
            <span className="text-rose-400">Error connecting to backend: {error}</span>
          ) : data ? (
            JSON.stringify(data, null, 2)
          ) : (
            'Checking backend health...'
          )}
        </pre>
      </div>
    </div>
  )
}

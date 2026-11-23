import React, { useState } from 'react'
import { X, Server, RefreshCw, Copy, Check, Terminal, ExternalLink } from 'lucide-react'
import { HealthResponse } from '../../types'
import { API_BASE_URL } from '../../services/api'

interface DiagnosticsModalProps {
  isOpen: boolean
  onClose: () => void
  healthData: HealthResponse | null
  latencyMs: number | null
  loading: boolean
  error: string | null
  lastChecked: Date
  onRefresh: () => void
}

export const DiagnosticsModal: React.FC<DiagnosticsModalProps> = ({
  isOpen,
  onClose,
  healthData,
  latencyMs,
  loading,
  error,
  lastChecked,
  onRefresh,
}) => {
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const handleCopy = () => {
    const jsonStr = JSON.stringify(healthData || { error }, null, 2)
    navigator.clipboard.writeText(jsonStr)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        className="w-full max-w-2xl bg-[#0F1216] border border-[#21262D] rounded-xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#21262D] flex items-center justify-between bg-[#161B22]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-[#090A0D] border border-[#21262D] flex items-center justify-center text-[#00E5FF]">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-sm text-[#F0F6FC]">
                System Architecture Diagnostics
              </h3>
              <p className="text-[11px] font-mono text-[#8B949E]">
                Target: {API_BASE_URL}/api/v1/health
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onRefresh}
              disabled={loading}
              title="Re-query Health Check"
              className="p-1.5 rounded text-[#8B949E] hover:text-[#C9D1D9] hover:bg-[#21262D] transition disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#00E5FF]' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded text-[#8B949E] hover:text-[#C9D1D9] hover:bg-[#21262D] transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Key telemetry pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-[#161B22] border border-[#21262D] rounded p-2.5">
              <span className="text-[10px] font-mono text-[#8B949E] uppercase block mb-1">Status</span>
              <span className={`text-xs font-mono font-semibold flex items-center gap-1.5 ${error ? 'text-rose-400' : 'text-emerald-400'}`}>
                <span className={`w-2 h-2 rounded-full ${error ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                {error ? 'OFFLINE' : 'ONLINE (200 OK)'}
              </span>
            </div>

            <div className="bg-[#161B22] border border-[#21262D] rounded p-2.5">
              <span className="text-[10px] font-mono text-[#8B949E] uppercase block mb-1">Latency</span>
              <span className="text-xs font-mono font-semibold text-[#00E5FF]">
                {latencyMs !== null ? `${latencyMs} ms` : '—'}
              </span>
            </div>

            <div className="bg-[#161B22] border border-[#21262D] rounded p-2.5">
              <span className="text-[10px] font-mono text-[#8B949E] uppercase block mb-1">Backend Port</span>
              <span className="text-xs font-mono font-semibold text-[#F0F6FC]">
                8002
              </span>
            </div>

            <div className="bg-[#161B22] border border-[#21262D] rounded p-2.5">
              <span className="text-[10px] font-mono text-[#8B949E] uppercase block mb-1">Frontend Port</span>
              <span className="text-xs font-mono font-semibold text-[#F0F6FC]">
                5177
              </span>
            </div>
          </div>

          {/* Service Links */}
          <div className="flex items-center gap-3 text-xs font-mono text-[#8B949E] bg-[#161B22]/50 p-2.5 rounded border border-[#21262D]">
            <span>FastAPI Interactive Docs:</span>
            <a
              href={`${API_BASE_URL}/docs`}
              target="_blank"
              rel="noreferrer"
              className="text-[#00E5FF] hover:underline flex items-center gap-1"
            >
              http://localhost:8002/docs <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Raw JSON viewer */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-[#8B949E]">
              <span className="flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-[#00E5FF]" />
                Live Response Body
              </span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-[11px] text-[#8B949E] hover:text-[#00E5FF] transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy JSON'}
              </button>
            </div>

            <div className="relative">
              <pre className="p-3.5 rounded-lg bg-[#090A0D] border border-[#21262D] font-mono text-xs text-[#00E5FF] overflow-x-auto leading-relaxed">
                {error ? (
                  <span className="text-rose-400">Error: {error}</span>
                ) : healthData ? (
                  JSON.stringify(healthData, null, 2)
                ) : (
                  <span className="text-[#8B949E]">Awaiting response...</span>
                )}
              </pre>
            </div>
          </div>

          <div className="text-[11px] font-mono text-[#8B949E] flex items-center justify-between pt-2 border-t border-[#21262D]">
            <span>Last polling timestamp: {lastChecked.toLocaleTimeString()}</span>
            <span className="text-[#30363D]">&bull;</span>
            <span>CORS: Allowed (origin: http://localhost:5177)</span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#21262D] bg-[#161B22] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded text-xs font-mono font-medium bg-[#21262D] hover:bg-[#30363D] text-[#F0F6FC] transition"
          >
            Close Diagnostics
          </button>
        </div>
      </div>
    </div>
  )
}

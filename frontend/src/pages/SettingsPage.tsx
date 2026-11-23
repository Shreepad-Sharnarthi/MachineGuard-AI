import React from 'react'
import { Settings as SettingsIcon, Terminal, Server, Shield, ExternalLink } from 'lucide-react'
import { useBackendHealth } from '../hooks/useBackendHealth'
import { API_BASE_URL } from '../services/api'

interface SettingsPageProps {
  onOpenDiagnostics: () => void
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onOpenDiagnostics }) => {
  const { data, latencyMs, isOnline } = useBackendHealth()

  return (
    <div className="space-y-6">
      <div className="bg-[#0F1216] border border-[#21262D] rounded-xl p-6">
        <div className="flex items-center gap-3 pb-6 border-b border-[#21262D]">
          <div className="w-10 h-10 rounded-lg bg-[#161B22] border border-[#21262D] flex items-center justify-center text-[#00E5FF]">
            <SettingsIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-base text-[#F0F6FC]">
              Platform System Settings & Infrastructure Map
            </h3>
            <p className="text-xs text-[#8B949E] mt-0.5">
              Runtime environment configuration, network bindings, and diagnostics controls.
            </p>
          </div>
        </div>

        {/* Configuration Matrix */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#161B22] border border-[#21262D] rounded-lg p-4">
            <h4 className="font-heading font-semibold text-xs text-[#F0F6FC] mb-3 flex items-center gap-2">
              <Server className="w-4 h-4 text-[#00E5FF]" /> Network Port Allocations
            </h4>
            <div className="space-y-2 font-mono text-xs">
              <div className="flex justify-between py-1 border-b border-[#21262D]">
                <span className="text-[#8B949E]">React + Vite Frontend:</span>
                <span className="text-[#00E5FF]">http://localhost:5177</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#21262D]">
                <span className="text-[#8B949E]">FastAPI Backend Core:</span>
                <span className="text-[#00E5FF]">http://localhost:8002</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#21262D]">
                <span className="text-[#8B949E]">Swagger API Specification:</span>
                <a
                  href={`${API_BASE_URL}/docs`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#00E5FF] hover:underline flex items-center gap-1"
                >
                  /docs <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#8B949E]">CORS Allow Origin:</span>
                <span className="text-[#C9D1D9]">http://localhost:5177</span>
              </div>
            </div>
          </div>

          <div className="bg-[#161B22] border border-[#21262D] rounded-lg p-4">
            <h4 className="font-heading font-semibold text-xs text-[#F0F6FC] mb-3 flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" /> Operational Status
            </h4>
            <div className="space-y-2 font-mono text-xs">
              <div className="flex justify-between py-1 border-b border-[#21262D]">
                <span className="text-[#8B949E]">Backend Service:</span>
                <span className={isOnline ? 'text-emerald-400' : 'text-rose-400'}>
                  {isOnline ? 'CONNECTED (200 OK)' : 'OFFLINE'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#21262D]">
                <span className="text-[#8B949E]">Round-Trip Latency:</span>
                <span className="text-[#C9D1D9]">{latencyMs !== null ? `${latencyMs} ms` : '—'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#21262D]">
                <span className="text-[#8B949E]">Environment:</span>
                <span className="text-[#C9D1D9]">{data?.environment || 'development'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#8B949E]">API Version:</span>
                <span className="text-[#C9D1D9]">{data?.version || '1.0.0'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Diagnostics Trigger Box */}
        <div className="mt-6 p-4 rounded-lg bg-[#090A0D] border border-[#21262D] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-heading font-semibold text-xs text-[#F0F6FC] flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#00E5FF]" /> Technical Telemetry Diagnostics Panel
            </div>
            <p className="text-xs text-[#8B949E] mt-0.5">
              Inspect the raw live HTTP response payload from the FastAPI health endpoint.
            </p>
          </div>

          <button
            onClick={onOpenDiagnostics}
            className="px-4 py-2 rounded-lg bg-[#161B22] hover:bg-[#1C2128] text-xs font-mono font-medium text-[#00E5FF] border border-[#21262D] hover:border-[#00E5FF]/40 transition flex items-center gap-2"
          >
            <Terminal className="w-3.5 h-3.5" />
            Launch Diagnostics Inspector
          </button>
        </div>
      </div>
    </div>
  )
}

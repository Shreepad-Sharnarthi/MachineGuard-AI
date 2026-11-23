import React, { useState, useEffect } from 'react'
import {
  Bell,
  Terminal,
  RefreshCw,
  CheckCircle2,
  XCircle,
  User,
} from 'lucide-react'
import { StatusPill } from '../common/StatusPill'

interface HeaderProps {
  title: string
  subtitle: string
  isOnline: boolean
  latencyMs: number | null
  loading: boolean
  onRefresh: () => void
  onOpenDiagnostics: () => void
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  isOnline,
  latencyMs,
  loading,
  onRefresh,
  onOpenDiagnostics,
}) => {
  const [currentTime, setCurrentTime] = useState<string>('')

  useEffect(() => {
    const updateClock = () => {
      const now = new Date()
      // ISO-styled UTC clock for high-precision industrial observability
      const utcString = now.toUTCString().slice(17, 25) + ' UTC'
      setCurrentTime(utcString)
    }
    updateClock()
    const timer = setInterval(updateClock, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <header className="h-16 px-6 bg-[#090A0D] border-b border-[#21262D] flex items-center justify-between shrink-0 select-none">
      {/* Title & Context */}
      <div>
        <h2 className="font-heading font-bold text-lg text-[#F0F6FC] leading-none tracking-tight">
          {title}
        </h2>
        <p className="text-xs font-sans text-[#8B949E] mt-1">
          {subtitle}
        </p>
      </div>

      {/* Right Controls & Telemetry Stats */}
      <div className="flex items-center gap-4">
        {/* Live Precision Clock */}
        <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded bg-[#0F1216] border border-[#21262D] text-xs font-mono text-[#8B949E]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-pulse" />
          <span>{currentTime || 'SYNCING...'}</span>
        </div>

        {/* Live API Health Status */}
        <div 
          onClick={onOpenDiagnostics}
          className="cursor-pointer group flex items-center gap-2 px-3 py-1 rounded-lg bg-[#0F1216] border border-[#21262D] hover:border-[#30363D] transition"
          title="Click to view full architecture diagnostics"
        >
          <div className="flex items-center gap-1.5">
            {loading ? (
              <RefreshCw className="w-3.5 h-3.5 text-[#00E5FF] animate-spin" />
            ) : isOnline ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <XCircle className="w-3.5 h-3.5 text-rose-400" />
            )}
            <span className="text-xs font-mono font-medium text-[#C9D1D9]">
              API :8002
            </span>
          </div>

          <StatusPill
            label={isOnline ? (latencyMs ? `${latencyMs}ms` : 'ONLINE') : 'OFFLINE'}
            tone={isOnline ? 'active' : 'offline'}
            showDot={false}
            size="sm"
          />
        </div>

        {/* Quick Refresh Button */}
        <button
          onClick={onRefresh}
          disabled={loading}
          title="Refresh Backend Telemetry Health"
          className="p-2 rounded-lg bg-[#0F1216] border border-[#21262D] text-[#8B949E] hover:text-[#00E5FF] hover:border-[#30363D] transition disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#00E5FF]' : ''}`} />
        </button>

        {/* Diagnostics Button */}
        <button
          onClick={onOpenDiagnostics}
          title="Open System Diagnostics"
          className="p-2 rounded-lg bg-[#0F1216] border border-[#21262D] text-[#8B949E] hover:text-[#00E5FF] hover:border-[#30363D] transition"
        >
          <Terminal className="w-4 h-4" />
        </button>

        {/* Notifications Icon (Operational alerts placeholder) */}
        <div className="relative">
          <button
            className="p-2 rounded-lg bg-[#0F1216] border border-[#21262D] text-[#8B949E] hover:text-[#C9D1D9] hover:border-[#30363D] transition"
            title="Operational System Alerts"
          >
            <Bell className="w-4 h-4" />
          </button>
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#00E5FF] rounded-full" />
        </div>

        {/* User / Operator Identity Avatar Placeholder */}
        <div className="flex items-center gap-2 pl-2 border-l border-[#21262D]">
          <div className="w-8 h-8 rounded-full bg-[#161B22] border border-[#21262D] flex items-center justify-center text-[#8B949E]">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden lg:flex flex-col text-left">
            <span className="text-xs font-medium text-[#F0F6FC] leading-none">
              Operator Mode
            </span>
            <span className="text-[10px] font-mono text-[#8B949E] mt-0.5">
              Local Dev &bull; Read-Only
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}

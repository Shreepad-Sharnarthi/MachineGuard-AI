import React, { useState, useEffect } from 'react'

interface HeaderProps {
  title: string
  subtitle: string
  isOnline: boolean
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  isOnline,
}) => {
  const [currentTime, setCurrentTime] = useState<string>('')

  useEffect(() => {
    const updateClock = () => {
      const now = new Date()
      const utcString = now.toUTCString().slice(17, 25) + ' UTC'
      setCurrentTime(utcString)
    }
    updateClock()
    const timer = setInterval(updateClock, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <header className="h-16 px-8 bg-white border-b border-slate-200 flex items-center justify-between shrink-0 select-none shadow-subtle">
      {/* Editorial Title & Subtitle */}
      <div>
        <h1 className="font-heading font-bold text-lg text-slate-900 tracking-tight leading-none">
          {title}
        </h1>
        <p className="text-xs text-slate-500 font-sans mt-1">
          {subtitle}
        </p>
      </div>

      {/* Right Controls: Operational Status Badge & Live UTC Clock */}
      <div className="flex items-center gap-4">
        {/* UTC Clock */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-50 border border-slate-200 text-xs font-mono text-slate-600">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
          <span>{currentTime || 'SYNCING...'}</span>
        </div>

        {/* Compact Operational Status Badge */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-slate-50 border border-slate-200 text-xs font-mono">
          <span
            className={`w-2 h-2 rounded-full ${
              isOnline ? 'bg-teal-500' : 'bg-rose-500'
            }`}
          />
          <span className="font-medium text-slate-700">
            {isOnline ? 'System Nominal' : 'Connection Offline'}
          </span>
        </div>
      </div>
    </header>
  )
}

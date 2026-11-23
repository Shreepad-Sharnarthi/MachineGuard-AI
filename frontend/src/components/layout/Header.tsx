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
    <header className="h-16 px-8 bg-[#090A0C] hairline-b flex items-center justify-between shrink-0 select-none">
      {/* Editorial Title & Subtitle */}
      <div>
        <h1 className="font-heading font-semibold text-base text-[#F3F4F6] tracking-tight">
          {title}
        </h1>
        <p className="text-xs text-[#6B7280] font-sans">
          {subtitle}
        </p>
      </div>

      {/* Right Controls: Compact System Status & UTC Clock */}
      <div className="flex items-center gap-5">
        <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-[#6B7280]">
          <span className="w-1 h-1 rounded-full bg-[#6B7280]" />
          <span>{currentTime}</span>
        </div>

        {/* Compact System Connection Indicator */}
        <div className="flex items-center gap-2 text-xs font-mono px-2.5 py-1 rounded bg-[#111419] hairline-box">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isOnline ? 'bg-emerald-400' : 'bg-rose-400'
            }`}
          />
          <span className="text-[#9CA3AF]">
            {isOnline ? 'System Online' : 'System Offline'}
          </span>
        </div>
      </div>
    </header>
  )
}

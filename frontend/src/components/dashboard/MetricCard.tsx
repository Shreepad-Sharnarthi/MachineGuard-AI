import React from 'react'
import { LucideIcon } from 'lucide-react'
import { StatusPill, StatusTone } from '../common/StatusPill'

interface MetricCardProps {
  title: string
  value: string | number
  unit?: string
  statusLabel?: string
  statusTone?: StatusTone
  caption: string
  icon: LucideIcon
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  statusLabel,
  statusTone = 'neutral',
  caption,
  icon: Icon,
}) => {
  return (
    <div className="bg-[#0F1216] border border-[#21262D] rounded-xl p-5 flex flex-col justify-between hover:border-[#30363D] transition group">
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#8B949E]">
            {title}
          </span>
          <div className="w-7 h-7 rounded-lg bg-[#161B22] border border-[#21262D] flex items-center justify-center text-[#8B949E] group-hover:text-[#00E5FF] group-hover:border-[#00E5FF]/30 transition">
            <Icon className="w-3.5 h-3.5" />
          </div>
        </div>

        <div className="flex items-baseline gap-2 mb-2">
          <span className="font-heading font-bold text-2xl text-[#F0F6FC] tracking-tight">
            {value}
          </span>
          {unit && (
            <span className="font-mono text-xs text-[#8B949E]">{unit}</span>
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-[#21262D] flex items-center justify-between text-xs">
        <span className="text-[11px] font-sans text-[#8B949E] truncate">
          {caption}
        </span>
        {statusLabel && (
          <StatusPill label={statusLabel} tone={statusTone} size="sm" />
        )}
      </div>
    </div>
  )
}

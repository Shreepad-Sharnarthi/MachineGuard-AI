import React from 'react'
import { LucideIcon, Layers } from 'lucide-react'

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description: string
  technicalNote?: string
  actionLabel?: string
  onAction?: () => void
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = Layers,
  title,
  description,
  technicalNote,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="relative overflow-hidden rounded-lg border border-[#21262D] bg-[#0F1216] p-8 text-center flex flex-col items-center justify-center min-h-[220px]">
      {/* Background decorative technical grid */}
      <div className="absolute inset-0 bg-technical-grid bg-grid-sm opacity-20 pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center max-w-md">
        <div className="w-10 h-10 rounded-lg bg-[#161B22] border border-[#21262D] flex items-center justify-center text-[#8B949E] mb-3">
          <Icon className="w-5 h-5 text-[#8B949E]" />
        </div>

        <h4 className="font-heading font-semibold text-sm text-[#F0F6FC] mb-1">
          {title}
        </h4>
        <p className="text-xs text-[#8B949E] leading-relaxed mb-3">
          {description}
        </p>

        {technicalNote && (
          <div className="font-mono text-[10px] text-[#8B949E] bg-[#161B22] px-2.5 py-1 rounded border border-[#21262D]">
            System Status: <span className="text-[#00E5FF]">{technicalNote}</span>
          </div>
        )}

        {actionLabel && onAction && (
          <button
            onClick={onAction}
            className="mt-4 px-3 py-1.5 text-xs font-mono font-medium bg-[#161B22] hover:bg-[#1C2128] text-[#C9D1D9] border border-[#21262D] rounded transition flex items-center gap-1.5"
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  )
}

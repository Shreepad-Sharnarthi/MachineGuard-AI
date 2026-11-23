import React from 'react'

export type StatusTone = 'active' | 'offline' | 'maintenance' | 'warning' | 'neutral' | 'cyan'

interface StatusPillProps {
  label: string
  tone?: StatusTone
  showDot?: boolean
  size?: 'sm' | 'md'
}

export const StatusPill: React.FC<StatusPillProps> = ({
  label,
  tone = 'neutral',
  showDot = true,
  size = 'md',
}) => {
  const getToneStyles = (): { bg: string; text: string; border: string; dot: string } => {
    switch (tone) {
      case 'active':
        return {
          bg: 'bg-emerald-500/10',
          text: 'text-emerald-400',
          border: 'border-emerald-500/30',
          dot: 'bg-emerald-400',
        }
      case 'offline':
        return {
          bg: 'bg-rose-500/10',
          text: 'text-rose-400',
          border: 'border-rose-500/30',
          dot: 'bg-rose-400',
        }
      case 'maintenance':
      case 'warning':
        return {
          bg: 'bg-amber-500/10',
          text: 'text-amber-400',
          border: 'border-amber-500/30',
          dot: 'bg-amber-400',
        }
      case 'cyan':
        return {
          bg: 'bg-[#00E5FF]/10',
          text: 'text-[#00E5FF]',
          border: 'border-[#00E5FF]/30',
          dot: 'bg-[#00E5FF]',
        }
      case 'neutral':
      default:
        return {
          bg: 'bg-[#161B22]',
          text: 'text-[#8B949E]',
          border: 'border-[#21262D]',
          dot: 'bg-[#8B949E]',
        }
    }
  }

  const styles = getToneStyles()
  const sizeClasses = size === 'sm' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded font-mono font-medium border ${styles.bg} ${styles.text} ${styles.border} ${sizeClasses} select-none`}
    >
      {showDot && (
        <span className={`w-1.5 h-1.5 rounded-full ${styles.dot} ${tone === 'active' || tone === 'cyan' ? 'animate-pulse' : ''}`} />
      )}
      {label}
    </span>
  )
}

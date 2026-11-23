import React from 'react'

interface LogoProps {
  className?: string
  size?: number
  collapsed?: boolean
}

/**
 * MachineGuard AI — Precision Industrial Brand Emblem
 * Monolithic geometric mark representing mechanical caliper alignment, 
 * structural rigidity, and sensory convergence.
 */
export const MachineGuardLogo: React.FC<LogoProps> = ({
  className = '',
  size = 24,
  collapsed = false,
}) => {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Precision Engineered Vector Mark */}
      <div 
        className="shrink-0 flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Left Machined Facet */}
          <path
            d="M3 6L14 2V12L8.5 14L3 12V6Z"
            fill="#F3F4F6"
          />
          {/* Right Machined Facet */}
          <path
            d="M25 6L14 2V12L19.5 14L25 12V6Z"
            fill="#9CA3AF"
          />
          {/* Lower Structural Base Facets */}
          <path
            d="M3 14L8.5 16V22L3 26V14Z"
            fill="#9CA3AF"
          />
          <path
            d="M25 14L19.5 16V22L25 26V14Z"
            fill="#6B7280"
          />
          {/* Central Calibrated Sensor Apex */}
          <polygon
            points="14,15 17,21 11,21"
            fill="#0EA5E9"
          />
        </svg>
      </div>

      {!collapsed && (
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1.5 leading-none">
            <span className="font-heading font-bold text-[15px] tracking-tight text-[#F3F4F6]">
              MachineGuard
            </span>
            <span className="text-[10px] font-mono font-medium text-[#0EA5E9]">
              AI
            </span>
          </div>
          <span className="text-[9px] font-mono tracking-widest uppercase text-[#6B7280] mt-1">
            Industrial Systems
          </span>
        </div>
      )}
    </div>
  )
}

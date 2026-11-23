import React from 'react'

interface LogoProps {
  className?: string
  size?: number
  collapsed?: boolean
}

/**
 * MachineGuard AI — Premium Industrial Command Center Emblem
 * Monolithic geometric caliper shield with cobalt core and calibrated precision facets.
 */
export const MachineGuardLogo: React.FC<LogoProps> = ({
  className = '',
  size = 26,
  collapsed = false,
}) => {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Precision Caliper Shield Vector Emblem */}
      <div 
        className="shrink-0 flex items-center justify-center rounded-lg bg-gradient-to-b from-[#1E2530] to-[#12161E] border border-white/10 p-1.5 shadow-sm"
        style={{ width: size + 8, height: size + 8 }}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer Shield Geometry */}
          <path
            d="M16 2L4 7.5V16C4 23.5 9.2 29 16 30.5C22.8 29 28 23.5 28 16V7.5L16 2Z"
            stroke="#475569"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Cobalt Industrial Caliper Vector */}
          <path
            d="M16 6L8 10V15.5C8 20.8 11.4 25.2 16 26.5C20.6 25.2 24 20.8 24 15.5V10L16 6Z"
            fill="#1D4ED8"
          />
          {/* Secondary Precision Facet */}
          <path
            d="M16 6L24 10V15.5C24 20.8 20.6 25.2 16 26.5V6Z"
            fill="#2563EB"
          />
          {/* Core Rotor Bearing Calibration Dot */}
          <circle cx="16" cy="16" r="3" fill="#FFFFFF" />
          <circle cx="16" cy="16" r="1.2" fill="#1D4ED8" />
        </svg>
      </div>

      {!collapsed && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="font-heading font-bold text-base tracking-tight text-white">
              MachineGuard
            </span>
            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 leading-none">
              AI
            </span>
          </div>
          <span className="text-[10px] font-mono tracking-wider uppercase text-slate-400 mt-0.5">
            Command Center
          </span>
        </div>
      )}
    </div>
  )
}

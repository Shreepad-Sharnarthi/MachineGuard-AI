import React from 'react'

interface LogoProps {
  className?: string
  size?: number
  collapsed?: boolean
}

/**
 * MachineGuard AI — Custom Precision Engineering & Rotating Machinery Logo
 * Original SVG iconography: Concentric harmonic signal track, 4-point precision stator caliper,
 * and central telemetry sensing core.
 */
export const MachineGuardLogo: React.FC<LogoProps> = ({
  className = '',
  size = 32,
  collapsed = false,
}) => {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <div 
        className="relative shrink-0 flex items-center justify-center rounded-lg bg-[#0F1216] border border-[#21262D] p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
        style={{ width: size + 8, height: size + 8 }}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="text-[#00E5FF]"
        >
          {/* Outer Synchronous Rotor Guide Rings */}
          <circle
            cx="18"
            cy="18"
            r="16"
            stroke="#21262D"
            strokeWidth="1.2"
            strokeDasharray="2 3"
          />
          <circle
            cx="18"
            cy="18"
            r="13"
            stroke="#30363D"
            strokeWidth="1.2"
          />

          {/* 4 Precision Caliper / Stator Geometries */}
          {/* Top Caliper */}
          <path
            d="M16 2.5H20V6.5C20 7.6 19.1 8.5 18 8.5C16.9 8.5 16 7.6 16 6.5V2.5Z"
            fill="currentColor"
            fillOpacity="0.85"
          />
          {/* Bottom Caliper */}
          <path
            d="M16 33.5H20V29.5C20 28.4 19.1 27.5 18 27.5C16.9 27.5 16 28.4 16 29.5V33.5Z"
            fill="currentColor"
            fillOpacity="0.85"
          />
          {/* Left Caliper */}
          <path
            d="M2.5 20V16H6.5C7.6 16 8.5 16.9 8.5 18C8.5 19.1 7.6 20 6.5 20H2.5Z"
            fill="currentColor"
            fillOpacity="0.85"
          />
          {/* Right Caliper */}
          <path
            d="M33.5 20V16H29.5C28.4 16 27.5 16.9 27.5 18C27.5 19.1 28.4 20 29.5 20H33.5Z"
            fill="currentColor"
            fillOpacity="0.85"
          />

          {/* Dynamic Harmonic Wave Vectors (Diagonal Balance Points) */}
          <circle cx="10" cy="10" r="1.5" fill="#8B949E" />
          <circle cx="26" cy="10" r="1.5" fill="#8B949E" />
          <circle cx="10" cy="26" r="1.5" fill="#8B949E" />
          <circle cx="26" cy="26" r="1.5" fill="#8B949E" />

          {/* Central Bearing Chamber */}
          <circle
            cx="18"
            cy="18"
            r="6"
            fill="#090A0D"
            stroke="#00E5FF"
            strokeWidth="1.5"
          />
          
          {/* Active Telemetry Optical Sensor Aperture */}
          <circle cx="18" cy="18" r="2.5" fill="#00E5FF" />
        </svg>
      </div>

      {!collapsed && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="font-heading font-bold text-[15px] tracking-tight text-[#F0F6FC]">
              MachineGuard
            </span>
            <span className="text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/20 leading-none">
              AI
            </span>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#8B949E]">
            Industrial Intelligence
          </span>
        </div>
      )}
    </div>
  )
}

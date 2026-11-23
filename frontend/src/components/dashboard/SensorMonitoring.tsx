import React, { useState } from 'react'

interface SensorVariable {
  id: string
  name: string
  unit: string
}

const SENSOR_VARIABLES: SensorVariable[] = [
  { id: 'air_temp', name: 'Air Temperature', unit: 'K' },
  { id: 'proc_temp', name: 'Process Temperature', unit: 'K' },
  { id: 'rpm', name: 'Rotational Speed', unit: 'RPM' },
  { id: 'torque', name: 'Torque', unit: 'Nm' },
  { id: 'wear', name: 'Tool Wear', unit: 'min' },
]

export const SensorMonitoring: React.FC = () => {
  const [selectedVar, setSelectedVar] = useState<string>('air_temp')
  const [timeRange, setTimeRange] = useState<'1h' | '24h' | '7d'>('24h')

  const activeVariable = SENSOR_VARIABLES.find((v) => v.id === selectedVar) || SENSOR_VARIABLES[0]

  return (
    <div className="bg-[#111419] hairline-box rounded-xl p-8 space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 hairline-b">
        <div>
          <h2 className="font-heading font-semibold text-base text-[#F3F4F6] tracking-tight">
            Sensor Monitoring
          </h2>
          <p className="text-xs text-[#6B7280] mt-0.5">
            Live time-series readings across physical telemetry channels
          </p>
        </div>

        {/* Time Range Filter */}
        <div className="flex items-center gap-1 bg-[#090A0C] p-1 rounded-md hairline-box">
          {(['1h', '24h', '7d'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1 text-xs font-mono rounded transition-colors ${
                timeRange === range
                  ? 'bg-[#171B22] text-[#F3F4F6] font-medium'
                  : 'text-[#6B7280] hover:text-[#9CA3AF]'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Sensor Variable Selector Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {SENSOR_VARIABLES.map((v) => {
          const isSelected = selectedVar === v.id
          return (
            <button
              key={v.id}
              onClick={() => setSelectedVar(v.id)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono transition ${
                isSelected
                  ? 'bg-white/[0.08] text-[#F3F4F6] font-medium hairline-box'
                  : 'text-[#6B7280] hover:text-[#9CA3AF] hover:bg-white/[0.02]'
              }`}
            >
              <span>{v.name}</span>
              <span className="text-[10px] text-[#6B7280]">({v.unit})</span>
            </button>
          )
        })}
      </div>

      {/* Clean Analytics Canvas / Minimal Empty State */}
      <div className="relative min-h-[260px] rounded-lg bg-[#090A0C] hairline-box flex flex-col items-center justify-center p-8 overflow-hidden">
        {/* Subtle SVG Gridlines for realistic oscilloscope / sensor feel */}
        <svg
          className="absolute inset-0 w-full h-full opacity-10 pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="sensorGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#FFFFFF" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sensorGrid)" />
        </svg>

        <div className="relative z-10 text-center max-w-sm space-y-2">
          <div className="font-mono text-xs text-[#9CA3AF] uppercase tracking-wider">
            {activeVariable.name} ({activeVariable.unit})
          </div>
          <h3 className="font-heading font-medium text-sm text-[#F3F4F6]">
            No sensor data available
          </h3>
          <p className="text-xs text-[#6B7280] leading-relaxed">
            Time-series telemetry will render here once equipment streams or historical readings are imported.
          </p>
        </div>
      </div>
    </div>
  )
}

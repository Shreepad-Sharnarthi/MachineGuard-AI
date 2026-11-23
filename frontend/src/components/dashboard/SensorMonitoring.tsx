import React, { useState } from 'react'
import { Activity, Clock } from 'lucide-react'

interface SensorVariable {
  id: string
  name: string
  unit: string
  metricLabel: string
}

const SENSOR_VARIABLES: SensorVariable[] = [
  { id: 'air_temp', name: 'Air Temperature', unit: 'K', metricLabel: 'Thermal Ambient' },
  { id: 'proc_temp', name: 'Process Temperature', unit: 'K', metricLabel: 'Core Heat' },
  { id: 'rpm', name: 'Rotational Speed', unit: 'RPM', metricLabel: 'Spindle Velocity' },
  { id: 'torque', name: 'Torque', unit: 'Nm', metricLabel: 'Drive Resistance' },
  { id: 'wear', name: 'Tool Wear', unit: 'min', metricLabel: 'Mechanical Fatigue' },
]

export const SensorMonitoring: React.FC = () => {
  const [selectedVar, setSelectedVar] = useState<string>('air_temp')
  const [timeRange, setTimeRange] = useState<'1h' | '24h' | '7d' | '30d'>('24h')

  const activeVariable = SENSOR_VARIABLES.find((v) => v.id === selectedVar) || SENSOR_VARIABLES[0]

  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-6 shadow-subtle space-y-6">
      {/* Workspace Header & Range Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200/60 flex items-center justify-center text-blue-600">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-base text-slate-900 tracking-tight">
              Sensor Telemetry
            </h2>
            <p className="text-xs text-slate-500 font-sans">
              Real-time parameter observation across mechanical components
            </p>
          </div>
        </div>

        {/* Time-Range Selector */}
        <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-lg border border-slate-200/60">
          {(['1h', '24h', '7d', '30d'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1 text-xs font-mono rounded-md transition-all ${
                timeRange === range
                  ? 'bg-white text-blue-700 font-semibold shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Sensor Channel Selection Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {SENSOR_VARIABLES.map((v) => {
          const isSelected = selectedVar === v.id
          return (
            <button
              key={v.id}
              onClick={() => setSelectedVar(v.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono transition-all ${
                isSelected
                  ? 'bg-blue-600 text-white font-medium shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/70'
              }`}
            >
              <span className="font-sans font-medium">{v.name}</span>
              <span className={`text-[11px] font-mono ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                [{v.unit}]
              </span>
            </button>
          )
        })}
      </div>

      {/* Primary Chart Canvas / High-End Technical Empty State */}
      <div className="relative min-h-[320px] rounded-xl bg-slate-50/70 border border-slate-200/90 flex flex-col justify-between p-6 overflow-hidden">
        {/* Subtle Cartesian Gridlines */}
        <svg
          className="absolute inset-0 w-full h-full opacity-60 pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="lightGrid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="2 3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#lightGrid)" />
        </svg>

        {/* Top Channel Indicator */}
        <div className="relative z-10 flex items-center justify-between text-xs font-mono text-slate-500">
          <div className="flex items-center gap-2 bg-white px-2.5 py-1 rounded border border-slate-200 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            <span className="font-semibold text-slate-800">{activeVariable.name}</span>
            <span className="text-slate-400">({activeVariable.unit})</span>
          </div>

          <div className="flex items-center gap-2 bg-white px-2.5 py-1 rounded border border-slate-200 shadow-sm">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Range: {timeRange}</span>
          </div>
        </div>

        {/* Centerpiece Minimalist Empty State */}
        <div className="relative z-10 my-auto text-center max-w-md mx-auto py-8">
          {/* Subtle Technical Waveform Graphic */}
          <div className="w-12 h-12 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center mx-auto mb-3 text-slate-400">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M2 12h4l3-7 4 14 3-7h6" />
            </svg>
          </div>

          <h3 className="font-heading font-semibold text-base text-slate-800 mb-1">
            No sensor readings available
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed font-sans">
            Connect equipment telemetry streams or upload historical readings in Sensor Analytics to render continuous time-series curves.
          </p>
        </div>

        {/* Bottom Calibration Ruler */}
        <div className="relative z-10 flex items-center justify-between pt-3 border-t border-slate-200/80 text-[10px] font-mono text-slate-400">
          <span>T - {timeRange}</span>
          <span>T - 50%</span>
          <span>Current (T)</span>
        </div>
      </div>
    </div>
  )
}

import React from 'react'
import { Gauge, Thermometer, RotateCw, Wrench, Activity } from 'lucide-react'
import { EmptyState } from '../common/EmptyState'

interface SensorChannel {
  name: string
  key: string
  unit: string
  expectedRange: string
  icon: React.ComponentType<{ className?: string }>
}

const CHANNELS: SensorChannel[] = [
  { name: 'Air Temperature', key: 'air_temp', unit: 'K', expectedRange: '295 - 305 K', icon: Thermometer },
  { name: 'Process Temperature', key: 'proc_temp', unit: 'K', expectedRange: '305 - 315 K', icon: Thermometer },
  { name: 'Rotational Speed', key: 'speed', unit: 'RPM', expectedRange: '1100 - 2900 RPM', icon: RotateCw },
  { name: 'Torque', key: 'torque', unit: 'Nm', expectedRange: '10 - 80 Nm', icon: Gauge },
  { name: 'Tool Wear', key: 'wear', unit: 'min', expectedRange: '0 - 250 min', icon: Wrench },
]

export const TelemetryPreview: React.FC = () => {
  return (
    <div className="bg-[#0F1216] border border-[#21262D] rounded-xl overflow-hidden">
      {/* Panel Header */}
      <div className="px-5 py-4 border-b border-[#21262D] flex flex-wrap items-center justify-between gap-3 bg-[#161B22]/40">
        <div>
          <h3 className="font-heading font-bold text-sm text-[#F0F6FC] flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#00E5FF]" />
            Multi-Variable Telemetry Channels
          </h3>
          <p className="text-xs text-[#8B949E] mt-0.5">
            5-channel high-frequency sensory ingestion bus (Air/Process Temp, RPM, Torque, Tool Wear)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-[#8B949E] px-2.5 py-1 rounded bg-[#090A0D] border border-[#21262D]">
            Sampling: <span className="text-[#C9D1D9]">100 Hz</span>
          </span>
          <span className="font-mono text-[11px] text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded">
            Stream Inactive
          </span>
        </div>
      </div>

      {/* Channel Spec Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px bg-[#21262D] p-px">
        {CHANNELS.map((ch) => {
          const Icon = ch.icon
          return (
            <div key={ch.key} className="bg-[#0F1216] p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[#8B949E] mb-2">
                  <span className="text-[11px] font-mono uppercase">{ch.unit}</span>
                  <Icon className="w-3.5 h-3.5 text-[#8B949E]" />
                </div>
                <div className="font-heading font-medium text-xs text-[#F0F6FC] truncate">
                  {ch.name}
                </div>
                <div className="text-[11px] font-mono text-[#8B949E] mt-1">
                  Baseline: {ch.expectedRange}
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-[#21262D] flex items-center justify-between text-[10px] font-mono">
                <span className="text-[#8B949E]">Current:</span>
                <span className="text-[#8B949E]">—</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Empty State / Telemetry Visualization Slot */}
      <div className="p-6">
        <EmptyState
          icon={Activity}
          title="Telemetry Ingestion Pipeline Inactive"
          description="Sensory streams will populate real-time time-series visualizers once equipment telemetry or CSV logs are ingested in Task 3 & 4."
          technicalNote="FastAPI /api/v1/sensors/ endpoint integration pending"
        />
      </div>
    </div>
  )
}

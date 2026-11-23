import React from 'react'
import { Activity, ArrowRight } from 'lucide-react'

interface SensorParameter {
  id: string
  name: string
  unit: string
  metricLabel: string
}

const PARAMETERS: SensorParameter[] = [
  { id: 'air_temp', name: 'Air Temperature', unit: 'K', metricLabel: 'Ambient' },
  { id: 'proc_temp', name: 'Process Temperature', unit: 'K', metricLabel: 'Core Heat' },
  { id: 'rpm', name: 'Rotational Velocity', unit: 'RPM', metricLabel: 'Spindle RPM' },
  { id: 'torque', name: 'Drive Torque', unit: 'Nm', metricLabel: 'Load Resistance' },
  { id: 'wear', name: 'Tool Wear Contact', unit: 'min', metricLabel: 'Cutter Fatigue' },
]

interface SensorPreviewCompactProps {
  onNavigateToAnalytics: () => void
}

export const SensorPreviewCompact: React.FC<SensorPreviewCompactProps> = ({
  onNavigateToAnalytics,
}) => {
  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-subtle space-y-4 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-sm text-slate-900 tracking-tight">
              Sensor Channels Preview
            </h3>
            <p className="text-[11px] text-slate-500 font-sans">
              5-parameter continuous telemetry matrix
            </p>
          </div>
        </div>

        <button
          onClick={onNavigateToAnalytics}
          className="text-xs font-sans text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 transition"
        >
          <span>Full Analytics</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* 5 Sensor Variable Mini Rows (Compact & High-Density) */}
      <div className="divide-y divide-slate-100">
        {PARAMETERS.map((p) => (
          <div key={p.id} className="py-2.5 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
              <span className="font-medium text-slate-800">{p.name}</span>
              <span className="font-mono text-[10px] text-slate-400">[{p.unit}]</span>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-[11px] font-mono text-slate-400">No Signal</span>
              <span className="font-mono font-semibold text-slate-800 w-8 text-right">—</span>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Info */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-400">
        <span>Channel Ingestion: Standby</span>
        <span>Awaiting Streams</span>
      </div>
    </div>
  )
}

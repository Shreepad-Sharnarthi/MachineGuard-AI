import React from 'react'

export const SensorAnalyticsPage: React.FC = () => {
  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="font-heading font-bold text-2xl text-slate-900 tracking-tight">
          Sensor Analytics
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-sans">
          Historical trend inspection across physical sensory telemetry channels
        </p>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-xl p-8 shadow-subtle">
        <div className="py-16 text-center max-w-sm mx-auto space-y-2">
          <div className="font-heading font-semibold text-base text-slate-800">
            No sensor data available
          </div>
          <p className="text-xs text-slate-500 leading-relaxed font-sans">
            Historical time-series analysis curves will render here once telemetry logs or CSV datasets are imported.
          </p>
        </div>
      </div>
    </div>
  )
}

import React from 'react'

export const SensorAnalyticsPage: React.FC = () => {
  return (
    <div className="space-y-6 pb-12">
      <div className="pb-2">
        <h1 className="font-heading font-bold text-2xl text-[#F3F4F6] tracking-tight">
          Sensor Analytics
        </h1>
        <p className="text-xs text-[#9CA3AF] mt-1 font-sans">
          Historical trend analysis across physical telemetry channels
        </p>
      </div>

      <div className="bg-[#111419] hairline-box rounded-xl p-8">
        <div className="py-16 text-center max-w-sm mx-auto space-y-2">
          <div className="font-heading font-medium text-sm text-[#F3F4F6]">
            No sensor data available
          </div>
          <p className="text-xs text-[#6B7280] leading-relaxed">
            Historical time-series graphs will render here once telemetry streams or CSV files are imported.
          </p>
        </div>
      </div>
    </div>
  )
}

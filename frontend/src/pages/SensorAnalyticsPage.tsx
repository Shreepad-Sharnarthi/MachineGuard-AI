import React from 'react'
import { LineChart, Upload, Download } from 'lucide-react'
import { EmptyState } from '../components/common/EmptyState'

export const SensorAnalyticsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-[#0F1216] border border-[#21262D] rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#21262D]">
          <div>
            <h3 className="font-heading font-bold text-base text-[#F0F6FC]">
              Historical Telemetry & Analytics Hub
            </h3>
            <p className="text-xs text-[#8B949E] mt-0.5">
              Time-series sensory inspection (Air/Process Temperature, RPM, Torque, Tool Wear).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              disabled
              className="px-3 py-1.5 rounded-lg bg-[#161B22] border border-[#21262D] text-xs font-mono text-[#8B949E] cursor-not-allowed flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Telemetry CSV
            </button>
            <button
              disabled
              className="px-3 py-1.5 rounded-lg bg-[#161B22] border border-[#21262D] text-xs font-mono text-[#8B949E] cursor-not-allowed flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </button>
          </div>
        </div>

        <div className="pt-6">
          <EmptyState
            icon={LineChart}
            title="Time-Series Ingestion Offline"
            description="Recharts time-series graphs will render real data once sensory streams or CSV batches are imported via the backend API. No synthetic data is fabricated."
            technicalNote="FastAPI /api/v1/sensors/ endpoint integration pending"
          />
        </div>
      </div>
    </div>
  )
}

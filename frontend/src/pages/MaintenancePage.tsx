import React from 'react'
import { Wrench, Plus } from 'lucide-react'
import { EmptyState } from '../components/common/EmptyState'

export const MaintenancePage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-[#0F1216] border border-[#21262D] rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#21262D]">
          <div>
            <h3 className="font-heading font-bold text-base text-[#F0F6FC]">
              Maintenance Schedules & Service History
            </h3>
            <p className="text-xs text-[#8B949E] mt-0.5">
              Work orders, preventative maintenance calendars, technician logs, and part replacements.
            </p>
          </div>

          <button
            disabled
            className="px-3.5 py-1.5 rounded-lg bg-[#00E5FF]/10 border border-[#00E5FF]/20 text-xs font-mono text-[#00E5FF] cursor-not-allowed opacity-60 flex items-center gap-2"
          >
            <Plus className="w-3.5 h-3.5" />
            Schedule Work Order
          </button>
        </div>

        <div className="pt-6">
          <EmptyState
            icon={Wrench}
            title="Maintenance Ledger Awaiting Database Integration"
            description="Preventative, corrective, inspection, and calibration logs will be maintained here with technician attributions and completion timelines."
            technicalNote="FastAPI endpoint /api/v1/maintenance/ integration pending"
          />
        </div>
      </div>
    </div>
  )
}

import React from 'react'
import { Bell, CheckSquare } from 'lucide-react'
import { EmptyState } from '../components/common/EmptyState'

export const AlertsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-[#0F1216] border border-[#21262D] rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#21262D]">
          <div>
            <h3 className="font-heading font-bold text-base text-[#F0F6FC]">
              Deterministic Operational Alerts
            </h3>
            <p className="text-xs text-[#8B949E] mt-0.5">
              Strictly rule-based operational warnings (e.g., machine offline status, overdue maintenance inspections).
            </p>
          </div>

          <button
            disabled
            className="px-3.5 py-1.5 rounded-lg bg-[#161B22] border border-[#21262D] text-xs font-mono text-[#8B949E] cursor-not-allowed flex items-center gap-2"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            Acknowledge All
          </button>
        </div>

        <div className="pt-6">
          <EmptyState
            icon={Bell}
            title="Alert Queue Clear (Zero Active Operational Events)"
            description="The deterministic monitoring daemon continuously watches for equipment timeouts and schedule milestones. No active alerts are queued."
            technicalNote="FastAPI endpoint /api/v1/alerts/ integration pending"
          />
        </div>
      </div>
    </div>
  )
}

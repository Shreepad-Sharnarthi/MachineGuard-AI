import React from 'react'

export const AlertsPage: React.FC = () => {
  return (
    <div className="space-y-6 pb-12">
      <div className="pb-2">
        <h1 className="font-heading font-bold text-2xl text-[#F3F4F6] tracking-tight">
          Operational Alerts
        </h1>
        <p className="text-xs text-[#9CA3AF] mt-1 font-sans">
          Deterministic alerts for equipment offline status and schedule milestones
        </p>
      </div>

      <div className="bg-[#111419] hairline-box rounded-xl p-8">
        <div className="py-16 text-center max-w-sm mx-auto space-y-2">
          <div className="font-heading font-medium text-sm text-[#F3F4F6]">
            No active operational alerts
          </div>
          <p className="text-xs text-[#6B7280] leading-relaxed">
            System alarms and threshold notifications will be displayed here when detected.
          </p>
        </div>
      </div>
    </div>
  )
}

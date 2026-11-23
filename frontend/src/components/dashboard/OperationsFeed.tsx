import React from 'react'

export const OperationsFeed: React.FC = () => {
  return (
    <div className="bg-[#111419] hairline-box rounded-xl p-8 space-y-6 flex flex-col justify-between">
      <div className="pb-6 hairline-b">
        <h2 className="font-heading font-semibold text-base text-[#F3F4F6] tracking-tight">
          Maintenance & Alerts
        </h2>
        <p className="text-xs text-[#6B7280] mt-0.5">
          Operational log and event history
        </p>
      </div>

      <div className="py-10 text-center flex flex-col items-center justify-center">
        <div className="font-heading font-medium text-sm text-[#F3F4F6] mb-1">
          No pending alerts or maintenance tasks
        </div>
        <p className="text-xs text-[#6B7280] max-w-xs">
          Operational events and scheduled maintenance notifications will be indexed here.
        </p>
      </div>
    </div>
  )
}

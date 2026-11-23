import React from 'react'

export const MaintenancePage: React.FC = () => {
  return (
    <div className="space-y-6 pb-12">
      <div className="pb-2">
        <h1 className="font-heading font-bold text-2xl text-[#F3F4F6] tracking-tight">
          Maintenance Operations
        </h1>
        <p className="text-xs text-[#9CA3AF] mt-1 font-sans">
          Service records, preventative maintenance, and work order schedules
        </p>
      </div>

      <div className="bg-[#111419] hairline-box rounded-xl p-8">
        <div className="py-16 text-center max-w-sm mx-auto space-y-2">
          <div className="font-heading font-medium text-sm text-[#F3F4F6]">
            No maintenance records
          </div>
          <p className="text-xs text-[#6B7280] leading-relaxed">
            Scheduled service tasks and work orders will appear here once registered.
          </p>
        </div>
      </div>
    </div>
  )
}

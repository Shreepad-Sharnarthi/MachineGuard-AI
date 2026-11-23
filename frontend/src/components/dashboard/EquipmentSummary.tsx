import React from 'react'

export const EquipmentSummary: React.FC = () => {
  return (
    <div className="bg-[#111419] hairline-box rounded-xl p-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Primary Focus Metric */}
        <div className="lg:col-span-5 lg:hairline-r lg:pr-8">
          <span className="text-[10px] font-mono tracking-widest uppercase text-[#6B7280] block mb-2">
            Fleet Overview
          </span>
          <div className="flex items-baseline gap-3">
            <span className="font-heading font-bold text-5xl text-[#F3F4F6] tracking-tight">
              —
            </span>
            <span className="text-xs font-mono text-[#6B7280]">
              Units Registered
            </span>
          </div>
          <p className="text-xs text-[#9CA3AF] mt-3 leading-relaxed">
            Continuous health telemetry and predictive analytics coverage across active industrial machinery.
          </p>
        </div>

        {/* Operational State Breakdown Columns */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* Normal Operating State */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#9CA3AF]">
                Active
              </span>
            </div>
            <div className="font-heading font-semibold text-2xl text-[#F3F4F6]">
              —
            </div>
            <p className="text-[11px] text-[#6B7280]">
              Operating within specifications
            </p>
          </div>

          {/* Scheduled Maintenance */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#9CA3AF]">
                Maintenance
              </span>
            </div>
            <div className="font-heading font-semibold text-2xl text-[#F3F4F6]">
              —
            </div>
            <p className="text-[11px] text-[#6B7280]">
              Scheduled service tasks
            </p>
          </div>

          {/* Attention Required */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6B7280]" />
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#9CA3AF]">
                Alerts
              </span>
            </div>
            <div className="font-heading font-semibold text-2xl text-[#F3F4F6]">
              —
            </div>
            <p className="text-[11px] text-[#6B7280]">
              Operational notices
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

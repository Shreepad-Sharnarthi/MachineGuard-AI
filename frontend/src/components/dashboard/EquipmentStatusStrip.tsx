import React from 'react'

export const EquipmentStatusStrip: React.FC = () => {
  return (
    <div className="bg-white border border-slate-200/90 rounded-xl px-7 py-4 shadow-subtle">
      <div className="flex flex-wrap items-center justify-between gap-6">
        {/* Primary Fleet Metric */}
        <div className="flex items-center gap-4 pr-6 sm:border-r border-slate-200">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold block">
              Registered Fleet
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="font-heading font-bold text-3xl text-slate-900 leading-none">
                —
              </span>
              <span className="text-xs font-sans text-slate-500 font-medium">
                Units Total
              </span>
            </div>
          </div>
        </div>

        {/* Secondary Operational Status Capsules */}
        <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {/* Active Operating */}
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
              <span>Active Units</span>
            </div>
            <div className="font-heading font-bold text-lg text-slate-900">
              —
            </div>
          </div>

          {/* Scheduled Maintenance */}
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              <span>In Maintenance</span>
            </div>
            <div className="font-heading font-bold text-lg text-slate-900">
              —
            </div>
          </div>

          {/* Operational Alerts */}
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
              <span>Active Alerts</span>
            </div>
            <div className="font-heading font-bold text-lg text-slate-900">
              —
            </div>
          </div>

          {/* Connected Telemetry Channels */}
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              <span>Telemetry Feeds</span>
            </div>
            <div className="font-heading font-bold text-lg text-slate-900">
              —
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

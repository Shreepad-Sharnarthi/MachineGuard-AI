import React from 'react'

export const MaintenancePage: React.FC = () => {
  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="font-heading font-bold text-2xl text-slate-900 tracking-tight">
          Maintenance Operations
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-sans">
          Service schedules, preventative maintenance calendar, and work orders
        </p>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-xl p-8 shadow-subtle">
        <div className="py-16 text-center max-w-sm mx-auto space-y-2">
          <div className="font-heading font-semibold text-base text-slate-800">
            No maintenance records
          </div>
          <p className="text-xs text-slate-500 leading-relaxed font-sans">
            Scheduled service tasks and work orders will appear here once registered.
          </p>
        </div>
      </div>
    </div>
  )
}

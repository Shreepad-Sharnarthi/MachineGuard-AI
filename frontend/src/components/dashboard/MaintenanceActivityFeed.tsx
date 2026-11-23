import React, { useState } from 'react'
import { Wrench, CheckCircle2 } from 'lucide-react'

export const MaintenanceActivityFeed: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'maintenance' | 'alerts'>('all')

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-subtle space-y-4 flex flex-col justify-between">
      {/* Header and Filter Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center">
            <Wrench className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-sm text-slate-900 tracking-tight">
              Maintenance & Operational Log
            </h3>
            <p className="text-[11px] text-slate-500 font-sans">
              Service tasks and deterministic threshold alerts
            </p>
          </div>
        </div>

        {/* Minimal Filters */}
        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-md">
          <button
            onClick={() => setFilter('all')}
            className={`px-2 py-0.5 text-[10px] font-mono rounded transition ${
              filter === 'all' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('maintenance')}
            className={`px-2 py-0.5 text-[10px] font-mono rounded transition ${
              filter === 'maintenance' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Service
          </button>
          <button
            onClick={() => setFilter('alerts')}
            className={`px-2 py-0.5 text-[10px] font-mono rounded transition ${
              filter === 'alerts' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Alerts
          </button>
        </div>
      </div>

      {/* Clean Refined Empty State */}
      <div className="py-8 my-auto text-center flex flex-col items-center justify-center">
        <div className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mb-2">
          <CheckCircle2 className="w-5 h-5 text-teal-600" />
        </div>
        <h4 className="font-heading font-semibold text-sm text-slate-800">
          Operational Log Clear
        </h4>
        <p className="text-xs text-slate-500 max-w-xs font-sans mt-1 leading-relaxed">
          Zero pending work orders or active threshold alarms. System records will populate as events occur.
        </p>
      </div>

      {/* Footer Info */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-400">
        <span>Event Listener: Active</span>
        <span className="text-teal-600 font-medium">Nominal</span>
      </div>
    </div>
  )
}

import React from 'react'
import { Wrench, AlertCircle, ShieldCheck } from 'lucide-react'

export const EquipmentSummary: React.FC = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Primary Headline Metric: Total Monitored Fleet */}
      <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6 shadow-subtle flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-semibold tracking-wider uppercase text-slate-500">
              Fleet Capacity
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-slate-100 text-slate-600 border border-slate-200">
              Awaiting Fleet
            </span>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="font-heading font-bold text-5xl text-slate-900 tracking-tight">
              —
            </span>
            <span className="text-sm font-sans font-medium text-slate-500">
              Total Monitored Machines
            </span>
          </div>
        </div>

        <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Target Fleet Registry</span>
          <span className="font-mono text-slate-700 font-medium">Standby Mode</span>
        </div>
      </div>

      {/* Secondary Status Metric Breakdown */}
      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* Nominal Operating State */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono font-medium uppercase tracking-wider text-slate-500">
                Active
              </span>
              <div className="w-6 h-6 rounded-md bg-teal-50 border border-teal-200/60 flex items-center justify-center text-teal-600">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="font-heading font-bold text-3xl text-slate-900">
              —
            </div>
          </div>
          <p className="text-[11px] text-slate-500 pt-3 border-t border-slate-100 mt-2">
            Nominal operating baseline
          </p>
        </div>

        {/* Scheduled Maintenance */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono font-medium uppercase tracking-wider text-slate-500">
                Scheduled
              </span>
              <div className="w-6 h-6 rounded-md bg-amber-50 border border-amber-200/60 flex items-center justify-center text-amber-600">
                <Wrench className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="font-heading font-bold text-3xl text-slate-900">
              —
            </div>
          </div>
          <p className="text-[11px] text-slate-500 pt-3 border-t border-slate-100 mt-2">
            Service intervals queued
          </p>
        </div>

        {/* Operational Warnings */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono font-medium uppercase tracking-wider text-slate-500">
                Alerts
              </span>
              <div className="w-6 h-6 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500">
                <AlertCircle className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="font-heading font-bold text-3xl text-slate-900">
              —
            </div>
          </div>
          <p className="text-[11px] text-slate-500 pt-3 border-t border-slate-100 mt-2">
            Threshold warnings logged
          </p>
        </div>
      </div>
    </div>
  )
}

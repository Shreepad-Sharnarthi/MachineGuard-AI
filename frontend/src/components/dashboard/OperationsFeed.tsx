import React from 'react'
import { Bell } from 'lucide-react'

export const OperationsFeed: React.FC = () => {
  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-6 shadow-subtle space-y-5 flex flex-col justify-between">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-slate-100 flex items-center justify-center text-slate-600">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-sm text-slate-900 tracking-tight">
              Maintenance & Alerts
            </h2>
            <p className="text-xs text-slate-500 font-sans">
              Operational log and service events
            </p>
          </div>
        </div>

        <span className="w-2 h-2 rounded-full bg-teal-500" title="System Clear" />
      </div>

      <div className="py-12 text-center flex flex-col items-center justify-center">
        <div className="font-heading font-medium text-sm text-slate-800 mb-1">
          No pending alerts or tasks
        </div>
        <p className="text-xs text-slate-500 max-w-xs font-sans leading-relaxed">
          Operational threshold alerts and scheduled preventative maintenance logs will be cataloged here.
        </p>
      </div>
    </div>
  )
}

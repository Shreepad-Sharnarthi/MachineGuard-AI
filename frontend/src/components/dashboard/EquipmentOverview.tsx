import React from 'react'
import { Cpu } from 'lucide-react'

export const EquipmentOverview: React.FC = () => {
  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-6 shadow-subtle space-y-5">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-slate-100 flex items-center justify-center text-slate-600">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-sm text-slate-900 tracking-tight">
              Equipment Registry
            </h2>
            <p className="text-xs text-slate-500 font-sans">
              Connected machinery assets and operating status
            </p>
          </div>
        </div>

        <span className="text-[11px] font-mono font-medium text-slate-500 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded">
          0 Units
        </span>
      </div>

      {/* Structured Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400 select-none">
              <th className="pb-3 pr-4">Identifier</th>
              <th className="pb-3 px-4">Equipment Type</th>
              <th className="pb-3 px-4">Facility Location</th>
              <th className="pb-3 px-4">Operating State</th>
              <th className="pb-3 pl-4 text-right">Last Signal</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={5} className="py-12 text-center">
                <div className="max-w-xs mx-auto space-y-1">
                  <div className="font-heading font-medium text-sm text-slate-800">
                    No equipment registered
                  </div>
                  <p className="text-xs text-slate-500 font-sans">
                    Machinery records will appear here once registered in the fleet inventory.
                  </p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

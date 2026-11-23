import React from 'react'

export const MachinesPage: React.FC = () => {
  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="font-heading font-bold text-2xl text-slate-900 tracking-tight">
          Equipment Fleet
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-sans">
          Physical machinery inventory, serial numbers, and installation locations
        </p>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-xl p-8 shadow-subtle">
        <div className="py-16 text-center max-w-sm mx-auto space-y-2">
          <div className="font-heading font-semibold text-base text-slate-800">
            No equipment registered
          </div>
          <p className="text-xs text-slate-500 leading-relaxed font-sans">
            Machinery records will populate this catalog once equipment units are enrolled into the fleet inventory.
          </p>
        </div>
      </div>
    </div>
  )
}

import React from 'react'

export const MachinesPage: React.FC = () => {
  return (
    <div className="space-y-6 pb-12">
      <div className="pb-2">
        <h1 className="font-heading font-bold text-2xl text-[#F3F4F6] tracking-tight">
          Equipment Fleet
        </h1>
        <p className="text-xs text-[#9CA3AF] mt-1 font-sans">
          Directory of physical machining centers, serials, and facility locations
        </p>
      </div>

      <div className="bg-[#111419] hairline-box rounded-xl p-8">
        <div className="py-16 text-center max-w-sm mx-auto space-y-2">
          <div className="font-heading font-medium text-sm text-[#F3F4F6]">
            No equipment registered
          </div>
          <p className="text-xs text-[#6B7280] leading-relaxed">
            Machinery records will populate this catalog once equipment units are added to the system.
          </p>
        </div>
      </div>
    </div>
  )
}

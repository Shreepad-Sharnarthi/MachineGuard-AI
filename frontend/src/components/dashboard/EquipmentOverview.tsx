import React from 'react'

export const EquipmentOverview: React.FC = () => {
  return (
    <div className="bg-[#111419] hairline-box rounded-xl p-8 space-y-6">
      <div className="flex items-center justify-between pb-6 hairline-b">
        <div>
          <h2 className="font-heading font-semibold text-base text-[#F3F4F6] tracking-tight">
            Machine Overview
          </h2>
          <p className="text-xs text-[#6B7280] mt-0.5">
            Registered industrial assets and hardware operating status
          </p>
        </div>
      </div>

      {/* Editorial Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="hairline-b text-[10px] font-mono uppercase tracking-widest text-[#6B7280] select-none">
              <th className="pb-3 pr-4 font-normal">Machine ID</th>
              <th className="pb-3 px-4 font-normal">Equipment Type</th>
              <th className="pb-3 px-4 font-normal">Location</th>
              <th className="pb-3 px-4 font-normal">Status</th>
              <th className="pb-3 pl-4 font-normal text-right">Last Transmission</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={5} className="py-12 text-center">
                <div className="max-w-sm mx-auto space-y-1.5">
                  <div className="font-heading font-medium text-sm text-[#F3F4F6]">
                    No equipment registered
                  </div>
                  <p className="text-xs text-[#6B7280]">
                    Machinery records will populate this catalog once equipment units are added to the system.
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

import React from 'react'
import { Cpu, Plus, Filter, Search } from 'lucide-react'
import { EmptyState } from '../common/EmptyState'

export const EquipmentTable: React.FC = () => {
  return (
    <div className="bg-[#0F1216] border border-[#21262D] rounded-xl overflow-hidden">
      {/* Header with Search and Actions */}
      <div className="px-5 py-4 border-b border-[#21262D] flex flex-wrap items-center justify-between gap-3 bg-[#161B22]/40">
        <div>
          <h3 className="font-heading font-bold text-sm text-[#F0F6FC] flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#00E5FF]" />
            Equipment Inventory & State
          </h3>
          <p className="text-xs text-[#8B949E] mt-0.5">
            Fleet registry and hardware operating conditions
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#8B949E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              disabled
              placeholder="Search fleet..."
              className="pl-8 pr-3 py-1.5 rounded-lg bg-[#090A0D] border border-[#21262D] text-xs font-mono text-[#8B949E] placeholder:text-[#8B949E]/50 w-48 cursor-not-allowed"
            />
          </div>

          <button
            disabled
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#161B22] border border-[#21262D] text-xs font-mono text-[#8B949E] cursor-not-allowed"
          >
            <Filter className="w-3 h-3" />
            Filter
          </button>

          <button
            disabled
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00E5FF]/10 border border-[#00E5FF]/20 text-xs font-mono text-[#00E5FF] cursor-not-allowed opacity-60"
            title="Machine registration will be enabled in database task"
          >
            <Plus className="w-3.5 h-3.5" />
            Register Unit
          </button>
        </div>
      </div>

      {/* Industrial Data Table Shell */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#21262D] bg-[#090A0D]/70 text-[10px] font-mono uppercase text-[#8B949E] tracking-wider select-none">
              <th className="py-3 px-5 font-medium">Machine Identifier</th>
              <th className="py-3 px-5 font-medium">Equipment Type</th>
              <th className="py-3 px-5 font-medium">Facility / Bay</th>
              <th className="py-3 px-5 font-medium">Operating State</th>
              <th className="py-3 px-5 font-medium">Last Reading</th>
              <th className="py-3 px-5 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={6} className="p-0">
                <div className="py-8">
                  <EmptyState
                    icon={Cpu}
                    title="No Registered Machinery"
                    description="The industrial equipment catalog is awaiting database initialization. Once models are linked, registered CNC mills, lathes, and pumps will be cataloged here."
                    technicalNote="FastAPI /api/v1/machines/ endpoint integration pending"
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

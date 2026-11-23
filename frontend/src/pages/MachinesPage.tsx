import React from 'react'
import { Cpu, Plus } from 'lucide-react'
import { EmptyState } from '../components/common/EmptyState'

export const MachinesPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-[#0F1216] border border-[#21262D] rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#21262D]">
          <div>
            <h3 className="font-heading font-bold text-base text-[#F0F6FC]">
              Industrial Equipment Fleet Registry
            </h3>
            <p className="text-xs text-[#8B949E] mt-0.5">
              Manage CNC machining centers, rotary equipment, serial numbers, and physical facility installations.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              disabled
              className="px-3.5 py-1.5 rounded-lg bg-[#00E5FF]/10 border border-[#00E5FF]/20 text-xs font-mono text-[#00E5FF] cursor-not-allowed opacity-60 flex items-center gap-2"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Equipment
            </button>
          </div>
        </div>

        <div className="pt-6">
          <EmptyState
            icon={Cpu}
            title="Fleet Catalog Awaiting Database Migration"
            description="Machine CRUD operations (Create, Read, Update, Delete) with metadata (Serial #, Model, Type, Location, Status) will be active upon database model setup."
            technicalNote="FastAPI endpoint /api/v1/machines ready for schema binding"
          />
        </div>
      </div>
    </div>
  )
}

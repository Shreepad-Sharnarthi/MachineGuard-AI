import React from 'react'
import { ArrowRight, CheckCircle2, Layers } from 'lucide-react'
import { EquipmentSchematic } from './EquipmentSchematic'

interface EquipmentWorkspaceProps {
  onNavigateToMachines: () => void
}

export const EquipmentWorkspace: React.FC<EquipmentWorkspaceProps> = ({
  onNavigateToMachines,
}) => {
  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-7 shadow-subtle space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200/70 flex items-center justify-center text-blue-600">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-lg text-slate-900 tracking-tight">
              Machinery Telemetry Architecture
            </h2>
            <p className="text-xs text-slate-500 font-sans">
              Precision CAD reference and multi-parameter sensing surface
            </p>
          </div>
        </div>

        <button
          onClick={onNavigateToMachines}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-sans font-medium transition shadow-sm"
        >
          <span>Fleet Registry</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Grid: CAD Schematic (Left 7 cols) & Capabilities Summary (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: The Signature Industrial CAD Schematic */}
        <div className="lg:col-span-8 flex flex-col justify-between">
          <EquipmentSchematic />
        </div>

        {/* Right Column: Operational Capabilities & Workflow */}
        <div className="lg:col-span-4 bg-slate-50/80 border border-slate-200/80 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-blue-700 font-semibold block mb-1">
                Operational Framework
              </span>
              <h3 className="font-heading font-bold text-base text-slate-900 leading-snug">
                Fleet Condition Ingestion
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Once physical machinery is registered, MachineGuard AI links incoming SCADA, sensor streams, and CSV batches directly to monitored mechanical assemblies.
              </p>
            </div>

            {/* Structured Workflow Steps */}
            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[10px] font-bold font-mono shrink-0 mt-0.5">
                  1
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-800">Hardware Registration</h4>
                  <p className="text-[11px] text-slate-500 leading-normal">
                    Enroll equipment by model, serial number, facility bay, and operating specs.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[10px] font-bold font-mono shrink-0 mt-0.5">
                  2
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-800">Multi-Channel Mapping</h4>
                  <p className="text-[11px] text-slate-500 leading-normal">
                    Bind rotational speed, temperature differential, torque resistance, and tool wear.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[10px] font-bold font-mono shrink-0 mt-0.5">
                  3
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-800">Operational Vigilance</h4>
                  <p className="text-[11px] text-slate-500 leading-normal">
                    Generate deterministic operational alerts for offline units or overdue service.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Readiness Note */}
          <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span className="flex items-center gap-1.5 text-teal-700 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> System Ready
            </span>
            <span>Awaiting Hardware Data</span>
          </div>
        </div>
      </div>
    </div>
  )
}

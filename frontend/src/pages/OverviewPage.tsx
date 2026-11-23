import React from 'react'
import { EquipmentStatusStrip } from '../components/dashboard/EquipmentStatusStrip'
import { EquipmentWorkspace } from '../components/dashboard/EquipmentWorkspace'
import { SensorPreviewCompact } from '../components/dashboard/SensorPreviewCompact'
import { MaintenanceActivityFeed } from '../components/dashboard/MaintenanceActivityFeed'

interface OverviewPageProps {
  onNavigate: (tab: string) => void
}

export const OverviewPage: React.FC<OverviewPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-7 pb-12">
      {/* Editorial Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-1 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <span className="text-[11px] font-mono uppercase tracking-widest text-blue-700 font-bold">
              Industrial Workspace
            </span>
          </div>
          <h1 className="font-heading font-bold text-3xl text-slate-900 tracking-tight leading-none">
            Equipment Overview
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-sans">
            Command console for high-precision machinery, physical telemetry channels, and fleet health
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('machines')}
            className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-xs font-mono font-medium border border-slate-200 shadow-xs transition"
          >
            Machinery Fleet &rarr;
          </button>
          <button
            onClick={() => onNavigate('analytics')}
            className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-mono font-medium shadow-xs transition"
          >
            Sensor Analytics &rarr;
          </button>
        </div>
      </div>

      {/* 1. Compact Equipment Status Strip */}
      <EquipmentStatusStrip />

      {/* 2. Signature Equipment Workspace with CAD Schematic */}
      <EquipmentWorkspace onNavigateToMachines={() => onNavigate('machines')} />

      {/* 3. Focused Sensor Channels & Operations Log (Dual-Column Asymmetrical Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        <div className="lg:col-span-6 flex flex-col">
          <SensorPreviewCompact onNavigateToAnalytics={() => onNavigate('analytics')} />
        </div>
        <div className="lg:col-span-6 flex flex-col">
          <MaintenanceActivityFeed />
        </div>
      </div>
    </div>
  )
}

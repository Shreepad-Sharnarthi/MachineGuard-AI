import React from 'react'
import { EquipmentSummary } from '../components/dashboard/EquipmentSummary'
import { SensorMonitoring } from '../components/dashboard/SensorMonitoring'
import { EquipmentOverview } from '../components/dashboard/EquipmentOverview'
import { OperationsFeed } from '../components/dashboard/OperationsFeed'

export const OverviewPage: React.FC = () => {
  return (
    <div className="space-y-8 pb-12">
      {/* Editorial Header Section */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-2">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-blue-700 font-semibold block mb-1">
            Live Facility Console
          </span>
          <h1 className="font-heading font-bold text-3xl text-slate-900 tracking-tight">
            Equipment Overview
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-sans">
            Monitor machine operating conditions, sensor telemetry, and fleet health
          </p>
        </div>
      </div>

      {/* Equipment Health & Capacity Metrics */}
      <EquipmentSummary />

      {/* Primary Feature: Sensor Monitoring Centerpiece */}
      <SensorMonitoring />

      {/* Bottom Grid: Equipment Table & Maintenance/Alerts Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <EquipmentOverview />
        </div>
        <div className="lg:col-span-4">
          <OperationsFeed />
        </div>
      </div>
    </div>
  )
}

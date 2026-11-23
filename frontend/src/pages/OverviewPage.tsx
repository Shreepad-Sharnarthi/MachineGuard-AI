import React from 'react'
import { EquipmentSummary } from '../components/dashboard/EquipmentSummary'
import { SensorMonitoring } from '../components/dashboard/SensorMonitoring'
import { EquipmentOverview } from '../components/dashboard/EquipmentOverview'
import { OperationsFeed } from '../components/dashboard/OperationsFeed'

export const OverviewPage: React.FC = () => {
  return (
    <div className="space-y-8 pb-12">
      {/* Editorial Header Section */}
      <div className="pb-2">
        <h1 className="font-heading font-bold text-2xl text-[#F3F4F6] tracking-tight">
          Operations Overview
        </h1>
        <p className="text-xs text-[#9CA3AF] mt-1 font-sans">
          Industrial equipment monitoring, continuous sensor telemetry, and maintenance status
        </p>
      </div>

      {/* Equipment Fleet Summary Metrics */}
      <EquipmentSummary />

      {/* Primary Sensor Monitoring Analytics Workspace */}
      <SensorMonitoring />

      {/* Bottom Grid: Machine Overview and Maintenance/Alerts Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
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

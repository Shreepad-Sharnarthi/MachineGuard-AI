import React from 'react'
import { Cpu, Activity, Wrench, AlertTriangle } from 'lucide-react'
import { MetricCard } from '../components/dashboard/MetricCard'
import { TelemetryPreview } from '../components/dashboard/TelemetryPreview'
import { EquipmentTable } from '../components/dashboard/EquipmentTable'
import { ActivityFeed } from '../components/dashboard/ActivityFeed'

export const OverviewPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Machines"
          value="—"
          caption="Database integration pending"
          statusLabel="Awaiting Data"
          statusTone="neutral"
          icon={Cpu}
        />
        <MetricCard
          title="Active Equipment"
          value="—"
          caption="Sensory feed disconnected"
          statusLabel="Awaiting Data"
          statusTone="neutral"
          icon={Activity}
        />
        <MetricCard
          title="Maintenance Pending"
          value="—"
          caption="Service schedule uninitialized"
          statusLabel="Awaiting Data"
          statusTone="neutral"
          icon={Wrench}
        />
        <MetricCard
          title="Operational Alerts"
          value="—"
          caption="Rule monitor awaiting telemetry"
          statusLabel="Awaiting Data"
          statusTone="neutral"
          icon={AlertTriangle}
        />
      </div>

      {/* Multi-Channel Telemetry Ingestion Section */}
      <TelemetryPreview />

      {/* Grid: Equipment Inventory Table & Operational Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <EquipmentTable />
        </div>
        <div className="lg:col-span-4">
          <ActivityFeed />
        </div>
      </div>
    </div>
  )
}

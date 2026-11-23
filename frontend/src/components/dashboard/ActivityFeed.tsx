import React, { useState } from 'react'
import { Bell, CheckCircle } from 'lucide-react'
import { EmptyState } from '../common/EmptyState'

export const ActivityFeed: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'alerts' | 'maintenance'>('all')

  return (
    <div className="bg-[#0F1216] border border-[#21262D] rounded-xl overflow-hidden flex flex-col h-full">
      {/* Header with Filter Pills */}
      <div className="px-5 py-4 border-b border-[#21262D] flex items-center justify-between bg-[#161B22]/40">
        <div>
          <h3 className="font-heading font-bold text-sm text-[#F0F6FC] flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#00E5FF]" />
            Operational Feed & Events
          </h3>
          <p className="text-xs text-[#8B949E] mt-0.5">
            Rule-based event triggers & maintenance logs
          </p>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-1 bg-[#090A0D] p-1 rounded-lg border border-[#21262D]">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-2.5 py-0.5 text-[11px] font-mono rounded transition ${
              activeTab === 'all'
                ? 'bg-[#161B22] text-[#F0F6FC] font-semibold border border-[#30363D]'
                : 'text-[#8B949E] hover:text-[#C9D1D9]'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`px-2.5 py-0.5 text-[11px] font-mono rounded transition ${
              activeTab === 'alerts'
                ? 'bg-[#161B22] text-[#F0F6FC] font-semibold border border-[#30363D]'
                : 'text-[#8B949E] hover:text-[#C9D1D9]'
            }`}
          >
            Alerts
          </button>
          <button
            onClick={() => setActiveTab('maintenance')}
            className={`px-2.5 py-0.5 text-[11px] font-mono rounded transition ${
              activeTab === 'maintenance'
                ? 'bg-[#161B22] text-[#F0F6FC] font-semibold border border-[#30363D]'
                : 'text-[#8B949E] hover:text-[#C9D1D9]'
            }`}
          >
            Logs
          </button>
        </div>
      </div>

      {/* Activity List Body */}
      <div className="p-6 flex-1 flex flex-col justify-center">
        <EmptyState
          icon={CheckCircle}
          title="Zero Operational Anomalies or Alerts"
          description="Operational alerts are deterministic non-ML events (e.g. equipment offline, overdue maintenance) and will be published when event rules are active."
          technicalNote="Alert & maintenance event queue active"
        />
      </div>
    </div>
  )
}
